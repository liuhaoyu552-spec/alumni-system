package com.zhxy.alumni.controller;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zhxy.alumni.entity.*;
import com.zhxy.alumni.service.*;
import com.zhxy.alumni.service.impl.AlumniStudentArchiveServiceImpl;
import com.zhxy.common.core.PageResult;
import com.zhxy.common.core.Result;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;

@RestController
@RequestMapping("/api/admin/alumni")
@RequiredArgsConstructor
public class AlumniDataController {

    private final JdbcTemplate jdbcTemplate;
    private final AlumniUserService alumniUserService;
    private final AlumniStudentArchiveService studentArchiveService;
    private final AlumniTeacherArchiveService teacherArchiveService;
    private final AlumniFamousService famousService;
    private final AlumniTagService tagService;
    private final AlumniHistoryDepartmentService historyDeptService;
    private final AlumniMajorService majorService;
    private final AlumniCardService cardService;
    private final ActivityInfoService activityInfoService;

    // ========== 校友主库 ==========

    @PostMapping("/users")
    public Result<?> createUser(@RequestBody AlumniUser user) {
        if (StrUtil.isBlank(user.getRealName())) return Result.fail("姓名不能为空");
        if (StrUtil.isBlank(user.getPhone())) return Result.fail("手机号不能为空");
        if (user.getIdentityAuthStatus() == null) {
            user.setIdentityAuthStatus(1);
        }
        user.setRegisterTime(java.time.LocalDateTime.now());
        alumniUserService.save(user);

        AlumniCard card = new AlumniCard();
        card.setUserId(user.getId());
        card.setCardNo("AL" + String.format("%08d", user.getId()));
        card.setCardStatus(1);
        card.setApplyTime(java.time.LocalDateTime.now());
        card.setApproveTime(java.time.LocalDateTime.now());
        cardService.save(card);

        return Result.ok(user);
    }

