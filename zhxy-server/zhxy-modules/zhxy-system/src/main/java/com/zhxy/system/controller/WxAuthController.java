package com.zhxy.system.controller;

import cn.binarywang.wx.miniapp.api.WxMaService;
import cn.binarywang.wx.miniapp.bean.WxMaJscode2SessionResult;
import cn.hutool.core.util.RandomUtil;
import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zhxy.alumni.entity.AlumniCard;
import com.zhxy.alumni.entity.AlumniUser;
import com.zhxy.alumni.entity.UserMessage;
import com.zhxy.alumni.service.AlumniCardService;
import com.zhxy.alumni.service.AlumniUserService;
import com.zhxy.alumni.service.UserMessageService;
import com.zhxy.common.core.PageResult;
import com.zhxy.common.core.Result;
import com.zhxy.common.exception.BusinessException;
import com.zhxy.common.security.JwtUtils;
import com.zhxy.common.web.RateLimit;
import com.zhxy.message.service.SmsSender;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

@Slf4j
@RestController
@RequestMapping("/api/wx")
@RequiredArgsConstructor
public class WxAuthController {

    private static final Pattern PHONE_PATTERN = Pattern.compile("^1[3-9]\\d{9}$");
    private static final String SMS_CODE_PREFIX = "sms:code:";

    /** Redis 不可用时的内存级验证码兜底，value 为 code|expireTimestamp */
    private static final ConcurrentHashMap<String, String> SMS_CODE_FALLBACK = new ConcurrentHashMap<>();

    private final AlumniUserService alumniUserService;
    private final AlumniCardService alumniCardService;
    private final JwtUtils jwtUtils;
    private final UserMessageService userMessageService;
    private final WxMaService wxMaService;
    private final PasswordEncoder passwordEncoder;
    private final SmsSender smsSender;
    private final StringRedisTemplate stringRedisTemplate;

    @PostMapping("/login")
    @RateLimit(maxRequests = 10, seconds = 60)
    public Result<Map<String, Object>> login(@RequestBody Map<String, String> body) {
        String code = body.getOrDefault("code", "");
        if (StrUtil.isBlank(code)) {
            return Result.fail("登录凭证不能为空");
        }

        String openid;
        String unionid = null;
        try {
            WxMaJscode2SessionResult session = wxMaService.getUserService().getSessionInfo(code);
            openid = session.getOpenid();
            unionid = session.getUnionid();
        } catch (Exception e) {
            // 开发模式：微信 API 不可用时使用 code 的 hash 作为测试 openid
            log.warn("微信API不可用(开发模式)，使用测试openid, code: {}", code);
            openid = "dev_" + Math.abs(code.hashCode());
        }

        // 同一 openid 下可能有多个账号（多人共用一台手机），取最近注册的
        List<AlumniUser> users = alumniUserService.lambdaQuery()
                .eq(AlumniUser::getOpenid, openid)
                .orderByDesc(AlumniUser::getRegisterTime)
                .last("LIMIT 1")
                .list();
        AlumniUser alumniUser = users.isEmpty() ? null : users.get(0);

        if (alumniUser == null) {
            alumniUser = new AlumniUser();
            alumniUser.setOpenid(openid);
            alumniUser.setUnionid(unionid);
            alumniUser.setRegisterTime(LocalDateTime.now());
            alumniUser.setLastLoginTime(LocalDateTime.now());
            alumniUserService.save(alumniUser);
        } else {
            alumniUser.setLastLoginTime(LocalDateTime.now());
            alumniUserService.updateById(alumniUser);
        }

        String token = jwtUtils.generateToken(alumniUser.getId(), openid, null);

        Map<String, Object> result = new HashMap<>();
        result.put("token", token);
        result.put("userId", alumniUser.getId());
        result.put("openid", openid);
        result.put("isNewUser", alumniUser.getRealName() == null);
        result.put("needRegister", StrUtil.isBlank(alumniUser.getPhone()));
        result.put("realAuthStatus", alumniUser.getRealAuthStatus());
        result.put("identityAuthStatus", alumniUser.getIdentityAuthStatus());
        return Result.ok(result);
    }

