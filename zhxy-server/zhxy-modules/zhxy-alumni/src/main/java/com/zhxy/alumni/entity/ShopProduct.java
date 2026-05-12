package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("shop_product")
public class ShopProduct {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String productName;
    private Long categoryId;
    private String coverImg;
    private String images;
    private BigDecimal price;
    private Integer pointsPrice;
    private Integer stock;
    private Integer sales;
    private String description;
    private Integer status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
