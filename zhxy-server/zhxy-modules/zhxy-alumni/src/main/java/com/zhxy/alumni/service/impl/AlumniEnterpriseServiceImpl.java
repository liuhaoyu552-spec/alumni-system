package com.zhxy.alumni.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.AlumniEnterprise;
import com.zhxy.alumni.mapper.AlumniEnterpriseMapper;
import com.zhxy.alumni.service.AlumniEnterpriseService;
import org.springframework.stereotype.Service;

@Service
public class AlumniEnterpriseServiceImpl extends ServiceImpl<AlumniEnterpriseMapper, AlumniEnterprise> implements AlumniEnterpriseService {
}
