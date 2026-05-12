package com.zhxy.alumni.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.UserMessage;
import com.zhxy.alumni.mapper.UserMessageMapper;
import com.zhxy.alumni.service.UserMessageService;
import org.springframework.stereotype.Service;

@Service
public class UserMessageServiceImpl extends ServiceImpl<UserMessageMapper, UserMessage> implements UserMessageService {
}
