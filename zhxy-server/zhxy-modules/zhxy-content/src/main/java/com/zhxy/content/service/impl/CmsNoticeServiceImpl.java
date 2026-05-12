package com.zhxy.content.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.content.entity.CmsNotice;
import com.zhxy.content.mapper.CmsNoticeMapper;
import com.zhxy.content.service.CmsNoticeService;
import org.springframework.stereotype.Service;

@Service
public class CmsNoticeServiceImpl extends ServiceImpl<CmsNoticeMapper, CmsNotice> implements CmsNoticeService {
}
