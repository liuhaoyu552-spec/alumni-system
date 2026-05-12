package com.zhxy.alumni.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.ActivityInfo;
import com.zhxy.alumni.mapper.ActivityInfoMapper;
import com.zhxy.alumni.service.ActivityInfoService;
import org.springframework.stereotype.Service;

@Service
public class ActivityInfoServiceImpl extends ServiceImpl<ActivityInfoMapper, ActivityInfo> implements ActivityInfoService {
}
