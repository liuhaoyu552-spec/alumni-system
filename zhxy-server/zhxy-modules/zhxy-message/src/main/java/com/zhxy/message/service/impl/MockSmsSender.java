package com.zhxy.message.service.impl;

import com.zhxy.message.service.SmsSender;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@ConditionalOnMissingBean(SmsSender.class)
public class MockSmsSender implements SmsSender {

    @Override
    public boolean send(String phone, String signName, String templateCode, String templateParam) {
        log.info("模拟短信发送: phone={}, templateCode={}, param={}", phone, templateCode, templateParam);
        return true;
    }
}
