package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("alumni_magazine")
public class AlumniMagazine {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String title;
    private String coverImg;
    private Long categoryId;
    private String pdfUrl;
    private String readUrl;
    private String description;
    private LocalDate publishDate;
    private Integer viewCount;
    private Integer status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
