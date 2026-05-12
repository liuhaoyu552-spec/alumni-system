package com.zhxy.alumni.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.AlbumInfo;
import com.zhxy.alumni.mapper.AlbumInfoMapper;
import com.zhxy.alumni.service.AlbumInfoService;
import org.springframework.stereotype.Service;

@Service
public class AlbumInfoServiceImpl extends ServiceImpl<AlbumInfoMapper, AlbumInfo> implements AlbumInfoService {
}
