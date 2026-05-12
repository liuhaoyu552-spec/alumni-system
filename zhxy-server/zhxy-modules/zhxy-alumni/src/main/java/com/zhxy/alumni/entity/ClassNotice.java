package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("class_notice")
public class ClassNotice extends BaseEntity {
    private Long classId;
    private String title;
    private String content;
    private Long createBy;
}