    @PostMapping("/login/password")
    @RateLimit(maxRequests = 10, seconds = 60)
    public Result<Map<String, Object>> passwordLogin(@RequestBody Map<String, String> body) {
        String phone = body.get("phone");
        String password = body.get("password");

        if (StrUtil.isBlank(phone) || !PHONE_PATTERN.matcher(phone).matches()) {
            return Result.fail("手机号格式不正确");
        }
        if (StrUtil.isBlank(password)) {
            return Result.fail("密码不能为空");
        }

        // 优先取已设置密码的最新记录，避免微信登录产生的空密码记录干扰
        List<AlumniUser> users = alumniUserService.lambdaQuery()
                .eq(AlumniUser::getPhone, phone)
                .isNotNull(AlumniUser::getPassword)
                .ne(AlumniUser::getPassword, "")
                .orderByDesc(AlumniUser::getLastLoginTime)
                .last("LIMIT 1")
                .list();
        if (users.isEmpty()) {
            // 没有已设密码的账号，检查是否至少存在该手机号的记录
            long phoneCount = alumniUserService.lambdaQuery()
                    .eq(AlumniUser::getPhone, phone).count();
            if (phoneCount > 0) {
                return Result.fail("该账号未设置密码，请使用微信登录后设置密码");
            }
            return Result.fail("该手机号尚未注册");
        }
        AlumniUser user = users.get(0);
        if (!passwordEncoder.matches(password, user.getPassword())) {
            return Result.fail("密码不正确");
        }

        user.setLastLoginTime(LocalDateTime.now());
        alumniUserService.updateById(user);

        String token = jwtUtils.generateToken(user.getId(), user.getOpenid(), null);

        Map<String, Object> result = new HashMap<>();
        result.put("token", token);
        result.put("userId", user.getId());
        result.put("openid", user.getOpenid());
        result.put("needRegister", false);
        result.put("realAuthStatus", user.getRealAuthStatus() != null ? user.getRealAuthStatus() : 0);
        result.put("identityAuthStatus", user.getIdentityAuthStatus() != null ? user.getIdentityAuthStatus() : 0);
        return Result.ok(result);
    }

    @GetMapping("/userinfo")
    public Result<AlumniUser> getUserInfo(@RequestHeader("Authorization") String auth) {
        if (StrUtil.isBlank(auth) || !auth.startsWith("Bearer ")) {
            throw new BusinessException(401, "未登录");
        }
        Long userId = jwtUtils.getUserId(auth.substring(7));
        AlumniUser user = alumniUserService.getById(userId);
        if (user == null) {
            throw new BusinessException(401, "用户不存在");
        }
        return Result.ok(user);
    }

    @PostMapping("/user/update-profile")
    public Result<?> updateProfile(@RequestHeader("Authorization") String auth,
                                    @RequestBody Map<String, String> body) {
        if (StrUtil.isBlank(auth) || !auth.startsWith("Bearer ")) {
            throw new BusinessException(401, "未登录");
        }
        Long userId = jwtUtils.getUserId(auth.substring(7));
        String nickname = body.get("nickname");
        if (StrUtil.isBlank(nickname)) {
            return Result.fail("昵称不能为空");
        }
        if (nickname.length() > 32) {
            return Result.fail("昵称长度不能超过32个字符");
        }
        alumniUserService.lambdaUpdate()
                .eq(AlumniUser::getId, userId)
                .set(AlumniUser::getNickname, nickname)
                .update();
        return Result.ok("昵称修改成功");
    }

    @PostMapping("/user/change-password")
    public Result<?> changePassword(@RequestHeader("Authorization") String auth,
                                     @RequestBody Map<String, String> body) {
        if (StrUtil.isBlank(auth) || !auth.startsWith("Bearer ")) {
            throw new BusinessException(401, "未登录");
        }
        Long userId = jwtUtils.getUserId(auth.substring(7));
        String oldPassword = body.get("oldPassword");
        String newPassword = body.get("newPassword");
        if (StrUtil.isBlank(oldPassword) || StrUtil.isBlank(newPassword)) {
            return Result.fail("密码不能为空");
        }
        if (newPassword.length() < 6) {
            return Result.fail("新密码长度不能少于6位");
        }
        AlumniUser user = alumniUserService.getById(userId);
        if (user == null || StrUtil.isBlank(user.getPassword())) {
            return Result.fail("当前账号未设置密码");
        }
        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            return Result.fail("旧密码不正确");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        alumniUserService.updateById(user);
        return Result.ok("密码修改成功");
    }

