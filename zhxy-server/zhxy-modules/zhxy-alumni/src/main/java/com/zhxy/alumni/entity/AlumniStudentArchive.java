package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("alumni_student_archive")
public class AlumniStudentArchive extends BaseEntity {
    private String studentNo;
    private String realName;
    private String gender;
    private String idCard;
    private Integer enrollmentYear;
    private Integer graduationYear;
    private String college;
    private String major;
    private String className;
    private String educationLevel;
    private String counselor;
    private String phone;
    private String photoUrl;
    private String status;
    private Long userId;
    private String importBatch;
}
