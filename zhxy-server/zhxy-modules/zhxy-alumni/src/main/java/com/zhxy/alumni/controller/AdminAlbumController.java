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
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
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

    @PostMapping("/init-test")
    public Result<?> initTestAlbum() {
        // 检查是否已存在测试相册
        List<AlbumInfo> existing = albumInfoMapper.selectList(
            new LambdaQueryWrapper<AlbumInfo>().eq(AlbumInfo::getAlbumName, "校友风采展示"));
        if (!existing.isEmpty()) {
            return Result.ok(existing.get(0));
        }
        // 创建测试相册
        AlbumInfo album = new AlbumInfo();
        album.setAlbumName("校友风采展示");
        album.setAlbumType("photo");
        album.setPhotoCount(0);
        album.setStatus(1);
        album.setCreateTime(LocalDateTime.now());
        albumInfoMapper.insert(album);
        Long albumId = album.getId();

        // 复制测试照片到正确的目录
        String uploadDir = System.getProperty("user.dir") + File.separator + "uploads" + File.separator + "album" + File.separator + albumId;
        Path uploadPath = Paths.get(uploadDir);
        try {
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            // 从测试照片集复制照片
            String[] sourceFiles = {"photo_1.jpg", "photo_2.jpg", "photo_3.jpg"};
            String sourceDir = System.getProperty("user.dir") + File.separator + "uploads" + File.separator + "album" + File.separator + "1";
            Path sourcePath = Paths.get(sourceDir);
            for (int i = 0; i < sourceFiles.length; i++) {
                Path srcFile = sourcePath.resolve(sourceFiles[i]);
                Path dstFile = uploadPath.resolve(sourceFiles[i]);
                if (Files.exists(srcFile) && !Files.exists(dstFile)) {
                    Files.copy(srcFile, dstFile);
                }
                // 创建照片记录
                AlbumPhoto photo = new AlbumPhoto();
                photo.setAlbumId(albumId);
                photo.setPhotoUrl("/uploads/album/" + albumId + "/" + sourceFiles[i]);
                photo.setThumbnailUrl("/uploads/album/" + albumId + "/" + sourceFiles[i]);
                photo.setDescription("校友风采照片 " + (i + 1));
                photo.setStatus(1);
                photo.setCreateTime(LocalDateTime.now());
                albumPhotoMapper.insert(photo);
            }
            // 更新相册封面和数量
            AlbumInfo updateAlbum = new AlbumInfo();
            updateAlbum.setId(albumId);
            updateAlbum.setPhotoCount(sourceFiles.length);
            updateAlbum.setCoverImg("/uploads/album/" + albumId + "/photo_1.jpg");
            albumInfoMapper.updateById(updateAlbum);
        } catch (IOException e) {
            // 如果文件复制失败，仍然创建空相册
            return Result.ok(album);
        }
        return Result.ok(album);
    }

    @PostMapping("/{id}/upload")
    public Result<?> uploadPhotos(@PathVariable Long id,
                                   @RequestParam("files") MultipartFile[] files) {
        AlbumInfo album = albumInfoMapper.selectById(id);
        if (album == null) {
            return Result.fail("相册不存在");
        }
        if (files == null || files.length == 0) {
            return Result.fail("请选择文件");
        }
        try {
            String uploadDir = System.getProperty("user.dir") + File.separator + "uploads" + File.separator + "album" + File.separator + id + File.separator;
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            int idx = 0;
            for (MultipartFile file : files) {
                if (file.isEmpty()) continue;
                String originalName = file.getOriginalFilename();
                String ext = ".jpg";
                if (originalName != null && originalName.contains(".")) {
                    ext = originalName.substring(originalName.lastIndexOf("."));
                }
                String fileName = "photo_" + System.currentTimeMillis() + "_" + idx + ext;
                Path filePath = uploadPath.resolve(fileName);
                file.transferTo(filePath.toFile());
                String photoUrl = "/uploads/album/" + id + "/" + fileName;
                AlbumPhoto photo = new AlbumPhoto();
                photo.setAlbumId(id);
                photo.setPhotoUrl(photoUrl);
                photo.setThumbnailUrl(photoUrl);
                photo.setStatus(1);
                photo.setCreateTime(LocalDateTime.now());
                albumPhotoMapper.insert(photo);
                idx++;
            }
            // 更新封面和数量
            Long count = albumPhotoMapper.selectCount(
                new LambdaQueryWrapper<AlbumPhoto>().eq(AlbumPhoto::getAlbumId, id).eq(AlbumPhoto::getStatus, 1));
            AlbumInfo updateAlbum = new AlbumInfo();
            updateAlbum.setId(id);
            updateAlbum.setPhotoCount(count.intValue());
            if (album.getCoverImg() == null || album.getCoverImg().isEmpty()) {
                List<AlbumPhoto> photos = albumPhotoMapper.selectList(
                    new LambdaQueryWrapper<AlbumPhoto>().eq(AlbumPhoto::getAlbumId, id)
                        .eq(AlbumPhoto::getStatus, 1).orderByAsc(AlbumPhoto::getCreateTime).last("limit 1"));
                if (!photos.isEmpty()) {
                    updateAlbum.setCoverImg(photos.get(0).getPhotoUrl());
                }
            }
            albumInfoMapper.updateById(updateAlbum);
            return Result.ok("上传成功");
        } catch (IOException e) {
            return Result.fail("上传失败: " + e.getMessage());
        }
    }
}
