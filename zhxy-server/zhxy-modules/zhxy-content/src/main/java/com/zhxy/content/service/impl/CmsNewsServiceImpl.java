package com.zhxy.content.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.content.entity.CmsNews;
import com.zhxy.content.mapper.CmsNewsMapper;
import com.zhxy.content.service.CmsNewsService;
import org.springframework.stereotype.Service;

@Service
public class CmsNewsServiceImpl extends ServiceImpl<CmsNewsMapper, CmsNews> implements CmsNewsService {
}
