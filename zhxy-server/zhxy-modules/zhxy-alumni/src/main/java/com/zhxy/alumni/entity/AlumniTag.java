package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("alumni_tag")
public class AlumniTag extends BaseEntity {
    private String tagName;
    private String tagColor;
    private Integer tagType;
    private String conditions;
    private Integer sort;
}
