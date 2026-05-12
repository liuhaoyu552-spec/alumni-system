package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("alumni_enterprise")
public class AlumniEnterprise extends BaseEntity {
    private Long userId;
    private String enterpriseName;
    private String logo;
    private String industry;
    private String scale;
    private String address;
    private String description;
    private String contactName;
    private String contactPhone;
    private String website;
    private Integer status;
}
