package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("alumni_history_department")
public class AlumniHistoryDepartment extends BaseEntity {
    private String departmentName;
    private Long parentId;
    private Integer startYear;
    private Integer endYear;
    private String majors;
}
