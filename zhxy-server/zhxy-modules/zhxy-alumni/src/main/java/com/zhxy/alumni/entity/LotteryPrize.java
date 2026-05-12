package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("lottery_prize")
public class LotteryPrize {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long activityId;
    private String prizeName;
    private String prizeImage;
    private String prizeType;
    private String prizeValue;
    private BigDecimal probability;
    private Integer totalCount;
    private Integer remainCount;
    private Integer sort;
    private LocalDateTime createTime;
}
