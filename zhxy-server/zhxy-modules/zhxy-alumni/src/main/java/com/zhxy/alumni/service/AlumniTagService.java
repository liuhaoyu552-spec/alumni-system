package com.zhxy.alumni.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.zhxy.alumni.entity.AlumniTag;

public interface AlumniTagService extends IService<AlumniTag> {
    void applySmartTag(AlumniTag tag);
}
