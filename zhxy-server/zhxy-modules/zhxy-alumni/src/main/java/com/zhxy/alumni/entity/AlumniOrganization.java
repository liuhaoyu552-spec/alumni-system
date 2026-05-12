package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("alumni_organization")
public class AlumniOrganization extends BaseEntity {
    private String orgName;
    private String orgType;
    private Long parentId;
    private String logo;
    private String coverImg;
    private String description;
    private String region;
    private BigDecimal longitude;
    private BigDecimal latitude;
    private Integer memberCount;
    private String qrCode;
    private String contactName;
    private String contactPhone;
    private Integer status;
    private Integer sort;
}
