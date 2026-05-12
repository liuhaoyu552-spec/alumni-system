package com.zhxy.donate.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.donate.entity.DonateCategory;
import com.zhxy.donate.mapper.DonateCategoryMapper;
import com.zhxy.donate.service.DonateCategoryService;
import org.springframework.stereotype.Service;

@Service
public class DonateCategoryServiceImpl extends ServiceImpl<DonateCategoryMapper, DonateCategory> implements DonateCategoryService {}
