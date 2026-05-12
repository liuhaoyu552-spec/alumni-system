package com.zhxy.donate.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("donate_seat")
public class DonateSeat {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long projectId;
    private String seatNo;
    private String seatRow;
    private String seatCol;
    private Integer status;
    @TableField("select_user_id")
    private Long selectUserId;
    private Long donateRecordId;
    private LocalDateTime createTime;
}
