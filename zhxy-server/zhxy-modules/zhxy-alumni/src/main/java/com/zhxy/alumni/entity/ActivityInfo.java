package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("activity_info")
public class ActivityInfo extends BaseEntity {
    private String title;
    private String activityType;
    private String coverImg;
    private String description;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private LocalDateTime signupStartTime;
    private LocalDateTime signupEndTime;
    private String address;
    private BigDecimal longitude;
    private BigDecimal latitude;
    private Integer maxParticipants;
    private Integer currentParticipants;
    private Integer signupNeedAudit;
    private String signupFields;
    private Integer points;
    private Long orgId;
    private String qrCode;
    private Integer status;
    private Long createBy;
}
