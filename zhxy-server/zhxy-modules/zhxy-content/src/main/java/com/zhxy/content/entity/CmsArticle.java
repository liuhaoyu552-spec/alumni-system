package com.zhxy.content.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import com.zhxy.common.mybatis.BaseEntity;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = true)
@TableName("cms_article")
public class CmsArticle extends BaseEntity {
    private String title;
    private Long categoryId;
    private String coverImg;
    private String summary;
    private String content;
    private String contentType;
    private String mediaUrl;
    private String sourceUrl;
    private Integer viewCount;
    private Integer isTop;
    private Integer status;
    private LocalDateTime publishTime;
    private Long createBy;
}
