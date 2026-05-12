package com.zhxy.alumni.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("album_info")
public class AlbumInfo {
    @TableId(type = IdType.AUTO)
    private Long id;
    private String albumName;
    private String coverImg;
    private String albumType;
    private Long relationId;
    private Integer photoCount;
    private Integer status;
    private Long createBy;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
