package com.zhxy.message.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.message.entity.SmsTemplate;
import com.zhxy.message.mapper.SmsTemplateMapper;
import com.zhxy.message.service.SmsTemplateService;
import org.springframework.stereotype.Service;

@Service
public class SmsTemplateServiceImpl extends ServiceImpl<SmsTemplateMapper, SmsTemplate> implements SmsTemplateService {
}
