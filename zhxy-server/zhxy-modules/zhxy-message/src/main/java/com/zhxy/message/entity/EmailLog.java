package com.zhxy.message.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("msg_email_log")
public class EmailLog extends BaseEntity {
    private Long templateId;
    private String toEmail;
    private String subject;
    private String content;
    private Integer sendStatus;
    private LocalDateTime sendTime;
}
