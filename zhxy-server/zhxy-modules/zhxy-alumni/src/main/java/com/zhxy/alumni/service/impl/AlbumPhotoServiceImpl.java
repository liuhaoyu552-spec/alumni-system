package com.zhxy.alumni.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.AlbumPhoto;
import com.zhxy.alumni.mapper.AlbumPhotoMapper;
import com.zhxy.alumni.service.AlbumPhotoService;
import org.springframework.stereotype.Service;

@Service
public class AlbumPhotoServiceImpl extends ServiceImpl<AlbumPhotoMapper, AlbumPhoto> implements AlbumPhotoService {
}
