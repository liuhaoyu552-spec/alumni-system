package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("album_photo")
public class AlbumPhoto {
    @TableId(type = IdType.AUTO)
    private Long id;
    private Long albumId;
    private String photoUrl;
    private String thumbnailUrl;
    private String description;
    private Integer status;
    private Long createBy;
    private LocalDateTime createTime;
}
