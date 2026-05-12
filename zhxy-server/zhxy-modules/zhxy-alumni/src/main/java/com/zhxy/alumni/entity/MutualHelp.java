package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("mutual_help")
public class MutualHelp extends BaseEntity {
    private Long userId;
    private String title;
    private String content;
    private String helpType;
    private String contactPhone;
    private Integer status;
    private Integer viewCount;
}