    @PostMapping("/user/bind-phone")
    @RateLimit(maxRequests = 3, seconds = 60)
    public Result<?> bindPhone(@RequestHeader("Authorization") String auth,
                                @RequestBody Map<String, String> body) {
        if (StrUtil.isBlank(auth) || !auth.startsWith("Bearer ")) {
            throw new BusinessException(401, "未登录");
        }
        Long userId = jwtUtils.getUserId(auth.substring(7));
        String phone = body.get("phone");
        if (StrUtil.isBlank(phone)) {
            return Result.fail("手机号不能为空");
        }
        if (!PHONE_PATTERN.matcher(phone).matches()) {
            return Result.fail("手机号格式不正确");
        }
        // 检查手机号是否已被其他用户绑定
        long dupPhone = alumniUserService.lambdaQuery()
                .eq(AlumniUser::getPhone, phone)
                .ne(AlumniUser::getId, userId)
                .count();
        if (dupPhone > 0) {
            return Result.fail("该手机号已被其他用户绑定");
        }
        alumniUserService.lambdaUpdate()
                .eq(AlumniUser::getId, userId)
                .set(AlumniUser::getPhone, phone)
                .update();
        return Result.ok("手机号修改成功");
    }

    @PostMapping("/user/send-sms-code")
    @RateLimit(maxRequests = 1, seconds = 60)
    public Result<?> sendSmsCode(@RequestBody Map<String, String> body) {
        String phone = body.get("phone");
        if (StrUtil.isBlank(phone)) {
            return Result.fail("手机号不能为空");
        }
        if (!PHONE_PATTERN.matcher(phone).matches()) {
            return Result.fail("手机号格式不正确");
        }
        String code = RandomUtil.randomNumbers(6);
        saveSmsCode(phone, code);
        try {
            smsSender.send(phone, "智慧校友", "SMS_REGISTER", "{\"code\":\"" + code + "\"}");
        } catch (Exception e) {
            log.warn("短信发送失败(开发模式使用Mock): phone={}, code={}", phone, code);
        }
        log.info("验证码已发送: phone={}, code={}", phone, code);
        return Result.ok("验证码已发送");
    }

    private void saveSmsCode(String phone, String code) {
        try {
            stringRedisTemplate.opsForValue().set(SMS_CODE_PREFIX + phone, code, Duration.ofMinutes(5));
        } catch (Exception e) {
            log.warn("Redis不可用，使用内存存储验证码: phone={}", phone);
            long expireTs = System.currentTimeMillis() + 5 * 60 * 1000;
            SMS_CODE_FALLBACK.put(phone, code + "|" + expireTs);
            // 清理过期条目
            SMS_CODE_FALLBACK.entrySet().removeIf(entry -> {
                try {
                    String[] parts = entry.getValue().split("\\|");
                    return parts.length == 2 && Long.parseLong(parts[1]) < System.currentTimeMillis();
                } catch (Exception ex) { return true; }
            });
        }
    }

    private boolean verifySmsCode(String phone, String code) {
        try {
            String cached = stringRedisTemplate.opsForValue().get(SMS_CODE_PREFIX + phone);
            if (cached != null && cached.equals(code)) {
                stringRedisTemplate.delete(SMS_CODE_PREFIX + phone);
                return true;
            }
            if (cached != null) return false;
        } catch (Exception e) {
            log.warn("Redis查询失败，尝试内存验证码: phone={}", phone);
        }
        String fallback = SMS_CODE_FALLBACK.remove(phone);
        if (fallback != null) {
            String[] parts = fallback.split("\\|");
            if (parts.length == 2) {
                try {
                    if (Long.parseLong(parts[1]) < System.currentTimeMillis()) return false;
                } catch (Exception e) { return false; }
                return parts[0].equals(code);
            }
        }
        return false;
    }

