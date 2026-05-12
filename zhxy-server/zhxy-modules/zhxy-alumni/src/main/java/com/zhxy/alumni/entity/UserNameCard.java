package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("user_name_card")
public class UserNameCard extends BaseEntity {
    private Long userId;
    private Long contactUserId;
    private String contactName;
    private String contactAvatar;
    private String contactCompany;
    private String contactPosition;
    private String contactPhone;
    private String contactCollege;
    private String contactEnrollmentYear;
}
