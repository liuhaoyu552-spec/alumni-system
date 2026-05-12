package com.zhxy.donate.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.donate.entity.DonateRecord;
import com.zhxy.donate.mapper.DonateRecordMapper;
import com.zhxy.donate.service.DonateRecordService;
import org.springframework.stereotype.Service;

@Service
public class DonateRecordServiceImpl extends ServiceImpl<DonateRecordMapper, DonateRecord> implements DonateRecordService {
}