    @PostMapping("/register")
    @RateLimit(maxRequests = 3, seconds = 60)
    public Result<?> register(@RequestHeader(value = "Authorization", required = false) String auth,
                              @RequestBody Map<String, String> body) {
        if (StrUtil.isBlank(auth) || !auth.startsWith("Bearer ")) {
            throw new BusinessException(401, "请先完成微信登录");
        }
        Long userId = jwtUtils.getUserId(auth.substring(7));

        String username = body.get("username");
        String phone = body.get("phone");
        String password = body.get("password");
        String avatar = body.get("avatar");

        if (StrUtil.isBlank(username)) {
            return Result.fail("用户名不能为空");
        }
        if (StrUtil.isBlank(phone) || !PHONE_PATTERN.matcher(phone).matches()) {
            return Result.fail("手机号格式不正确");
        }
        if (StrUtil.isBlank(password) || password.length() < 6) {
            return Result.fail("密码长度不能少于6位");
        }

        AlumniUser user = alumniUserService.getById(userId);
        if (user == null) {
            throw new BusinessException(401, "用户不存在");
        }

        boolean isReregister = StrUtil.isNotBlank(user.getPhone());

        if (isReregister) {
            // 检查是否为管理员预录入的校友（手机号匹配），自动认证
            List<AlumniUser> adminRecords = alumniUserService.lambdaQuery()
                    .eq(AlumniUser::getPhone, phone)
                    .eq(AlumniUser::getIdentityAuthStatus, 1)
                    .notIn(AlumniUser::getId, List.of(userId))
                    .last("LIMIT 1")
                    .list();
            AlumniUser adminRecord = adminRecords.isEmpty() ? null : adminRecords.get(0);

            // 非管理员录入的其他用户已绑定该手机号则拒绝
            if (adminRecord == null) {
                long dupPhone = alumniUserService.lambdaQuery()
                        .eq(AlumniUser::getPhone, phone)
                        .notIn(AlumniUser::getId, List.of(userId))
                        .count();
                if (dupPhone > 0) {
                    return Result.fail("该手机号已被其他用户绑定");
                }
            }

            AlumniUser newUser = new AlumniUser();
            newUser.setOpenid(user.getOpenid());
            newUser.setUnionid(user.getUnionid());
            newUser.setUsername(username);
            newUser.setPhone(phone);
            newUser.setPassword(passwordEncoder.encode(password));
            if (StrUtil.isNotBlank(avatar)) {
                newUser.setAvatar(avatar);
            }
            if (adminRecord != null) {
                newUser.setIdentityAuthStatus(1);
                newUser.setRealName(adminRecord.getRealName());
                newUser.setCollege(adminRecord.getCollege());
                newUser.setMajor(adminRecord.getMajor());
                newUser.setGraduationYear(adminRecord.getGraduationYear());
            }
            newUser.setRegisterTime(LocalDateTime.now());
            newUser.setLastLoginTime(LocalDateTime.now());
            alumniUserService.save(newUser);

            // 旧用户不再与当前微信绑定，清除openid避免冲突
            alumniUserService.lambdaUpdate()
                    .eq(AlumniUser::getId, user.getId())
                    .set(AlumniUser::getOpenid, null)
                    .update();

            // 自动创建校友卡
            if (adminRecord != null) {
                AlumniCard card = new AlumniCard();
                card.setUserId(newUser.getId());
                card.setCardNo("AL" + String.format("%08d", newUser.getId()));
                card.setCardStatus(1);
                card.setApplyTime(LocalDateTime.now());
                card.setApproveTime(LocalDateTime.now());
                alumniCardService.save(card);
            }

            // 清理管理员预录入的记录（已合并到新用户）
            if (adminRecord != null) {
                alumniCardService.lambdaUpdate()
                        .eq(AlumniCard::getUserId, adminRecord.getId())
                        .remove();
                alumniUserService.removeById(adminRecord.getId());
            }

            String newToken = jwtUtils.generateToken(newUser.getId(), newUser.getOpenid(), null);

            Map<String, Object> result = new HashMap<>();
            result.put("userId", newUser.getId());
            result.put("token", newToken);
            result.put("phone", phone);
            result.put("message", "注册成功");
            return Result.ok(result);
        }

        // 首次注册：更新当前用户记录
        // 先检查是否为管理员预录入的校友（手机号匹配），自动认证并颁发校友卡
        List<AlumniUser> adminRecords2 = alumniUserService.lambdaQuery()
                .eq(AlumniUser::getPhone, phone)
                .eq(AlumniUser::getIdentityAuthStatus, 1)
                .ne(AlumniUser::getId, userId)
                .last("LIMIT 1")
                .list();
        AlumniUser adminRecord = adminRecords2.isEmpty() ? null : adminRecords2.get(0);

        // 非管理员录入的其他用户已绑定该手机号则拒绝
        if (adminRecord == null) {
            long dupPhone = alumniUserService.lambdaQuery()
                    .eq(AlumniUser::getPhone, phone)
                    .ne(AlumniUser::getId, userId)
                    .count();
            if (dupPhone > 0) {
                return Result.fail("该手机号已被其他用户绑定");
            }
        }

        user.setUsername(username);
        user.setPhone(phone);
        user.setPassword(passwordEncoder.encode(password));
        if (StrUtil.isNotBlank(avatar)) {
            user.setAvatar(avatar);
        }
        if (adminRecord != null) {
            user.setIdentityAuthStatus(1);
            // 从管理员录入的记录中补充校友档案信息
            if (StrUtil.isNotBlank(adminRecord.getRealName()) && StrUtil.isBlank(user.getRealName())) {
                user.setRealName(adminRecord.getRealName());
            }
            if (StrUtil.isNotBlank(adminRecord.getCollege())) {
                user.setCollege(adminRecord.getCollege());
            }
            if (StrUtil.isNotBlank(adminRecord.getMajor())) {
                user.setMajor(adminRecord.getMajor());
            }
            if (adminRecord.getGraduationYear() != null) {
                user.setGraduationYear(adminRecord.getGraduationYear());
            }
        }

        alumniUserService.updateById(user);

        // 自动创建校友卡
        if (adminRecord != null) {
            long cardCount = alumniCardService.lambdaQuery()
                    .eq(AlumniCard::getUserId, userId).count();
            if (cardCount == 0) {
                AlumniCard card = new AlumniCard();
                card.setUserId(userId);
                card.setCardNo("AL" + String.format("%08d", userId));
                card.setCardStatus(1);
                card.setApplyTime(LocalDateTime.now());
                card.setApproveTime(LocalDateTime.now());
                alumniCardService.save(card);
            }
            // 清理管理员预录入的记录（已合并到当前用户）
            alumniCardService.lambdaUpdate()
                    .eq(AlumniCard::getUserId, adminRecord.getId())
                    .remove();
            alumniUserService.removeById(adminRecord.getId());
        }

        Map<String, Object> result = new HashMap<>();
        result.put("userId", user.getId());
        result.put("phone", phone);
        result.put("message", "注册成功");
        return Result.ok(result);
    }

