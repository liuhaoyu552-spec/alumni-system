package com.zhxy.donate.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("donate_message")
public class DonateMessage {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long projectId;
    private Long recordId;
    private Long userId;
    private String message;
    private Integer status;
    private LocalDateTime createTime;
}
