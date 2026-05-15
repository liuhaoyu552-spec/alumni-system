package com.zhxy.alumni.controller;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zhxy.alumni.entity.AlumniUser;
import com.zhxy.alumni.service.AlumniUserService;
import com.zhxy.common.core.PageResult;
import com.zhxy.common.core.Result;
import com.zhxy.common.exception.BusinessException;
import com.zhxy.common.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/alumni")
@RequiredArgsConstructor
public class AlumniUserController {

    private final AlumniUserService alumniUserService;
    private final JwtUtils jwtUtils;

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
        if (StrUtil.isNotBlank(keyword)) {
            wrapper.and(w -> w.like(AlumniUser::getRealName, keyword)
                    .or().like(AlumniUser::getPhone, keyword)
                    .or().like(AlumniUser::getCompany, keyword)
                    .or().like(AlumniUser::getMajor, keyword)
                    .or().like(AlumniUser::getCollege, keyword)
                    .or().like(AlumniUser::getPosition, keyword)
                    .or().like(AlumniUser::getCurrentCity, keyword));
        }
        if (StrUtil.isNotBlank(college)) wrapper.eq(AlumniUser::getCollege, college);
        if (StrUtil.isNotBlank(industry)) wrapper.eq(AlumniUser::getIndustry, industry);
        if (StrUtil.isNotBlank(city)) wrapper.eq(AlumniUser::getCurrentCity, city);
        if (graduationYear != null) wrapper.eq(AlumniUser::getGraduationYear, graduationYear);
        wrapper.eq(AlumniUser::getIdentityAuthStatus, 1)
              .orderByDesc(AlumniUser::getCreateTime);

        Page<AlumniUser> pageResult = alumniUserService.page(new Page<>(page, size), wrapper);
        return Result.ok(new PageResult<>(pageResult.getTotal(), page, size, pageResult.getRecords()));
    }

    @GetMapping("/{id}")
    public Result<AlumniUser> getById(@PathVariable Long id) {
        return Result.ok(alumniUserService.getById(id));
    }

    @PutMapping
    public Result<?> update(@RequestHeader(value = "Authorization", required = false) String auth,
                            @RequestBody AlumniUser alumniUser) {
        Long tokenUserId = null;
        if (StrUtil.isNotBlank(auth) && auth.startsWith("Bearer ")) {
            tokenUserId = jwtUtils.getUserId(auth.substring(7));
        }
        boolean isAdmin = tokenUserId != null && "admin".equals(jwtUtils.getRole(auth.substring(7)));
        if (!isAdmin && (tokenUserId == null || !tokenUserId.equals(alumniUser.getId()))) {
            throw new BusinessException(403, "只能修改自己的信息");
        }
        alumniUserService.updateById(alumniUser);
        return Result.ok();
    }
}