    @PostMapping("/user/update-avatar")
    public Result<?> updateAvatar(@RequestHeader("Authorization") String auth,
                                  @RequestBody Map<String, String> body) {
        Long userId = jwtUtils.getUserId(auth.substring(7));
        String avatar = body.get("avatar");
        if (StrUtil.isBlank(avatar)) {
            return Result.fail("头像不能为空");
        }
        alumniUserService.lambdaUpdate()
                .eq(AlumniUser::getId, userId)
                .set(AlumniUser::getAvatar, avatar)
                .update();
        return Result.ok("头像更新成功");
    }

    @GetMapping("/user/archive")
    public Result<?> getArchive(@RequestHeader("Authorization") String auth) {
        if (StrUtil.isBlank(auth) || !auth.startsWith("Bearer ")) {
            throw new BusinessException(401, "未登录");
        }
        Long userId = jwtUtils.getUserId(auth.substring(7));
        AlumniUser user = alumniUserService.getById(userId);
        Map<String, Object> archive = new HashMap<>();
        archive.put("realName", user.getRealName());
        archive.put("studentNo", user.getStudentNo());
        archive.put("gender", user.getGender());
        archive.put("education", user.getEducation());
        // 学籍详细信息通过 studentNo 查询，此处返回基本信息
        return Result.ok(archive);
    }

