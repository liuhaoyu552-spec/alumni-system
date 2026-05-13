package com.zhxy.alumni.controller;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zhxy.alumni.entity.*;
import com.zhxy.alumni.service.*;
import com.zhxy.common.core.PageResult;
import com.zhxy.common.core.Result;
import com.zhxy.common.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/wx/social")
@RequiredArgsConstructor
public class SocialController {

    private final AlumniUserService alumniUserService;
    private final AlumniOrganizationService organizationService;
    private final OrgMemberService orgMemberService;
    private final AlumniClassService classService;
    private final ClassMemberService classMemberService;
    private final ActivityInfoService activityService;
    private final ActivitySignupService signupService;
    private final AlbumInfoService albumService;
    private final SquarePostService postService;
    private final SquareCommentService commentService;
    private final MutualHelpService helpService;
    private final AlumniEnterpriseService enterpriseService;
    private final JwtUtils jwtUtils;
    private final JdbcTemplate jdbcTemplate;

    private Long getUserId(String token) {
        return jwtUtils.getUserId(token.substring(7));
    }

    // ========== 找校友（仅查已认证注册用户） ==========
    @GetMapping("/alumni/search")
    public Result<PageResult<AlumniUser>> searchAlumni(
            @RequestHeader("Authorization") String token,
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String keyword, @RequestParam(required = false) String city,
            @RequestParam(required = false) String college, @RequestParam(required = false) String industry,
            @RequestParam(required = false) Integer graduationYear, @RequestParam(required = false) String major,
            @RequestParam(required = false) String alumniType) {
        LambdaQueryWrapper<AlumniUser> qw = new LambdaQueryWrapper<>();
        if (StrUtil.isNotBlank(keyword)) {
            qw.and(w -> w.like(AlumniUser::getRealName, keyword)
                    .or().like(AlumniUser::getPhone, keyword)
                    .or().like(AlumniUser::getCompany, keyword)
                    .or().like(AlumniUser::getMajor, keyword)
                    .or().like(AlumniUser::getCollege, keyword)
                    .or().like(AlumniUser::getPosition, keyword)
                    .or().like(AlumniUser::getCurrentCity, keyword));
        }
        if (StrUtil.isNotBlank(city)) qw.eq(AlumniUser::getCurrentCity, city);
        if (StrUtil.isNotBlank(college)) qw.eq(AlumniUser::getCollege, college);
        if (StrUtil.isNotBlank(industry)) qw.eq(AlumniUser::getIndustry, industry);
        if (graduationYear != null) qw.eq(AlumniUser::getGraduationYear, graduationYear);
        if (StrUtil.isNotBlank(major)) qw.eq(AlumniUser::getMajor, major);
        if (StrUtil.isNotBlank(alumniType)) qw.eq(AlumniUser::getAlumniType, alumniType);
        qw.eq(AlumniUser::getIdentityAuthStatus, 1)
          .orderByDesc(AlumniUser::getInfoCompleteness);
        Page<AlumniUser> p = alumniUserService.page(new Page<>(page, size), qw);
        // 脱敏处理：隐藏身份证号，保留手机号用于校友联系
        List<AlumniUser> records = p.getRecords().stream().peek(u -> {
            u.setIdCard(null); u.setOpenid(null);
        }).collect(Collectors.toList());
        return Result.ok(new PageResult<>(p.getTotal(), page, size, records));
    }

    @GetMapping("/alumni/categories")
    public Result<Map<String, Object>> alumniCategories() {
        List<AlumniUser> all = alumniUserService.lambdaQuery()
                .eq(AlumniUser::getIdentityAuthStatus, 1).list();
        Map<String, Long> byCity = new HashMap<>();
        Map<String, Long> byCollege = new HashMap<>();
        Map<String, Long> byIndustry = new HashMap<>();
        for (AlumniUser u : all) {
            if (StrUtil.isNotBlank(u.getCurrentCity())) byCity.merge(u.getCurrentCity(), 1L, Long::sum);
            if (StrUtil.isNotBlank(u.getCollege())) byCollege.merge(u.getCollege(), 1L, Long::sum);
            if (StrUtil.isNotBlank(u.getIndustry())) byIndustry.merge(u.getIndustry(), 1L, Long::sum);
        }
        return Result.ok(Map.of("byCity", byCity, "byCollege", byCollege, "byIndustry", byIndustry));
    }

