package com.zhxy.message.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.message.entity.EmailTemplate;
import com.zhxy.message.mapper.EmailTemplateMapper;
import com.zhxy.message.service.EmailTemplateService;
import org.springframework.stereotype.Service;

@Service
public class EmailTemplateServiceImpl extends ServiceImpl<EmailTemplateMapper, EmailTemplate> implements EmailTemplateService {
}