    @GetMapping("/user/messages")
    public Result<PageResult<UserMessage>> getMessages(@RequestHeader("Authorization") String auth,
                                                        @RequestParam(defaultValue = "1") int page,
                                                        @RequestParam(defaultValue = "20") int size,
                                                        @RequestParam(required = false) Integer isRead) {
        Long userId = jwtUtils.getUserId(auth.substring(7));
        LambdaQueryWrapper<UserMessage> qw = new LambdaQueryWrapper<>();
        qw.eq(UserMessage::getUserId, userId);
        if (isRead != null) qw.eq(UserMessage::getIsRead, isRead);
        qw.orderByDesc(UserMessage::getCreateTime);
        Page<UserMessage> p = userMessageService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @PutMapping("/user/messages/{id}/read")
    public Result<?> markRead(@RequestHeader("Authorization") String auth, @PathVariable Long id) {
        Long userId = jwtUtils.getUserId(auth.substring(7));
        userMessageService.lambdaUpdate()
                .eq(UserMessage::getId, id)
                .eq(UserMessage::getUserId, userId)
                .set(UserMessage::getIsRead, 1)
                .update();
        return Result.ok();
    }

    @PutMapping("/user/messages/read-all")
    public Result<?> markAllRead(@RequestHeader("Authorization") String auth) {
        Long userId = jwtUtils.getUserId(auth.substring(7));
        userMessageService.lambdaUpdate()
                .eq(UserMessage::getUserId, userId)
                .eq(UserMessage::getIsRead, 0)
                .set(UserMessage::getIsRead, 1)
                .update();
        return Result.ok();
    }

    @GetMapping("/user/messages/unread")
    public Result<Map<String, Object>> getUnreadCount(@RequestHeader("Authorization") String auth) {
        Long userId = jwtUtils.getUserId(auth.substring(7));
        long count = userMessageService.lambdaQuery()
                .eq(UserMessage::getUserId, userId)
                .eq(UserMessage::getIsRead, 0).count();
        return Result.ok(Map.of("count", count));
    }

    @PostMapping("/user/messages/send")
    public Result<?> sendMessage(@RequestHeader("Authorization") String auth,
                                 @RequestBody Map<String, Object> body) {
        Long fromUserId = jwtUtils.getUserId(auth.substring(7));
        Long toUserId = Long.valueOf(body.get("toUserId").toString());
        String content = (String) body.get("content");
        if (StrUtil.isBlank(content)) return Result.fail("消息内容不能为空");
        if (fromUserId.equals(toUserId)) return Result.fail("不能给自己发消息");

        // 发送方消息（已发送记录）
        AlumniUser toUser = alumniUserService.getById(toUserId);
        UserMessage fromMsg = new UserMessage();
        fromMsg.setUserId(fromUserId);
        fromMsg.setTitle("你给 " + (toUser != null ? toUser.getRealName() : "校友") + " 发了一条消息");
        fromMsg.setContent(content);
        fromMsg.setMsgType("sent");
        fromMsg.setRelatedId(toUserId);
        fromMsg.setIsRead(1);
        userMessageService.save(fromMsg);

        // 接收方消息
        AlumniUser fromUser = alumniUserService.getById(fromUserId);
        UserMessage toMsg = new UserMessage();
        toMsg.setUserId(toUserId);
        toMsg.setTitle((fromUser != null ? fromUser.getRealName() : "校友") + " 给你发了一条消息");
        toMsg.setContent(content);
        toMsg.setMsgType("received");
        toMsg.setRelatedId(fromUserId);
        toMsg.setIsRead(0);
        userMessageService.save(toMsg);

        return Result.ok("发送成功");
    }

    @PostMapping("/upload/avatar")
    public Result<Map<String, Object>> uploadAvatar(@RequestHeader("Authorization") String auth,
                                                     @RequestParam("file") MultipartFile file) {
        Long userId = jwtUtils.getUserId(auth.substring(7));
        try {
            String uploadDir = System.getProperty("user.dir") + "/uploads/avatar/";
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            String ext = ".jpg";
            String originalName = file.getOriginalFilename();
            if (originalName != null && originalName.contains(".")) {
                ext = originalName.substring(originalName.lastIndexOf("."));
            }
            String fileName = "avatar_" + userId + "_" + System.currentTimeMillis() + ext;
            Path filePath = uploadPath.resolve(fileName);
            file.transferTo(filePath.toFile());

            String avatarUrl = "/uploads/avatar/" + fileName;
            alumniUserService.lambdaUpdate()
                    .eq(AlumniUser::getId, userId)
                    .set(AlumniUser::getAvatar, avatarUrl)
                    .update();

            return Result.ok(Map.of("avatar", avatarUrl));
        } catch (IOException e) {
            log.error("头像上传失败", e);
            return Result.fail("头像上传失败");
        }
    }
}
