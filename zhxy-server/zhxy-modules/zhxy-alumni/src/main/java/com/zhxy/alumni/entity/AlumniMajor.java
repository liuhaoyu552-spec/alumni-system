package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("alumni_major")
public class AlumniMajor extends BaseEntity {
    private String majorName;
    private String majorCode;
    private Long departmentId;
    private String educationLevel;
}
