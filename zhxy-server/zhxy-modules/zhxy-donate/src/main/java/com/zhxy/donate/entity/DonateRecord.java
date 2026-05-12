package com.zhxy.donate.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("donate_record")
public class DonateRecord extends BaseEntity {
    private Long projectId;
    private Long userId;
    private String donateNo;
    private BigDecimal amount;
    private String realName;
    private String phone;
    private String email;
    private Integer isAnonymous;
    private String formData;
    private Integer needInvoice;
    private String invoiceInfo;
    private Long togetherId;
    private String payMethod;
    private String payNo;
    private Integer payStatus;
    private LocalDateTime payTime;
    private String message;
    private Long certificateId;
}
