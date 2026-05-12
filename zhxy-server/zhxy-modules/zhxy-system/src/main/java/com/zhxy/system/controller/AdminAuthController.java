package com.zhxy.system.controller;

import com.zhxy.common.core.Result;
import com.zhxy.common.security.JwtUtils;
import com.zhxy.system.dto.AdminLoginRequest;
import com.zhxy.common.web.RateLimit;
import com.zhxy.system.entity.SysUser;
import com.zhxy.system.service.SysUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/auth")
@RequiredArgsConstructor
public class AdminAuthController {

    private final SysUserService sysUserService;
    private final JwtUtils jwtUtils;

    @PostMapping("/login")
    @RateLimit(maxRequests = 5, seconds = 60)
    public Result<Map<String, Object>> login(@Valid @RequestBody AdminLoginRequest request) {
        SysUser user = sysUserService.getByUsername(request.getUsername());
        if (user == null) {
            return Result.fail(400, "用户名或密码错误");
        }
        if (user.getStatus() != null && user.getStatus() == 0) {
            return Result.fail(400, "账号已被禁用，请联系管理员");
        }
        if (!sysUserService.validatePassword(user, request.getPassword())) {
            return Result.fail(400, "用户名或密码错误");
        }
        sysUserService.updateLastLogin(user.getId());

        String token = jwtUtils.generateToken(user.getId(), null, Map.of("role", "admin", "username", user.getUsername()));
        Map<String, Object> result = new HashMap<>();
        result.put("token", token);
        result.put("userId", user.getId());
        result.put("username", user.getUsername());
        result.put("nickname", user.getNickname());
        result.put("avatar", user.getAvatar());
        return Result.ok(result);
    }

    @GetMapping("/userinfo")
    public Result<Map<String, Object>> userinfo(@RequestHeader("Authorization") String auth) {
        String token = auth.startsWith("Bearer ") ? auth.substring(7) : auth;
        Long userId = jwtUtils.getUserId(token);
        SysUser user = sysUserService.getById(userId);
        if (user == null || user.getStatus() == 0) {
            return Result.fail(401, "用户不存在或已禁用");
        }
        Map<String, Object> result = new HashMap<>();
        result.put("userId", user.getId());
        result.put("username", user.getUsername());
        result.put("nickname", user.getNickname());
        result.put("avatar", user.getAvatar());
        result.put("roles", java.util.List.of("admin"));
        return Result.ok(result);
    }
}
