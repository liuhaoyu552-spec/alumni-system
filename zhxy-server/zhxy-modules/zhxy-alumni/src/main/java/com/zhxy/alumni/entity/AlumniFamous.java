package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("alumni_famous")
public class AlumniFamous extends BaseEntity {
    private Long userId;
    private String realName;
    private String avatar;
    private String title;
    private String category;
    private String description;
    private String achievements;
    private Integer sort;
    private Integer isShow;
}
