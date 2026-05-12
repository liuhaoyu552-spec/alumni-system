package com.zhxy.message.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("msg_sms_template")
public class SmsTemplate extends BaseEntity {
    private String templateName;
    private String templateCode;
    private String templateContent;
    private Integer status;
}
