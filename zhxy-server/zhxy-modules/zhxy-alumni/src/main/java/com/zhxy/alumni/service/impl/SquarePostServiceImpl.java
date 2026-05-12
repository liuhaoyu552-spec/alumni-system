package com.zhxy.alumni.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.SquarePost;
import com.zhxy.alumni.mapper.SquarePostMapper;
import com.zhxy.alumni.service.SquarePostService;
import org.springframework.stereotype.Service;

@Service
public class SquarePostServiceImpl extends ServiceImpl<SquarePostMapper, SquarePost> implements SquarePostService {
}
