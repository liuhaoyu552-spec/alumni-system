package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("alumni_card")
public class AlumniCard extends BaseEntity {
    private Long userId;
    private String cardNo;
    private Integer cardStatus;
    private String cardDesign;
    private String photo;
    private LocalDateTime applyTime;
    private LocalDateTime approveTime;
}
