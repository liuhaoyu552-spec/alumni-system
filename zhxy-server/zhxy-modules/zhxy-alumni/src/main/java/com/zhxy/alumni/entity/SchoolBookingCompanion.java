package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("school_booking_companion")
public class SchoolBookingCompanion {
    @TableId(type = IdType.AUTO)
    private Integer id;
    private Integer bookingId;
    private String name;
    private String idCard;
    private String relation;
}
