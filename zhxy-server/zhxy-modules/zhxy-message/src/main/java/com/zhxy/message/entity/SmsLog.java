package com.zhxy.message.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("msg_sms_log")
public class SmsLog extends BaseEntity {
    private Long templateId;
    private String phone;
    private String content;
    private Integer sendStatus;
    private String sendResult;
    private LocalDateTime sendTime;
}
