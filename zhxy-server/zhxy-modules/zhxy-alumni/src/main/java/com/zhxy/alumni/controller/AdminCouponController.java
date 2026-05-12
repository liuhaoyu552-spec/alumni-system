package com.zhxy.alumni.controller;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.zhxy.common.core.Result;
import com.zhxy.alumni.entity.CouponInfo;
import com.zhxy.alumni.mapper.CouponInfoMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/coupon")
@RequiredArgsConstructor
public class AdminCouponController {

    private final CouponInfoMapper couponInfoMapper;

    @GetMapping("/list")
    public Result<List<CouponInfo>> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer status) {
        LambdaQueryWrapper<CouponInfo> qw = new LambdaQueryWrapper<>();
        if (StrUtil.isNotBlank(keyword)) qw.like(CouponInfo::getCouponName, keyword);
        if (status != null) qw.eq(CouponInfo::getStatus, status);
        qw.orderByDesc(CouponInfo::getCreateTime);
        return Result.ok(couponInfoMapper.selectList(qw));
    }

    @PostMapping
    public Result<?> create(@RequestBody CouponInfo coupon) {
        couponInfoMapper.insert(coupon);
        return Result.ok(coupon);
    }

    @PutMapping("/{id}")
    public Result<?> update(@PathVariable Long id, @RequestBody CouponInfo coupon) {
        coupon.setId(id);
        couponInfoMapper.updateById(coupon);
        return Result.ok("更新成功");
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        couponInfoMapper.deleteById(id);
        return Result.ok("删除成功");
    }
}
