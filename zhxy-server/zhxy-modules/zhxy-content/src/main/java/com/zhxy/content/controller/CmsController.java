package com.zhxy.content.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zhxy.common.core.PageResult;
import com.zhxy.common.core.Result;
import com.zhxy.content.entity.CmsAlumniStyle;
import com.zhxy.content.entity.CmsCategory;
import com.zhxy.content.entity.CmsNews;
import com.zhxy.content.entity.CmsNotice;
import com.zhxy.content.service.CmsAlumniStyleService;
import com.zhxy.content.service.CmsCategoryService;
import com.zhxy.content.service.CmsNewsService;
import com.zhxy.content.service.CmsNoticeService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/cms")
@RequiredArgsConstructor
public class CmsController {

    private final CmsCategoryService categoryService;
    private final CmsNoticeService noticeService;
    private final CmsNewsService newsService;
    private final CmsAlumniStyleService styleService;

    // ========== 分类管理（保留用于可能的扩展） ==========
    @GetMapping("/categories")
    public Result<List<CmsCategory>> listCategories() {
        LambdaQueryWrapper<CmsCategory> qw = new LambdaQueryWrapper<>();
        qw.eq(CmsCategory::getStatus, 1).orderByAsc(CmsCategory::getSort);
        return Result.ok(categoryService.list(qw));
    }

    @PostMapping("/categories")
    public Result<?> createCategory(@RequestBody CmsCategory category) {
        categoryService.save(category);
        return Result.ok(category);
    }

    @PutMapping("/categories/{id}")
    public Result<?> updateCategory(@PathVariable Long id, @RequestBody CmsCategory category) {
        category.setId(id);
        categoryService.updateById(category);
        return Result.ok("更新成功");
    }

    @DeleteMapping("/categories/{id}")
    public Result<?> deleteCategory(@PathVariable Long id) {
        categoryService.removeById(id);
        return Result.ok("删除成功");
    }

    // ========== 通知公告管理 ==========
    @GetMapping("/notices")
    public Result<PageResult<CmsNotice>> listNotices(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) Integer status) {
        LambdaQueryWrapper<CmsNotice> qw = new LambdaQueryWrapper<>();
        if (status != null) qw.eq(CmsNotice::getStatus, status);
        qw.orderByDesc(CmsNotice::getIsTop).orderByDesc(CmsNotice::getCreateTime);
        Page<CmsNotice> p = noticeService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @GetMapping("/notices/{id}")
    public Result<CmsNotice> getNotice(@PathVariable Long id) {
        noticeService.lambdaUpdate().eq(CmsNotice::getId, id).setSql("view_count = view_count + 1").update();
        return Result.ok(noticeService.getById(id));
    }

    @PostMapping("/notices")
    public Result<?> createNotice(@RequestBody CmsNotice notice) {
        if (notice.getStatus() == 1) notice.setPublishTime(LocalDateTime.now());
        noticeService.save(notice);
        return Result.ok(notice);
    }

    @PutMapping("/notices/{id}")
    public Result<?> updateNotice(@PathVariable Long id, @RequestBody CmsNotice notice) {
        notice.setId(id);
        if (notice.getStatus() == 1 && notice.getPublishTime() == null)
            notice.setPublishTime(LocalDateTime.now());
        noticeService.updateById(notice);
        return Result.ok("更新成功");
    }

    @DeleteMapping("/notices/{id}")
    public Result<?> deleteNotice(@PathVariable Long id) {
        noticeService.removeById(id);
        return Result.ok("删除成功");
    }

    // ========== 新闻资讯管理 ==========
    @GetMapping("/news")
    public Result<PageResult<CmsNews>> listNews(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) Integer status) {
        LambdaQueryWrapper<CmsNews> qw = new LambdaQueryWrapper<>();
        if (status != null) qw.eq(CmsNews::getStatus, status);
        qw.orderByDesc(CmsNews::getIsTop).orderByDesc(CmsNews::getCreateTime);
        Page<CmsNews> p = newsService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @GetMapping("/news/{id}")
    public Result<CmsNews> getNews(@PathVariable Long id) {
        newsService.lambdaUpdate().eq(CmsNews::getId, id).setSql("view_count = view_count + 1").update();
        return Result.ok(newsService.getById(id));
    }

    @PostMapping("/news")
    public Result<?> createNews(@RequestBody CmsNews news) {
        if (news.getStatus() == 1) news.setPublishTime(LocalDateTime.now());
        newsService.save(news);
        return Result.ok(news);
    }

    @PutMapping("/news/{id}")
    public Result<?> updateNews(@PathVariable Long id, @RequestBody CmsNews news) {
        news.setId(id);
        if (news.getStatus() == 1 && news.getPublishTime() == null)
            news.setPublishTime(LocalDateTime.now());
        newsService.updateById(news);
        return Result.ok("更新成功");
    }

    @DeleteMapping("/news/{id}")
    public Result<?> deleteNews(@PathVariable Long id) {
        newsService.removeById(id);
        return Result.ok("删除成功");
    }

    // ========== 校友风采管理 ==========
    @GetMapping("/styles")
    public Result<PageResult<CmsAlumniStyle>> listStyles(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) Integer status) {
        LambdaQueryWrapper<CmsAlumniStyle> qw = new LambdaQueryWrapper<>();
        if (status != null) qw.eq(CmsAlumniStyle::getStatus, status);
        qw.orderByDesc(CmsAlumniStyle::getIsTop).orderByDesc(CmsAlumniStyle::getCreateTime);
        Page<CmsAlumniStyle> p = styleService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @PostMapping("/styles")
    public Result<?> createStyle(@RequestBody CmsAlumniStyle style) {
        styleService.save(style);
        return Result.ok(style);
    }

    @PutMapping("/styles/{id}")
    public Result<?> updateStyle(@PathVariable Long id, @RequestBody CmsAlumniStyle style) {
        style.setId(id);
        styleService.updateById(style);
        return Result.ok("更新成功");
    }

    @DeleteMapping("/styles/{id}")
    public Result<?> deleteStyle(@PathVariable Long id) {
        styleService.removeById(id);
        return Result.ok("删除成功");
    }

    // ========== 小程序端公开接口 ==========
    @GetMapping("/wx/notices")
    public Result<PageResult<CmsNotice>> wxListNotices(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "10") int size) {
        LambdaQueryWrapper<CmsNotice> qw = new LambdaQueryWrapper<>();
        qw.eq(CmsNotice::getStatus, 1);
        qw.orderByDesc(CmsNotice::getIsTop).orderByDesc(CmsNotice::getPublishTime);
        Page<CmsNotice> p = noticeService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @GetMapping("/wx/news")
    public Result<PageResult<CmsNews>> wxListNews(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "10") int size) {
        LambdaQueryWrapper<CmsNews> qw = new LambdaQueryWrapper<>();
        qw.eq(CmsNews::getStatus, 1);
        qw.orderByDesc(CmsNews::getIsTop).orderByDesc(CmsNews::getPublishTime);
        Page<CmsNews> p = newsService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @GetMapping("/wx/styles")
    public Result<PageResult<CmsAlumniStyle>> wxListStyles(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "10") int size) {
        LambdaQueryWrapper<CmsAlumniStyle> qw = new LambdaQueryWrapper<>();
        qw.eq(CmsAlumniStyle::getStatus, 1);
        qw.orderByDesc(CmsAlumniStyle::getIsTop).orderByDesc(CmsAlumniStyle::getPublishTime);
        Page<CmsAlumniStyle> p = styleService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }
}