    // ========== 找组织 ==========
    @GetMapping("/org-regions")
    public Result<List<Map<String, Object>>> listOrgRegions() {
        List<Map<String, Object>> regions = jdbcTemplate.queryForList(
            "SELECT DISTINCT region FROM alumni_organization WHERE region IS NOT NULL AND region != '' AND status = 1 ORDER BY region");
        return Result.ok(regions);
    }

    @GetMapping("/orgs")
    public Result<PageResult<AlumniOrganization>> listOrgs(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String region,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "20") int size) {
        LambdaQueryWrapper<AlumniOrganization> qw = new LambdaQueryWrapper<>();
        if (StrUtil.isNotBlank(keyword)) qw.like(AlumniOrganization::getOrgName, keyword);
        if (StrUtil.isNotBlank(type)) qw.eq(AlumniOrganization::getOrgType, type);
        if (StrUtil.isNotBlank(region)) qw.like(AlumniOrganization::getRegion, region);
        qw.eq(AlumniOrganization::getStatus, 1).orderByDesc(AlumniOrganization::getMemberCount);
        Page<AlumniOrganization> p = organizationService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @GetMapping("/orgs/{id}")
    public Result<Map<String, Object>> getOrgDetail(@PathVariable Long id) {
        AlumniOrganization org = organizationService.getById(id);
        List<OrgMember> members = orgMemberService.lambdaQuery()
                .eq(OrgMember::getOrgId, id).eq(OrgMember::getJoinStatus, 1).list();
        List<Long> userIds = members.stream().map(OrgMember::getUserId).distinct().collect(Collectors.toList());
        List<AlumniUser> users = userIds.isEmpty() ? List.of() : alumniUserService.listByIds(userIds);
        Map<Long, AlumniUser> userMap = users.stream().collect(Collectors.toMap(AlumniUser::getId, u -> u));
        Map<String, Object> result = new HashMap<>();
        result.put("org", org);
        result.put("members", members.stream().map(m -> {
            Map<String, Object> memberMap = new HashMap<>();
            memberMap.put("role", m.getMemberRole());
            memberMap.put("joinTime", m.getJoinTime());
            memberMap.put("user", userMap.get(m.getUserId()));
            return memberMap;
        }).collect(Collectors.toList()));
        result.put("memberCount", members.size());
        return Result.ok(result);
    }

    @PostMapping("/orgs/{id}/join")
    public Result<?> joinOrg(@RequestHeader("Authorization") String token, @PathVariable Long id,
                              @RequestBody Map<String, String> body) {
        Long userId = getUserId(token);
        OrgMember member = new OrgMember();
        member.setOrgId(id);
        member.setUserId(userId);
        member.setMemberRole("member");
        member.setJoinReason(body.getOrDefault("reason", ""));
        member.setJoinStatus(0);
        member.setJoinTime(LocalDateTime.now());
        orgMemberService.save(member);
        return Result.ok("申请已提交，等待审核");
    }

    @GetMapping("/orgs/my/count")
    public Result<Map<String, Object>> myOrgCount(@RequestHeader("Authorization") String token) {
        Long userId = getUserId(token);
        long count = orgMemberService.lambdaQuery()
                .eq(OrgMember::getUserId, userId)
                .eq(OrgMember::getJoinStatus, 1)
                .count();
        return Result.ok(Map.of("count", count));
    }

    /** 获取我加入的分会列表 */
    @GetMapping("/orgs/my")
    public Result<List<Map<String, Object>>> myOrgs(@RequestHeader("Authorization") String token) {
        Long userId = getUserId(token);
        List<OrgMember> members = orgMemberService.lambdaQuery()
                .eq(OrgMember::getUserId, userId)
                .eq(OrgMember::getJoinStatus, 1)
                .orderByDesc(OrgMember::getJoinTime)
                .list();
        List<Map<String, Object>> result = new ArrayList<>();
        for (OrgMember m : members) {
            AlumniOrganization org = organizationService.getById(m.getOrgId());
            if (org != null) {
                Map<String, Object> entry = new LinkedHashMap<>();
                entry.put("orgId", org.getId());
                entry.put("orgName", org.getOrgName());
                entry.put("orgType", org.getOrgType());
                entry.put("region", org.getRegion());
                entry.put("logo", org.getLogo());
                entry.put("memberCount", org.getMemberCount());
                entry.put("memberRole", m.getMemberRole());
                entry.put("joinTime", m.getJoinTime());
                result.add(entry);
            }
        }
        return Result.ok(result);
    }

    /** 获取我管理的分会列表 */
    @GetMapping("/orgs/my/managed")
    public Result<List<Map<String, Object>>> myManagedOrgs(@RequestHeader("Authorization") String token) {
        Long userId = getUserId(token);
        List<OrgMember> members = orgMemberService.lambdaQuery()
                .eq(OrgMember::getUserId, userId)
                .eq(OrgMember::getJoinStatus, 1)
                .in(OrgMember::getMemberRole, List.of("admin", "owner"))
                .orderByDesc(OrgMember::getJoinTime)
                .list();
        List<Map<String, Object>> result = new ArrayList<>();
        for (OrgMember m : members) {
            AlumniOrganization org = organizationService.getById(m.getOrgId());
            if (org != null) {
                Map<String, Object> entry = new LinkedHashMap<>();
                entry.put("orgId", org.getId());
                entry.put("orgName", org.getOrgName());
                entry.put("orgType", org.getOrgType());
                entry.put("region", org.getRegion());
                entry.put("logo", org.getLogo());
                entry.put("memberCount", org.getMemberCount());
                entry.put("memberRole", m.getMemberRole());
                entry.put("joinTime", m.getJoinTime());
                result.add(entry);
            }
        }
        return Result.ok(result);
    }

    // ========== 找班级 ==========
    @GetMapping("/classes")
    public Result<PageResult<AlumniClass>> listClasses(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String keyword, @RequestParam(required = false) Integer year,
            @RequestParam(required = false) String college) {
        LambdaQueryWrapper<AlumniClass> qw = new LambdaQueryWrapper<>();
        if (StrUtil.isNotBlank(keyword)) qw.like(AlumniClass::getClassName, keyword);
        if (year != null) qw.eq(AlumniClass::getEnrollmentYear, year);
        if (StrUtil.isNotBlank(college)) qw.eq(AlumniClass::getCollege, college);
        qw.eq(AlumniClass::getStatus, 1).orderByDesc(AlumniClass::getCohesionScore);
        Page<AlumniClass> p = classService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @GetMapping("/classes/{id}")
    public Result<Map<String, Object>> getClassDetail(@PathVariable Long id) {
        AlumniClass cls = classService.getById(id);
        List<ClassMember> members = classMemberService.lambdaQuery()
                .eq(ClassMember::getClassId, id).eq(ClassMember::getJoinStatus, 1).list();
        // 班级公告
        List<Map<String, Object>> notices = jdbcTemplate.queryForList(
            "SELECT * FROM class_notice WHERE class_id = ? ORDER BY create_time DESC LIMIT 5", id);
        Map<String, Object> result = new HashMap<>();
        result.put("class", cls);
        result.put("members", members.size());
        result.put("notices", notices);
        return Result.ok(result);
    }

    @PostMapping("/classes")
    public Result<?> createClass(@RequestHeader("Authorization") String token,
                                  @RequestBody AlumniClass cls) {
        Long userId = getUserId(token);
        cls.setAdminUserId(userId);
        cls.setMemberCount(1);
        cls.setCohesionScore(0);
        cls.setStatus(0);
        classService.save(cls);
        // 创建人自动成为管理员
        ClassMember member = new ClassMember();
        member.setClassId(cls.getId());
        member.setUserId(userId);
        member.setMemberRole("admin");
        member.setJoinStatus(1);
        classMemberService.save(member);
        return Result.ok(cls);
    }

    @PostMapping("/classes/{id}/join")
    public Result<?> joinClass(@RequestHeader("Authorization") String token, @PathVariable Long id) {
        Long userId = getUserId(token);
        ClassMember member = new ClassMember();
        member.setClassId(id);
        member.setUserId(userId);
        member.setMemberRole("member");
        member.setJoinStatus(0);
        classMemberService.save(member);
        return Result.ok("申请已提交");
    }

    // ========== 校友活动 ==========
    @GetMapping("/activities")
    public Result<PageResult<ActivityInfo>> listActivities(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Integer status,
        @RequestParam(required = false) String keyword) {
        LambdaQueryWrapper<ActivityInfo> qw = new LambdaQueryWrapper<>();
        if (status != null) qw.eq(ActivityInfo::getStatus, status);
        if (StrUtil.isNotBlank(keyword)) qw.like(ActivityInfo::getTitle, keyword);
        qw.orderByDesc(ActivityInfo::getStartTime);
        Page<ActivityInfo> p = activityService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @GetMapping("/activities/{id}")
    public Result<Map<String, Object>> getActivityDetail(@PathVariable Long id) {
        ActivityInfo act = activityService.getById(id);
        long signupCount = signupService.lambdaQuery()
                .eq(ActivitySignup::getActivityId, id).eq(ActivitySignup::getSignupStatus, 1).count();
        Map<String, Object> result = new HashMap<>();
        result.put("activity", act);
        result.put("signupCount", signupCount);
        return Result.ok(result);
    }

    @PostMapping("/activities/{id}/signup")
    public Result<?> signupActivity(@RequestHeader("Authorization") String token, @PathVariable Long id,
                                     @RequestBody(required = false) Map<String, Object> signupData) {
        Long userId = getUserId(token);
        ActivitySignup signup = new ActivitySignup();
        signup.setActivityId(id);
        signup.setUserId(userId);
        signup.setSignupData(signupData != null ? signupData.toString() : null);
        signup.setSignupStatus(1);
        signup.setSignupTime(LocalDateTime.now());
        signupService.save(signup);
        return Result.ok("报名成功");
    }

    @PostMapping("/activities/{id}/check-in")
    public Result<?> checkInActivity(@RequestHeader("Authorization") String token, @PathVariable Long id,
                                      @RequestParam(required = false) String point) {
        Long userId = getUserId(token);
        signupService.lambdaUpdate()
                .eq(ActivitySignup::getActivityId, id)
                .eq(ActivitySignup::getUserId, userId)
                .set(ActivitySignup::getCheckInStatus, 1)
                .set(ActivitySignup::getCheckInTime, LocalDateTime.now())
                .set(StrUtil.isNotBlank(point), ActivitySignup::getCheckInPoint, point)
                .update();
        return Result.ok("签到成功");
    }

    // ========== 校友广场 ==========
    @GetMapping("/posts")
    public Result<PageResult<SquarePost>> listPosts(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String category) {
        LambdaQueryWrapper<SquarePost> qw = new LambdaQueryWrapper<>();
        if (StrUtil.isNotBlank(category)) qw.eq(SquarePost::getPostCategory, category);
        qw.eq(SquarePost::getStatus, 1).orderByDesc(SquarePost::getCreateTime);
        Page<SquarePost> p = postService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @PostMapping("/posts")
    public Result<?> createPost(@RequestHeader("Authorization") String token,
                                 @RequestBody SquarePost post) {
        post.setUserId(getUserId(token));
        post.setStatus(0);
        post.setLikeCount(0);
        post.setCommentCount(0);
        postService.save(post);
        return Result.ok("发布成功");
    }

    @GetMapping("/posts/my")
    public Result<PageResult<SquarePost>> myPosts(@RequestHeader("Authorization") String token,
                                                   @RequestParam(defaultValue = "1") int page,
                                                   @RequestParam(defaultValue = "10") int size,
                                                   @RequestParam(required = false) Integer status) {
        Long userId = getUserId(token);
        LambdaQueryWrapper<SquarePost> qw = new LambdaQueryWrapper<>();
        qw.eq(SquarePost::getUserId, userId);
        if (status != null) qw.eq(SquarePost::getStatus, status);
        qw.orderByDesc(SquarePost::getCreateTime);
        Page<SquarePost> p = postService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @GetMapping("/activities/my")
    public Result<PageResult<Map<String, Object>>> myActivities(@RequestHeader("Authorization") String token,
                                                          @RequestParam(defaultValue = "1") int page,
                                                          @RequestParam(defaultValue = "10") int size) {
        Long userId = getUserId(token);
        List<Long> activityIds = signupService.lambdaQuery()
                .eq(ActivitySignup::getUserId, userId).list()
                .stream().map(ActivitySignup::getActivityId).collect(Collectors.toList());
        if (activityIds.isEmpty()) {
            return Result.ok(new PageResult<>(0, page, size, List.of()));
        }
        LambdaQueryWrapper<ActivityInfo> qw = new LambdaQueryWrapper<>();
        qw.in(ActivityInfo::getId, activityIds).orderByDesc(ActivityInfo::getStartTime);
        Page<ActivityInfo> p = activityService.page(new Page<>(page, size), qw);

        // 收集签到状态
        List<ActivitySignup> signups = signupService.lambdaQuery()
                .eq(ActivitySignup::getUserId, userId)
                .in(ActivitySignup::getActivityId, activityIds).list();
        Map<Long, Integer> checkInMap = signups.stream()
                .collect(Collectors.toMap(ActivitySignup::getActivityId, s -> s.getCheckInStatus() != null ? s.getCheckInStatus() : 0));

        List<Map<String, Object>> enriched = p.getRecords().stream().map(act -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", act.getId());
            m.put("title", act.getTitle());
            m.put("coverImg", act.getCoverImg());
            m.put("activityType", act.getActivityType());
            m.put("startTime", act.getStartTime());
            m.put("endTime", act.getEndTime());
            m.put("address", act.getAddress());
            m.put("maxParticipants", act.getMaxParticipants());
            m.put("currentParticipants", act.getCurrentParticipants());
            m.put("status", act.getStatus());
            m.put("orgId", act.getOrgId());
            long sc = signupService.lambdaQuery()
                    .eq(ActivitySignup::getActivityId, act.getId())
                    .eq(ActivitySignup::getSignupStatus, 1).count();
            m.put("signupCount", sc);
            m.put("checkedIn", checkInMap.getOrDefault(act.getId(), 0));
            return m;
        }).collect(Collectors.toList());
        return Result.ok(new PageResult<>(p.getTotal(), page, size, enriched));
    }

    @GetMapping("/activities/published")
    public Result<PageResult<Map<String, Object>>> myPublished(@RequestHeader("Authorization") String token,
                                                         @RequestParam(defaultValue = "1") int page,
                                                         @RequestParam(defaultValue = "10") int size) {
        Long userId = getUserId(token);
        LambdaQueryWrapper<ActivityInfo> qw = new LambdaQueryWrapper<>();
        qw.eq(ActivityInfo::getCreateBy, userId).orderByDesc(ActivityInfo::getStartTime);
        Page<ActivityInfo> p = activityService.page(new Page<>(page, size), qw);
        List<Map<String, Object>> enriched = p.getRecords().stream().map(act -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", act.getId());
            m.put("title", act.getTitle());
            m.put("coverImg", act.getCoverImg());
            m.put("activityType", act.getActivityType());
            m.put("startTime", act.getStartTime());
            m.put("endTime", act.getEndTime());
            m.put("address", act.getAddress());
            m.put("maxParticipants", act.getMaxParticipants());
            m.put("currentParticipants", act.getCurrentParticipants());
            m.put("status", act.getStatus());
            long sc = signupService.lambdaQuery()
                    .eq(ActivitySignup::getActivityId, act.getId())
                    .eq(ActivitySignup::getSignupStatus, 1).count();
            m.put("signupCount", sc);
            m.put("checkedIn", 0);
            return m;
        }).collect(Collectors.toList());
        return Result.ok(new PageResult<>(p.getTotal(), page, size, enriched));
    }

    @GetMapping("/classes/my")
    public Result<PageResult<AlumniClass>> myClasses(@RequestHeader("Authorization") String token,
                                                      @RequestParam(defaultValue = "1") int page,
                                                      @RequestParam(defaultValue = "10") int size) {
        Long userId = getUserId(token);
        List<Long> classIds = classMemberService.lambdaQuery()
                .eq(ClassMember::getUserId, userId).eq(ClassMember::getJoinStatus, 1).list()
                .stream().map(ClassMember::getClassId).collect(Collectors.toList());
        if (classIds.isEmpty()) {
            return Result.ok(new PageResult<>(0, page, size, List.of()));
        }
        LambdaQueryWrapper<AlumniClass> qw = new LambdaQueryWrapper<>();
        qw.in(AlumniClass::getId, classIds).orderByDesc(AlumniClass::getCreateTime);
        Page<AlumniClass> p = classService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @GetMapping("/posts/{id}/comments")
    public Result<List<SquareComment>> getComments(@PathVariable Long id) {
        return Result.ok(commentService.lambdaQuery()
                .eq(SquareComment::getPostId, id).eq(SquareComment::getStatus, 1)
                .orderByAsc(SquareComment::getCreateTime).list());
    }

    @PostMapping("/posts/{id}/comments")
    public Result<?> addComment(@RequestHeader("Authorization") String token,
                                 @PathVariable Long id, @RequestBody SquareComment comment) {
        comment.setPostId(id);
        comment.setUserId(getUserId(token));
        comment.setStatus(0);
        commentService.save(comment);
        postService.lambdaUpdate().eq(SquarePost::getId, id)
                .setSql("comment_count = comment_count + 1").update();
        return Result.ok("评论成功");
    }

    @PostMapping("/posts/{id}/like")
    public Result<?> likePost(@RequestHeader("Authorization") String token, @PathVariable Long id) {
        Long userId = getUserId(token);
        // 检查是否已经点赞
        String sql = "SELECT COUNT(*) FROM square_like WHERE post_id = ? AND user_id = ?";
        Integer count = jdbcTemplate.queryForObject(sql, Integer.class, id, userId);
        if (count != null && count > 0) {
            return Result.fail("已点赞");
        }
        jdbcTemplate.update("INSERT INTO square_like (post_id, user_id, create_time) VALUES (?, ?, NOW())", id, userId);
        postService.lambdaUpdate().eq(SquarePost::getId, id)
                .setSql("like_count = like_count + 1").update();
        return Result.ok("点赞成功");
    }

    @DeleteMapping("/posts/{id}/like")
    public Result<?> unlikePost(@RequestHeader("Authorization") String token, @PathVariable Long id) {
        Long userId = getUserId(token);
        jdbcTemplate.update("DELETE FROM square_like WHERE post_id = ? AND user_id = ?", id, userId);
        postService.lambdaUpdate().eq(SquarePost::getId, id)
                .setSql("like_count = GREATEST(like_count - 1, 0)").update();
        return Result.ok("取消点赞");
    }

    @GetMapping("/posts/{id}/liked")
    public Result<Map<String, Boolean>> checkLiked(@RequestHeader("Authorization") String token, @PathVariable Long id) {
        Long userId = getUserId(token);
        String sql = "SELECT COUNT(*) FROM square_like WHERE post_id = ? AND user_id = ?";
        Integer count = jdbcTemplate.queryForObject(sql, Integer.class, id, userId);
        return Result.ok(Map.of("liked", count != null && count > 0));
    }

    // ========== 校友互助 ==========
    @GetMapping("/helps")
    public Result<PageResult<MutualHelp>> listHelps(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String helpType) {
        LambdaQueryWrapper<MutualHelp> qw = new LambdaQueryWrapper<>();
        if (StrUtil.isNotBlank(helpType)) qw.eq(MutualHelp::getHelpType, helpType);
        qw.eq(MutualHelp::getStatus, 1).orderByDesc(MutualHelp::getCreateTime);
        Page<MutualHelp> p = helpService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @PostMapping("/helps")
    public Result<?> createHelp(@RequestHeader("Authorization") String token,
                                 @RequestBody MutualHelp help) {
        help.setUserId(getUserId(token));
        help.setStatus(1);
        help.setViewCount(0);
        helpService.save(help);
        return Result.ok("发布成功");
    }

    // ========== 校友企业 ==========
    @GetMapping("/enterprises")
    public Result<PageResult<AlumniEnterprise>> listEnterprises(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String industry) {
        LambdaQueryWrapper<AlumniEnterprise> qw = new LambdaQueryWrapper<>();
        if (StrUtil.isNotBlank(industry)) qw.eq(AlumniEnterprise::getIndustry, industry);
        qw.eq(AlumniEnterprise::getStatus, 1).orderByDesc(AlumniEnterprise::getCreateTime);
        Page<AlumniEnterprise> p = enterpriseService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @PostMapping("/enterprises")
    public Result<?> applyEnterprise(@RequestHeader("Authorization") String token,
                                      @RequestBody AlumniEnterprise enterprise) {
        enterprise.setUserId(getUserId(token));
        enterprise.setStatus(0);
        enterpriseService.save(enterprise);
        return Result.ok("申请已提交，等待审核");
    }

    // ========== 校友相册 ==========
    @GetMapping("/albums")
    public Result<PageResult<AlbumInfo>> listAlbums(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "10") int size) {
        LambdaQueryWrapper<AlbumInfo> qw = new LambdaQueryWrapper<>();
        qw.eq(AlbumInfo::getStatus, 1).orderByDesc(AlbumInfo::getCreateTime);
        Page<AlbumInfo> p = albumService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }
}
