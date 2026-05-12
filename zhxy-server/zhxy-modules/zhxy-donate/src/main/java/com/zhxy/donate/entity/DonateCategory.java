package com.zhxy.donate.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("donate_category")
public class DonateCategory extends BaseEntity {
    private String categoryName;
    private Long parentId;
    private Integer sort;
}
