package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("visit_booking")
public class VisitBooking {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private String visitType;
    private LocalDate visitDate;
    private Integer visitorCount;
    private String companions;
    private String visitPurpose;
    private String formData;
    private Integer status;
    private Long auditUserId;
    private String auditRemark;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
