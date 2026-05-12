package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("feedback")
public class Feedback {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long userId;
    private Long categoryId;
    private String content;
    private String images;
    private String replyContent;
    private Long replyUserId;
    private LocalDateTime replyTime;
    private Integer status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
