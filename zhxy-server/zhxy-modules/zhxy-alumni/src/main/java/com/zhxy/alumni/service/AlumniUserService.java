package com.zhxy.alumni.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.zhxy.alumni.entity.AlumniUser;

import java.util.List;

public interface AlumniUserService extends IService<AlumniUser> {
    void addTagToUser(Long userId, Long tagId);
    void removeTagFromUser(Long userId, Long tagId);
    List<Long> getUserTags(Long userId);
}
