package com.zhxy.content.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.content.entity.CmsCategory;
import com.zhxy.content.mapper.CmsCategoryMapper;
import com.zhxy.content.service.CmsCategoryService;
import org.springframework.stereotype.Service;

@Service
public class CmsCategoryServiceImpl extends ServiceImpl<CmsCategoryMapper, CmsCategory> implements CmsCategoryService {
}
