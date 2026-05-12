package com.zhxy.message.service;

public interface SmsSender {
    boolean send(String phone, String signName, String templateCode, String templateParam);
}
