package com.zhxy.alumni.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zhxy.alumni.entity.AlumniUser;
import com.zhxy.alumni.service.AlumniUserService;
import com.zhxy.common.core.PageResult;
import com.zhxy.common.core.Result;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/alumni")
@RequiredArgsConstructor
public class AlumniUserController {

    private final AlumniUserService alumniUserService;

    @GetMapping("/page")
    public Result<PageResult<AlumniUser>> page(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String college,
            @RequestParam(required = false) String industry,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) Integer graduationYear) {
        LambdaQueryWrapper<AlumniUser> wrapper = new LambdaQueryWrapper<>();
        if (keyword != null) {
            wrapper.and(w -> w.like(AlumniUser::getRealName, keyword)
                    .or().like(AlumniUser::getPhone, keyword)
                    .or().like(AlumniUser::getCompany, keyword));
        }
        if (college != null) wrapper.eq(AlumniUser::getEducation, college);
        if (industry != null) wrapper.eq(AlumniUser::getIndustry, industry);
        if (city != null) wrapper.eq(AlumniUser::getCurrentCity, city);
        wrapper.orderByDesc(AlumniUser::getCreateTime);

        Page<AlumniUser> pageResult = alumniUserService.page(new Page<>(page, size), wrapper);
        return Result.ok(new PageResult<>(pageResult.getTotal(), page, size, pageResult.getRecords()));
    }

    @GetMapping("/{id}")
    public Result<AlumniUser> getById(@PathVariable Long id) {
        return Result.ok(alumniUserService.getById(id));
    }

    @PutMapping
    public Result<?> update(@RequestBody AlumniUser alumniUser) {
        alumniUserService.updateById(alumniUser);
        return Result.ok();
    }
}
