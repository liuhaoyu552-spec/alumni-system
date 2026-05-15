package com.zhxy.system.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zhxy.common.core.PageResult;
import com.zhxy.common.core.Result;
import com.zhxy.system.entity.SysConfig;
import com.zhxy.system.entity.SysRole;
import com.zhxy.system.entity.SysUser;
import com.zhxy.system.service.SysConfigService;
import com.zhxy.system.service.SysRoleService;
import com.zhxy.system.service.SysUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/system")
@RequiredArgsConstructor
public class AdminSystemController {

    private final SysRoleService sysRoleService;
    private final SysUserService sysUserService;
    private final SysConfigService sysConfigService;
    private final PasswordEncoder passwordEncoder;

    // ========== 角色管理 ==========

    @GetMapping("/roles")
    public Result<List<SysRole>> listRoles() {
        return Result.ok(sysRoleService.lambdaQuery().orderByAsc(SysRole::getRoleSort).list());
    }

    @PostMapping("/roles")
    public Result<?> createRole(@RequestBody SysRole role) {
        sysRoleService.save(role);
        return Result.ok(role);
    }

    @PutMapping("/roles/{id}")
    public Result<?> updateRole(@PathVariable Long id, @RequestBody SysRole role) {
        role.setId(id);
        sysRoleService.updateById(role);
        return Result.ok("更新成功");
    }

    @DeleteMapping("/roles/{id}")
    public Result<?> deleteRole(@PathVariable Long id) {
        sysRoleService.removeById(id);
        return Result.ok("删除成功");
    }

    // ========== 用户管理 ==========

    @GetMapping("/users")
    public Result<PageResult<SysUser>> listUsers(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "20") int size) {
        LambdaQueryWrapper<SysUser> qw = new LambdaQueryWrapper<>();
        qw.orderByDesc(SysUser::getCreateTime);
        Page<SysUser> p = sysUserService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @PutMapping("/users/{id}")
    public Result<?> updateUser(@PathVariable Long id, @RequestBody SysUser user) {
        user.setId(id);
        sysUserService.updateById(user);
        return Result.ok("更新成功");
    }

    @PutMapping("/users/{id}/password")
    public Result<?> resetPassword(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String newPassword = body.getOrDefault("password", "");
        if (newPassword.length() < 8) {
            return Result.fail("密码长度不能少于8位");
        }
        sysUserService.lambdaUpdate().eq(SysUser::getId, id)
                .set(SysUser::getPassword, passwordEncoder.encode(newPassword)).update();
        return Result.ok("密码已重置");
    }

    @PutMapping("/users/{id}/status")
    public Result<?> toggleUserStatus(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        Integer status = body.getOrDefault("status", 1);
        sysUserService.lambdaUpdate().eq(SysUser::getId, id).set(SysUser::getStatus, status).update();
        return Result.ok(status == 1 ? "已启用" : "已禁用");
    }

    // ========== 系统配置 ==========

    @GetMapping("/config/{type}")
    public Result<List<SysConfig>> getConfigByType(@PathVariable String type) {
        List<SysConfig> list = sysConfigService.lambdaQuery()
                .eq(SysConfig::getConfigType, type).list();
        return Result.ok(list);
    }

    @GetMapping("/config")
    public Result<List<SysConfig>> getAllConfig() {
        return Result.ok(sysConfigService.list());
    }

    @PostMapping("/config/batch")
    public Result<?> saveConfigBatch(@RequestBody Map<String, List<SysConfig>> body) {
        List<SysConfig> configs = body.get("configs");
        if (configs != null && !configs.isEmpty()) {
            for (SysConfig config : configs) {
                // upsert: delete existing then save
                sysConfigService.lambdaUpdate()
                        .eq(SysConfig::getConfigKey, config.getConfigKey())
                        .eq(SysConfig::getConfigType, config.getConfigType())
                        .remove();
                sysConfigService.save(config);
            }
        }
        return Result.ok("保存成功");
    }

    // ========== 积分规则配置 ==========

    @GetMapping("/points-rules")
    public Result<List<SysConfig>> getPointsRules() {
        return Result.ok(sysConfigService.lambdaQuery()
                .eq(SysConfig::getConfigType, "points_rule").list());
    }

    @PostMapping("/points-rules")
    public Result<?> savePointsRules(@RequestBody List<SysConfig> rules) {
        sysConfigService.lambdaUpdate().eq(SysConfig::getConfigType, "points_rule").remove();
        for (SysConfig rule : rules) {
            rule.setConfigType("points_rule");
            sysConfigService.save(rule);
        }
        return Result.ok("保存成功");
    }
}
