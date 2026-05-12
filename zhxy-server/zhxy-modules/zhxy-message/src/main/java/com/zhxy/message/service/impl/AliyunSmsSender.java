package com.zhxy.message.service.impl;

import com.aliyun.dysmsapi20170525.Client;
import com.aliyun.dysmsapi20170525.models.SendSmsRequest;
import com.aliyun.teaopenapi.models.Config;
import com.zhxy.message.service.SmsSender;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@ConditionalOnProperty(prefix = "aliyun.sms", name = {"access-key-id", "access-key-secret"})
public class AliyunSmsSender implements SmsSender {

    private final Client client;

    public AliyunSmsSender(@org.springframework.beans.factory.annotation.Value("${aliyun.sms.access-key-id}") String accessKeyId,
                           @org.springframework.beans.factory.annotation.Value("${aliyun.sms.access-key-secret}") String accessKeySecret,
                           @org.springframework.beans.factory.annotation.Value("${aliyun.sms.endpoint:dysmsapi.aliyuncs.com}") String endpoint) throws Exception {
        Config config = new Config().setAccessKeyId(accessKeyId).setAccessKeySecret(accessKeySecret);
        config.endpoint = endpoint;
        this.client = new Client(config);
    }

    @Override
    public boolean send(String phone, String signName, String templateCode, String templateParam) {
        try {
            SendSmsRequest request = new SendSmsRequest()
                .setPhoneNumbers(phone)
                .setSignName(signName)
                .setTemplateCode(templateCode)
                .setTemplateParam(templateParam);
            client.sendSms(request);
            log.info("短信发送成功: {} -> {}", templateCode, phone);
            return true;
        } catch (Exception e) {
            log.error("短信发送失败: {} -> {}", phone, e.getMessage());
            return false;
        }
    }
}
