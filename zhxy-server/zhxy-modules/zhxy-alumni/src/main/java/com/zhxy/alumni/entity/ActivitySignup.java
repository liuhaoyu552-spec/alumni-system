package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("activity_signup")
public class ActivitySignup {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long activityId;
    private Long userId;
    private String signupData;
    private Integer checkInStatus;
    private LocalDateTime checkInTime;
    private String checkInPoint;
    private String qrCode;
    private Integer signupStatus;
    private LocalDateTime signupTime;
    private LocalDateTime createTime;
}
