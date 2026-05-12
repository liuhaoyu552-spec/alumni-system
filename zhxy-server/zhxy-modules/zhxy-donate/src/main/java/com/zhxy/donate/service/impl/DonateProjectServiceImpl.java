package com.zhxy.donate.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.donate.entity.DonateProject;
import com.zhxy.donate.mapper.DonateProjectMapper;
import com.zhxy.donate.service.DonateProjectService;
import org.springframework.stereotype.Service;

@Service
public class DonateProjectServiceImpl extends ServiceImpl<DonateProjectMapper, DonateProject> implements DonateProjectService {
}
