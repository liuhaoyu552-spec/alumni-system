package com.zhxy.alumni.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.AlumniOrganization;
import com.zhxy.alumni.mapper.AlumniOrganizationMapper;
import com.zhxy.alumni.service.AlumniOrganizationService;
import org.springframework.stereotype.Service;

@Service
public class AlumniOrganizationServiceImpl extends ServiceImpl<AlumniOrganizationMapper, AlumniOrganization> implements AlumniOrganizationService {
}
