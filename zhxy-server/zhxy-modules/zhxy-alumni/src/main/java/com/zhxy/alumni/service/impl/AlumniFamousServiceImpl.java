package com.zhxy.alumni.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.AlumniFamous;
import com.zhxy.alumni.mapper.AlumniFamousMapper;
import com.zhxy.alumni.service.AlumniFamousService;
import org.springframework.stereotype.Service;

@Service
public class AlumniFamousServiceImpl extends ServiceImpl<AlumniFamousMapper, AlumniFamous> implements AlumniFamousService {
}
