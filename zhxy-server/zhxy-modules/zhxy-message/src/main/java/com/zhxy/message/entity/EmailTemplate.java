package com.zhxy.message.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("msg_email_template")
public class EmailTemplate extends BaseEntity {
    private String templateName;
    private String subject;
    private String templateContent;
    private Integer status;
}
