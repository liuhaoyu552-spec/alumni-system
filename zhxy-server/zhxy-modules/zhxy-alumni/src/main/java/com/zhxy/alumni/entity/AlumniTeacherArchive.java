package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("alumni_teacher_archive")
public class AlumniTeacherArchive extends BaseEntity {
    private String teacherNo;
    private String realName;
    private String gender;
    private String idCard;
    private String department;
    private String positionTitle;
    private String phone;
    private LocalDate entryDate;
    private LocalDate leaveDate;
    private String status;
    private Long userId;
    private String importBatch;
}
