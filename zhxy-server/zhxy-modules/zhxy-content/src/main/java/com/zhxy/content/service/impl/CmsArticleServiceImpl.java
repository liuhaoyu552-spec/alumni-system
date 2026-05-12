package com.zhxy.content.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.content.entity.CmsArticle;
import com.zhxy.content.mapper.CmsArticleMapper;
import com.zhxy.content.service.CmsArticleService;
import org.springframework.stereotype.Service;

@Service
public class CmsArticleServiceImpl extends ServiceImpl<CmsArticleMapper, CmsArticle> implements CmsArticleService {
}
