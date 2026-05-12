package com.zhxy.system.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.zhxy.system.entity.SysUser;

public interface SysUserService extends IService<SysUser> {
    SysUser getByUsername(String username);
    boolean validatePassword(SysUser user, String rawPassword);
    void updateLastLogin(Long userId);
}
