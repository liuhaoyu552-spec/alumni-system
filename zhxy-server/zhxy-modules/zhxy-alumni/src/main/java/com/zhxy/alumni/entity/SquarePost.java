package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("square_post")
public class SquarePost extends BaseEntity {
    private Long userId;
    private String content;
    private String images;
    private String location;
    private BigDecimal longitude;
    private BigDecimal latitude;
    private String postCategory;
    private Integer likeCount;
    private Integer commentCount;
    private Integer status;
}
