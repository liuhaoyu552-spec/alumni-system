package com.zhxy.content.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("cms_news")
public class CmsNews extends BaseEntity {
    private String title;
    private String coverImg;
    private String summary;
    private String content;
    private String sourceUrl;
    private Integer newsType;
    private Integer viewCount;
    private Integer isTop;
    private Integer status;
    private LocalDateTime publishTime;
    private Long createBy;
}
