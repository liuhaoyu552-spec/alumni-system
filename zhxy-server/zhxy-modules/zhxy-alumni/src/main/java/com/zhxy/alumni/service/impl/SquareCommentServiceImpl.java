package com.zhxy.alumni.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.SquareComment;
import com.zhxy.alumni.mapper.SquareCommentMapper;
import com.zhxy.alumni.service.SquareCommentService;
import org.springframework.stereotype.Service;

@Service
public class SquareCommentServiceImpl extends ServiceImpl<SquareCommentMapper, SquareComment> implements SquareCommentService {
}
