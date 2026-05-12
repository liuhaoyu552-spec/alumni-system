package com.zhxy.alumni.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.AlumniClass;
import com.zhxy.alumni.mapper.AlumniClassMapper;
import com.zhxy.alumni.service.AlumniClassService;
import org.springframework.stereotype.Service;

@Service
public class AlumniClassServiceImpl extends ServiceImpl<AlumniClassMapper, AlumniClass> implements AlumniClassService {
}
