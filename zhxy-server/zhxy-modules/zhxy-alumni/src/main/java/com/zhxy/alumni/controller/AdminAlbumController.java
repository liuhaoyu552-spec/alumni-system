package com.zhxy.alumni.controller;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.zhxy.common.core.Result;
import com.zhxy.alumni.entity.AlbumInfo;
import com.zhxy.alumni.entity.AlbumPhoto;
import com.zhxy.alumni.mapper.AlbumInfoMapper;
import com.zhxy.alumni.mapper.AlbumPhotoMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/album")
@RequiredArgsConstructor
public class AdminAlbumController {

    private final AlbumInfoMapper albumInfoMapper;
    private final AlbumPhotoMapper albumPhotoMapper;

    @GetMapping("/list")
    public Result<List<AlbumInfo>> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String albumType) {
        LambdaQueryWrapper<AlbumInfo> qw = new LambdaQueryWrapper<>();
        if (StrUtil.isNotBlank(keyword)) qw.like(AlbumInfo::getAlbumName, keyword);
        if (StrUtil.isNotBlank(albumType)) qw.eq(AlbumInfo::getAlbumType, albumType);
        qw.orderByDesc(AlbumInfo::getCreateTime);
        return Result.ok(albumInfoMapper.selectList(qw));
    }

    @PostMapping
    public Result<?> create(@RequestBody AlbumInfo album) {
        albumInfoMapper.insert(album);
        return Result.ok(album);
    }

    @PutMapping("/{id}")
    public Result<?> update(@PathVariable Long id, @RequestBody AlbumInfo album) {
        album.setId(id);
        albumInfoMapper.updateById(album);
        return Result.ok("更新成功");
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        albumInfoMapper.deleteById(id);
        albumPhotoMapper.delete(new LambdaQueryWrapper<AlbumPhoto>().eq(AlbumPhoto::getAlbumId, id));
        return Result.ok("删除成功");
    }

    @GetMapping("/photos")
    public Result<List<AlbumPhoto>> listPhotos(@RequestParam Long albumId) {
        return Result.ok(albumPhotoMapper.selectList(
            new LambdaQueryWrapper<AlbumPhoto>().eq(AlbumPhoto::getAlbumId, albumId).orderByDesc(AlbumPhoto::getCreateTime)));
    }

    @DeleteMapping("/photos/{id}")
    public Result<?> deletePhoto(@PathVariable Long id) {
        albumPhotoMapper.deleteById(id);
        return Result.ok("删除成功");
    }
}
