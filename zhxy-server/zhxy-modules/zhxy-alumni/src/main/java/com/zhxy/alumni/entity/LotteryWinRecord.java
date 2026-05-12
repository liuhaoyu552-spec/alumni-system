package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("lottery_win_record")
public class LotteryWinRecord {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long activityId;
    private Long prizeId;
    private Long userId;
    private String verifyCode;
    private Integer prizeStatus;
    private LocalDateTime verifyTime;
    private LocalDateTime createTime;
}
