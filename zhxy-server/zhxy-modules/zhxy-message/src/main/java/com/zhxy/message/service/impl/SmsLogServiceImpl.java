package com.zhxy.message.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.message.entity.SmsLog;
import com.zhxy.message.mapper.SmsLogMapper;
import com.zhxy.message.service.SmsLogService;
import org.springframework.stereotype.Service;

@Service
public class SmsLogServiceImpl extends ServiceImpl<SmsLogMapper, SmsLog> implements SmsLogService {
}
