package com.zhxy.alumni.controller;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.zhxy.common.core.Result;
import com.zhxy.alumni.entity.*;
import com.zhxy.alumni.mapper.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/admin/org")
@RequiredArgsConstructor
public class AdminOrgController {

    private final AlumniOrganizationMapper orgMapper;
    private final OrgMemberMapper memberMapper;
    private final AlbumInfoMapper albumMapper;
    private final AlbumPhotoMapper photoMapper;

    @GetMapping("/list")
    public Result<List<AlumniOrganization>> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String orgType,
            @RequestParam(required = false) Integer status) {
        LambdaQueryWrapper<AlumniOrganization> qw = new LambdaQueryWrapper<>();
        if (StrUtil.isNotBlank(keyword)) qw.like(AlumniOrganization::getOrgName, keyword);
        if (StrUtil.isNotBlank(orgType)) qw.eq(AlumniOrganization::getOrgType, orgType);
        if (status != null) qw.eq(AlumniOrganization::getStatus, status);
        qw.orderByDesc(AlumniOrganization::getCreateTime);
        return Result.ok(orgMapper.selectList(qw));
    }

    @GetMapping("/{id}")
    public Result<Map<String, Object>> detail(@PathVariable Long id) {
        AlumniOrganization org = orgMapper.selectById(id);
        if (org == null) return Result.fail("组织不存在");
        List<OrgMember> members = memberMapper.selectList(
            new LambdaQueryWrapper<OrgMember>().eq(OrgMember::getOrgId, id).orderByDesc(OrgMember::getJoinTime));
        List<AlbumInfo> albums = albumMapper.selectList(
            new LambdaQueryWrapper<AlbumInfo>().eq(AlbumInfo::getAlbumType, "org").eq(AlbumInfo::getRelationId, id));
        Map<String, Object> result = new HashMap<>();
        result.put("org", org);
        result.put("members", members);
        result.put("albums", albums);
        return Result.ok(result);
    }

    @PostMapping
    public Result<?> create(@RequestBody AlumniOrganization org) {
        org.setMemberCount(0);
        org.setCreateTime(LocalDateTime.now());
        orgMapper.insert(org);
        return Result.ok(org);
    }

    @PutMapping("/{id}")
    public Result<?> update(@PathVariable Long id, @RequestBody AlumniOrganization org) {
        org.setId(id);
        orgMapper.updateById(org);
        return Result.ok("更新成功");
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        orgMapper.deleteById(id);
        memberMapper.delete(new LambdaQueryWrapper<OrgMember>().eq(OrgMember::getOrgId, id));
        return Result.ok("删除成功");
    }
}
