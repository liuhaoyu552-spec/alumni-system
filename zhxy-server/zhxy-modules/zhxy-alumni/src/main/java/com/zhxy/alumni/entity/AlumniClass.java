package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("alumni_class")
public class AlumniClass extends BaseEntity {
    private String className;
    private Integer enrollmentYear;
    private String college;
    private String major;
    private String graduationPhoto;
    private String classDescription;
    private Integer cohesionScore;
    private Integer memberCount;
    private Long adminUserId;
    private Integer status;
}
