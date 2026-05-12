package com.zhxy.donate.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("donate_together")
public class DonateTogether {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long projectId;
    @TableField("initiator_user_id")
    private Long initiatorUserId;
    private String teamName;
    private String teamDescription;
    private BigDecimal targetAmount;
    private BigDecimal raisedAmount;
    private BigDecimal perLimit;
    private Integer donateCount;
    private String posterUrl;
    private Integer status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
