package com.zhxy.message.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.message.entity.EmailLog;
import com.zhxy.message.mapper.EmailLogMapper;
import com.zhxy.message.service.EmailLogService;
import org.springframework.stereotype.Service;

@Service
public class EmailLogServiceImpl extends ServiceImpl<EmailLogMapper, EmailLog> implements EmailLogService {
}
