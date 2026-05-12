package com.zhxy.donate.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("donate_project")
public class DonateProject extends BaseEntity {
    private String projectName;
    private Long categoryId;
    private String posterUrl;
    private BigDecimal targetAmount;
    private BigDecimal raisedAmount;
    private Integer donateCount;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer canInvoice;
    private Integer canTogether;
    private Integer canAnonymous;
    private BigDecimal minAmount;
    private String description;
    private String detail;
    private String story;
    private String faq;
    private String donateOptions;
    private String formFields;
    private Integer status;
    private Integer sort;
}
