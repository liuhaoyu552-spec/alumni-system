package com.zhxy.alumni.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.OrgMember;
import com.zhxy.alumni.mapper.OrgMemberMapper;
import com.zhxy.alumni.service.OrgMemberService;
import org.springframework.stereotype.Service;

@Service
public class OrgMemberServiceImpl extends ServiceImpl<OrgMemberMapper, OrgMember> implements OrgMemberService {
}
