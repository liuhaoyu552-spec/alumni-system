package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("alumni_home")
public class AlumniHome {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String name;
    private String coverImg;
    private String description;
    private String address;
    private BigDecimal longitude;
    private BigDecimal latitude;
    private String services;
    private Integer status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