    @GetMapping("/users/page")
    public Result<PageResult<AlumniUser>> userPage(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String keyword, @RequestParam(required = false) String college,
            @RequestParam(required = false) String industry, @RequestParam(required = false) String city,
            @RequestParam(required = false) Integer gradYear, @RequestParam(required = false) String alumniType,
            @RequestParam(required = false, defaultValue = "1") Integer authStatus,
            @RequestParam(required = false) Boolean registeredOnly) {
        LambdaQueryWrapper<AlumniUser> qw = new LambdaQueryWrapper<>();
        if (StrUtil.isNotBlank(keyword)) {
            qw.and(w -> w.like(AlumniUser::getRealName, keyword).or().like(AlumniUser::getPhone, keyword)
                    .or().like(AlumniUser::getCompany, keyword).or().like(AlumniUser::getUsername, keyword));
        }
        if (StrUtil.isNotBlank(college)) qw.eq(AlumniUser::getCollege, college);
        if (StrUtil.isNotBlank(industry)) qw.eq(AlumniUser::getIndustry, industry);
        if (StrUtil.isNotBlank(city)) qw.eq(AlumniUser::getCurrentCity, city);
        if (StrUtil.isNotBlank(alumniType)) qw.eq(AlumniUser::getAlumniType, alumniType);
        if (authStatus != null && authStatus != -1) qw.eq(AlumniUser::getIdentityAuthStatus, authStatus);
        if (Boolean.TRUE.equals(registeredOnly)) {
            qw.isNotNull(AlumniUser::getUsername).isNotNull(AlumniUser::getPhone);
        }
        qw.orderByDesc(AlumniUser::getCreateTime);
        Page<AlumniUser> p = alumniUserService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @GetMapping("/users/{id}")
    public Result<AlumniUser> getUserDetail(@PathVariable Long id) {
        return Result.ok(alumniUserService.getById(id));
    }

    @PutMapping("/users/{id}")
    public Result<?> updateUser(@PathVariable Long id, @RequestBody AlumniUser user) {
        user.setId(id);
        alumniUserService.updateById(user);
        return Result.ok();
    }

    @DeleteMapping("/users/batch")
    public Result<?> batchDeleteUsers(@RequestBody List<Long> ids) {
        alumniUserService.removeBatchByIds(ids);
        return Result.ok();
    }

    @PostMapping("/users/merge")
    public Result<?> mergeUsers(@RequestBody Map<String, List<Long>> param) {
        List<Long> ids = param.get("ids");
        if (ids == null || ids.size() < 2) return Result.fail("至少选择2条数据");
        AlumniUser keep = alumniUserService.getById(ids.get(0));
        if (keep == null) return Result.fail("目标用户不存在");
        List<Long> toMerge = ids.subList(1, ids.size());
        for (Long mergeId : toMerge) {
            jdbcTemplate.update("UPDATE alumni_user_tag SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE alumni_card SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE org_member SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE class_member SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE activity_signup SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE square_post SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE square_comment SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE square_like SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE donate_record SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE visit_booking SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE school_booking SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE user_message SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE user_name_card SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE user_coupon SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE feedback SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE mutual_help SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE alumni_enterprise SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
            jdbcTemplate.update("UPDATE points_record SET user_id = ? WHERE user_id = ?", keep.getId(), mergeId);
        }
        alumniUserService.removeBatchByIds(toMerge);
        return Result.ok();
    }

    // ========== 学生档案管理 ==========

    @GetMapping("/student-archive/page")
    public Result<PageResult<AlumniStudentArchive>> studentArchivePage(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String idCard,
            @RequestParam(required = false) Integer gradYear, @RequestParam(required = false) String college,
            @RequestParam(required = false) String major) {
        LambdaQueryWrapper<AlumniStudentArchive> qw = new LambdaQueryWrapper<>();
        if (StrUtil.isNotBlank(keyword)) {
            qw.and(w -> w.like(AlumniStudentArchive::getRealName, keyword)
                    .or().like(AlumniStudentArchive::getStudentNo, keyword));
        }
        if (StrUtil.isNotBlank(idCard)) qw.eq(AlumniStudentArchive::getIdCard, idCard);
        if (gradYear != null) qw.eq(AlumniStudentArchive::getGraduationYear, gradYear);
        if (StrUtil.isNotBlank(college)) qw.eq(AlumniStudentArchive::getCollege, college);
        if (StrUtil.isNotBlank(major)) qw.eq(AlumniStudentArchive::getMajor, major);
        qw.orderByDesc(AlumniStudentArchive::getGraduationYear);
        Page<AlumniStudentArchive> p = studentArchiveService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @PostMapping("/student-archive/import")
    public Result<?> importStudentArchive(@RequestParam("file") MultipartFile file,
                                           @RequestParam(defaultValue = "manual") String batch) {
        try {
            studentArchiveService.importExcel(file, batch);
            return Result.ok("导入完成");
        } catch (Exception e) {
            return Result.fail(e.getMessage() != null ? e.getMessage() : "导入失败");
        }
    }

    @GetMapping("/student-archive/export")
    public void exportStudentArchive(HttpServletResponse response, @RequestParam(required = false) List<Long> ids) {
        studentArchiveService.exportExcel(response, ids);
    }

    @GetMapping("/student-archive/duplicates")
    public Result<List<Long>> findStudentDuplicates() {
        return Result.ok(studentArchiveService.findDuplicates());
    }

    @PostMapping("/student-archive/merge")
    public Result<?> mergeStudentDuplicates(@RequestBody Map<String, List<Long>> param) {
        int count = studentArchiveService.mergeDuplicates(param.get("keepIds"), param.get("mergeIds"));
        return Result.ok("合并了 " + count + " 条重复数据");
    }

    @DeleteMapping("/student-archive/batch")
    public Result<?> batchDeleteStudent(@RequestBody List<Long> ids) {
        studentArchiveService.removeBatchByIds(ids);
        return Result.ok();
    }

    @PostMapping("/student-archive")
    public Result<?> createStudentArchive(@RequestBody AlumniStudentArchive record) {
        studentArchiveService.save(record);
        return Result.ok();
    }

    @PutMapping("/student-archive/{id}")
    public Result<?> updateStudentArchive(@PathVariable Long id, @RequestBody AlumniStudentArchive record) {
        record.setId(id);
        studentArchiveService.updateById(record);
        return Result.ok();
    }

    @PostMapping("/student-archive/batch-update")
    public Result<?> batchUpdateStudent(@RequestBody Map<String, Object> params) {
        @SuppressWarnings("unchecked")
        List<Long> ids = (List<Long>) params.get("ids");
        AlumniStudentArchive update = new AlumniStudentArchive();
        if (params.containsKey("college")) update.setCollege((String) params.get("college"));
        if (params.containsKey("major")) update.setMajor((String) params.get("major"));
        if (ids != null && !ids.isEmpty()) {
            studentArchiveService.lambdaUpdate().in(AlumniStudentArchive::getId, ids).update(update);
        }
        return Result.ok();
    }

    // ========== 教职工档案管理 ==========

    @GetMapping("/teacher-archive/page")
    public Result<PageResult<AlumniTeacherArchive>> teacherArchivePage(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String keyword) {
        LambdaQueryWrapper<AlumniTeacherArchive> qw = new LambdaQueryWrapper<>();
        if (StrUtil.isNotBlank(keyword)) {
            qw.and(w -> w.like(AlumniTeacherArchive::getRealName, keyword)
                    .or().like(AlumniTeacherArchive::getTeacherNo, keyword));
        }
        qw.orderByDesc(AlumniTeacherArchive::getCreateTime);
        Page<AlumniTeacherArchive> p = teacherArchiveService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @PostMapping("/teacher-archive/import")
    public Result<?> importTeacherArchive(@RequestParam("file") MultipartFile file) {
        teacherArchiveService.importExcel(file);
        return Result.ok("导入完成");
    }

    @GetMapping("/teacher-archive/export")
    public void exportTeacherArchive(HttpServletResponse response) {
        teacherArchiveService.exportExcel(response);
    }

    @PostMapping("/teacher-archive/merge")
    public Result<?> mergeTeacherDuplicates() {
        int count = teacherArchiveService.mergeDuplicates();
        return Result.ok("合并了 " + count + " 条重复数据");
    }

    @DeleteMapping("/teacher-archive/batch")
    public Result<?> batchDeleteTeacher(@RequestBody List<Long> ids) {
        teacherArchiveService.removeBatchByIds(ids);
        return Result.ok();
    }

    @PostMapping("/teacher-archive")
    public Result<?> createTeacherArchive(@RequestBody AlumniTeacherArchive record) {
        teacherArchiveService.save(record);
        return Result.ok();
    }

    @PutMapping("/teacher-archive/{id}")
    public Result<?> updateTeacherArchive(@PathVariable Long id, @RequestBody AlumniTeacherArchive record) {
        record.setId(id);
        teacherArchiveService.updateById(record);
        return Result.ok();
    }

    // ========== 标签管理 ==========

    @GetMapping("/tags")
    public Result<List<AlumniTag>> listTags() {
        return Result.ok(tagService.list());
    }

    @PostMapping("/tags")
    public Result<?> createTag(@RequestBody AlumniTag tag) {
        tagService.save(tag);
        return Result.ok();
    }

    @PutMapping("/tags/{id}")
    public Result<?> updateTag(@PathVariable Long id, @RequestBody AlumniTag tag) {
        tag.setId(id);
        tagService.updateById(tag);
        return Result.ok();
    }

    @DeleteMapping("/tags/{id}")
    public Result<?> deleteTag(@PathVariable Long id) {
        tagService.removeById(id);
        return Result.ok();
    }

    @PostMapping("/tags/smart/execute")
    public Result<?> executeSmartTags() {
        List<AlumniTag> smartTags = tagService.lambdaQuery().eq(AlumniTag::getTagType, 2).list();
        for (AlumniTag tag : smartTags) {
            // 解析智能标签条件JSON并应用
            tagService.applySmartTag(tag);
        }
        return Result.ok("智能标签执行完成");
    }

    // ========== 知名校友 ==========

    @GetMapping("/famous/page")
    public Result<PageResult<AlumniFamous>> famousPage(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String category) {
        LambdaQueryWrapper<AlumniFamous> qw = new LambdaQueryWrapper<>();
        if (StrUtil.isNotBlank(category)) qw.eq(AlumniFamous::getCategory, category);
        qw.eq(AlumniFamous::getIsShow, 1).orderByAsc(AlumniFamous::getSort);
        Page<AlumniFamous> p = famousService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @PostMapping("/famous")
    public Result<?> createFamous(@RequestBody AlumniFamous famous) {
        // 自动将校友标记为知名校友
        if (famous.getUserId() != null) {
            alumniUserService.lambdaUpdate().set(AlumniUser::getIsFamous, 1)
                    .eq(AlumniUser::getId, famous.getUserId()).update();
        }
        famousService.save(famous);
        return Result.ok();
    }

    @PostMapping("/famous/from-user/{userId}")
    public Result<?> famousFromUser(@PathVariable Long userId, @RequestBody AlumniFamous famous) {
        AlumniUser user = alumniUserService.getById(userId);
        if (user == null) return Result.fail("校友不存在");
        famous.setUserId(userId);
        famous.setRealName(user.getRealName());
        famous.setAvatar(user.getAvatar());
        famousService.save(famous);
        user.setIsFamous(1);
        alumniUserService.updateById(user);
        return Result.ok();
    }

    @DeleteMapping("/famous/{id}")
    public Result<?> deleteFamous(@PathVariable Long id) {
        famousService.removeById(id);
        return Result.ok();
    }

    // ========== 历史院系管理 ==========

    @GetMapping("/history-dept")
    public Result<List<AlumniHistoryDepartment>> listHistoryDept(@RequestParam(required = false) Integer year) {
        LambdaQueryWrapper<AlumniHistoryDepartment> qw = new LambdaQueryWrapper<>();
        if (year != null) {
            qw.le(AlumniHistoryDepartment::getStartYear, year)
              .ge(AlumniHistoryDepartment::getEndYear, year);
        }
        qw.orderByAsc(AlumniHistoryDepartment::getStartYear);
        return Result.ok(historyDeptService.list(qw));
    }

    @PostMapping("/history-dept")
    public Result<?> saveHistoryDept(@RequestBody AlumniHistoryDepartment dept) {
        historyDeptService.save(dept);
        return Result.ok();
    }

    @PutMapping("/history-dept/{id}")
    public Result<?> updateHistoryDept(@PathVariable Long id, @RequestBody AlumniHistoryDepartment dept) {
        dept.setId(id);
        historyDeptService.updateById(dept);
        return Result.ok();
    }

    @DeleteMapping("/history-dept/{id}")
    public Result<?> deleteHistoryDept(@PathVariable Long id) {
        historyDeptService.removeById(id);
        return Result.ok();
    }

    @PostMapping("/history-dept/batch-import")
    public Result<?> batchImportHistoryDept(@RequestParam("file") MultipartFile file) {
        historyDeptService.importExcel(file);
        return Result.ok();
    }

    @GetMapping("/history-dept/export")
    public void exportHistoryDept(HttpServletResponse response) {
        historyDeptService.exportExcel(response);
    }

    // ========== 专业库管理 ==========

    @GetMapping("/majors")
    public Result<List<AlumniMajor>> listMajors(@RequestParam(required = false) Long deptId) {
        LambdaQueryWrapper<AlumniMajor> qw = new LambdaQueryWrapper<>();
        if (deptId != null) qw.eq(AlumniMajor::getDepartmentId, deptId);
        return Result.ok(majorService.list(qw));
    }

    @PostMapping("/majors")
    public Result<?> saveMajor(@RequestBody AlumniMajor major) {
        majorService.save(major);
        return Result.ok();
    }

    @PutMapping("/majors/{id}")
    public Result<?> updateMajor(@PathVariable Long id, @RequestBody AlumniMajor major) {
        major.setId(id);
        majorService.updateById(major);
        return Result.ok();
    }

    @DeleteMapping("/majors/{id}")
    public Result<?> deleteMajor(@PathVariable Long id) {
        majorService.removeById(id);
        return Result.ok();
    }

    @PostMapping("/majors/sync")
    public Result<?> syncMajorData() {
        List<AlumniMajor> majors = majorService.list();
        List<Object[]> batchArgs = new ArrayList<>();
        for (AlumniMajor major : majors) {
            AlumniHistoryDepartment dept = historyDeptService.getById(major.getDepartmentId());
            if (dept != null) {
                batchArgs.add(new Object[]{ dept.getDepartmentName(), dept.getDepartmentName(), major.getMajorName() });
            }
        }
        if (!batchArgs.isEmpty()) {
            jdbcTemplate.batchUpdate(
                "UPDATE alumni_student_archive SET college = ? WHERE college = ? AND major = ?", batchArgs);
        }
        return Result.ok("同步完成");
    }

    @DeleteMapping("/majors/batch")
    public Result<?> batchDeleteMajors(@RequestBody List<Long> ids) {
        if (ids == null || ids.isEmpty()) return Result.fail("请选择要删除的专业");
        majorService.removeBatchByIds(ids);
        return Result.ok();
    }

    // ========== 校友卡管理 ==========

    @GetMapping("/cards/page")
    public Result<PageResult<AlumniCard>> cardsPage(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String keyword, @RequestParam(required = false) Integer status) {
        LambdaQueryWrapper<AlumniCard> qw = new LambdaQueryWrapper<>();
        if (StrUtil.isNotBlank(keyword)) qw.like(AlumniCard::getCardNo, keyword);
        if (status != null) qw.eq(AlumniCard::getCardStatus, status);
        qw.orderByDesc(AlumniCard::getCreateTime);
        Page<AlumniCard> p = cardService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @PutMapping("/cards/{id}")
    public Result<?> updateCard(@PathVariable Long id, @RequestBody AlumniCard card) {
        card.setId(id);
        cardService.updateById(card);
        return Result.ok();
    }

    @DeleteMapping("/cards/{id}")
    public Result<?> deleteCard(@PathVariable Long id) {
        cardService.removeById(id);
        return Result.ok();
    }

    @GetMapping("/cards/export")
    public void exportCards(HttpServletResponse response) {
        cardService.exportExcel(response);
    }

    // ========== 活动管理（后台） ==========

    @GetMapping("/activities")
    public Result<PageResult<ActivityInfo>> listActivities(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String keyword, @RequestParam(required = false) Integer status) {
        LambdaQueryWrapper<ActivityInfo> qw = new LambdaQueryWrapper<>();
        if (StrUtil.isNotBlank(keyword)) qw.like(ActivityInfo::getTitle, keyword);
        if (status != null) qw.eq(ActivityInfo::getStatus, status);
        qw.orderByDesc(ActivityInfo::getStartTime);
        Page<ActivityInfo> p = activityInfoService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    // ========== 统计分析 ==========

    @GetMapping("/stats/by-college")
    public Result<List<Map<String, Object>>> statByCollege() {
        List<Map<String, Object>> result = jdbcTemplate.queryForList(
            "SELECT IFNULL(education, '未知') AS name, COUNT(*) AS value FROM alumni_user GROUP BY education ORDER BY value DESC");
        return Result.ok(result);
    }

    @GetMapping("/stats/by-year")
    public Result<List<Map<String, Object>>> statByYear() {
        List<Map<String, Object>> result = jdbcTemplate.queryForList(
            "SELECT graduation_year AS year, COUNT(*) AS count FROM alumni_student_archive WHERE graduation_year IS NOT NULL GROUP BY graduation_year ORDER BY graduation_year");
        return Result.ok(result);
    }

    @GetMapping("/stats/overview")
    public Result<Map<String, Object>> overview() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalAlumni", alumniUserService.count());
        stats.put("registeredAlumni", alumniUserService.lambdaQuery().isNotNull(AlumniUser::getOpenid).count());
        stats.put("authAlumni", alumniUserService.lambdaQuery().eq(AlumniUser::getIdentityAuthStatus, 1).count());
        stats.put("totalStudents", studentArchiveService.count());
        stats.put("totalTeachers", teacherArchiveService.count());
        stats.put("totalOrganizations", 0L); // 待组织模块完成后更新
        return Result.ok(stats);
    }
}
