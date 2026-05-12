package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("alumni_user")
public class AlumniUser extends BaseEntity {
    private String openid;
    private String unionid;
    private String username;
    private String nickname;
    private String password;
    private String realName;
    private String gender;
    private String idCard;
    private String studentNo;
    private String teacherNo;
    private String avatar;
    private String phone;
    private String email;
    private String wechat;
    private String qq;
    private LocalDate birthday;
    private String nation;
    private String nativePlace;
    private String politicalStatus;
    private String currentCity;
    private String currentDistrict;
    private String currentAddress;
    private String company;
    private String position;
    private String industry;
    private String education;
    private String educationLevel;
    private String almaMater;
    private String introduction;
    private String alumniType;
    private Integer enrollmentYear;
    private Integer graduationYear;
    private String major;
    private String college;
    private String counselor;
    private Integer realAuthStatus;
    private Integer identityAuthStatus;
    private Integer infoCompleteness;
    private Integer isFamous;
    private Integer status;
    private LocalDateTime registerTime;
    private LocalDateTime lastLoginTime;
}
