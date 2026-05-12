package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("school_booking")
public class SchoolBooking {
    @TableId(type = IdType.AUTO)
    private Integer id;
    private Long userId;
    private String bookingDate;
    private String name;
    private String phone;
    private String idCard;
    private String inTime;
    private String outTime;
    private String college;
    private String graduationYear;
    private String inType;
    private String remark;
    private Integer status;
    private LocalDateTime createTime;
}
