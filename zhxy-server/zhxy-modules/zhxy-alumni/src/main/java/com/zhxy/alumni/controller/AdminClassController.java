package com.zhxy.alumni.controller;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.zhxy.common.core.Result;
import com.zhxy.alumni.entity.*;
import com.zhxy.alumni.mapper.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/admin/class")
@RequiredArgsConstructor
public class AdminClassController {

    private final AlumniClassMapper classMapper;
    private final ClassMemberMapper memberMapper;
    private final ClassNoticeMapper noticeMapper;

    @GetMapping("/list")
    public Result<List<AlumniClass>> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String college,
            @RequestParam(required = false) Integer status) {
        LambdaQueryWrapper<AlumniClass> qw = new LambdaQueryWrapper<>();
        if (StrUtil.isNotBlank(keyword)) qw.like(AlumniClass::getClassName, keyword);
        if (StrUtil.isNotBlank(college)) qw.eq(AlumniClass::getCollege, college);
        if (status != null) qw.eq(AlumniClass::getStatus, status);
        qw.orderByDesc(AlumniClass::getCreateTime);
        return Result.ok(classMapper.selectList(qw));
    }

    @GetMapping("/{id}")
    public Result<Map<String, Object>> detail(@PathVariable Long id) {
        AlumniClass cls = classMapper.selectById(id);
        if (cls == null) return Result.fail("班级不存在");
        List<ClassMember> members = memberMapper.selectList(
            new LambdaQueryWrapper<ClassMember>().eq(ClassMember::getClassId, id).orderByDesc(ClassMember::getJoinTime));
        List<ClassNotice> notices = noticeMapper.selectList(
            new LambdaQueryWrapper<ClassNotice>().eq(ClassNotice::getClassId, id).orderByDesc(ClassNotice::getCreateTime));
        Map<String, Object> result = new HashMap<>();
        result.put("class", cls);
        result.put("members", members);
        result.put("notices", notices);
        return Result.ok(result);
    }

    @PostMapping
    public Result<?> create(@RequestBody AlumniClass cls) {
        cls.setMemberCount(0);
        cls.setCohesionScore(0);
        classMapper.insert(cls);
        return Result.ok(cls);
    }

    @PutMapping("/{id}")
    public Result<?> update(@PathVariable Long id, @RequestBody AlumniClass cls) {
        cls.setId(id);
        classMapper.updateById(cls);
        return Result.ok("更新成功");
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        classMapper.deleteById(id);
        memberMapper.delete(new LambdaQueryWrapper<ClassMember>().eq(ClassMember::getClassId, id));
        noticeMapper.delete(new LambdaQueryWrapper<ClassNotice>().eq(ClassNotice::getClassId, id));
        return Result.ok("删除成功");
    }
}
