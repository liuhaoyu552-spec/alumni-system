package com.zhxy.alumni.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.ClassMember;
import com.zhxy.alumni.mapper.ClassMemberMapper;
import com.zhxy.alumni.service.ClassMemberService;
import org.springframework.stereotype.Service;

@Service
public class ClassMemberServiceImpl extends ServiceImpl<ClassMemberMapper, ClassMember> implements ClassMemberService {
}
