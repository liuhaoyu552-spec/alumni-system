package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("coupon_info")
public class CouponInfo {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String couponName;
    private String couponType;
    private BigDecimal faceValue;
    private BigDecimal threshold;
    private Integer totalCount;
    private Integer receivedCount;
    private Integer perLimit;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer status;
    private LocalDateTime createTime;
}
