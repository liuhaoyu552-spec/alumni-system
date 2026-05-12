package com.zhxy.alumni.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.ClassNotice;
import com.zhxy.alumni.mapper.ClassNoticeMapper;
import com.zhxy.alumni.service.ClassNoticeService;
import org.springframework.stereotype.Service;

@Service
public class ClassNoticeServiceImpl extends ServiceImpl<ClassNoticeMapper, ClassNotice> implements ClassNoticeService {
}
