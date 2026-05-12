package com.zhxy.donate.controller;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.zhxy.common.core.PageResult;
import com.zhxy.common.core.Result;
import com.zhxy.common.security.JwtUtils;
import com.zhxy.donate.entity.*;
import com.zhxy.donate.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/donate")
@RequiredArgsConstructor
public class DonateController {

    private final DonateProjectService projectService;
    private final DonateRecordService recordService;
    private final DonateCertificateService certService;
    private final DonateTogetherService togetherService;
    private final DonateCategoryService categoryService;
    private final JdbcTemplate jdbcTemplate;
    private final JwtUtils jwtUtils;

    // ========== 捐赠分类管理 ==========
    @GetMapping("/categories")
    public Result<List<DonateCategory>> listCategories() {
        return Result.ok(categoryService.lambdaQuery().orderByAsc(DonateCategory::getSort).list());
    }

    @PostMapping("/categories")
    public Result<?> createCategory(@RequestBody DonateCategory category) {
        categoryService.save(category);
        return Result.ok(category);
    }

    @PutMapping("/categories/{id}")
    public Result<?> updateCategory(@PathVariable Long id, @RequestBody DonateCategory category) {
        category.setId(id);
        categoryService.updateById(category);
        return Result.ok("更新成功");
    }

    @DeleteMapping("/categories/{id}")
    public Result<?> deleteCategory(@PathVariable Long id) {
        categoryService.removeById(id);
        return Result.ok("删除成功");
    }

    private Long getUserId(String token) {
        return jwtUtils.getUserId(token.substring(7));
    }

    // ========== 捐赠项目管理（后台） ==========
    @GetMapping("/projects")
    public Result<PageResult<DonateProject>> listProjects(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Long categoryId, @RequestParam(required = false) Integer status) {
        LambdaQueryWrapper<DonateProject> qw = new LambdaQueryWrapper<>();
        if (categoryId != null) qw.eq(DonateProject::getCategoryId, categoryId);
        if (status != null) qw.eq(DonateProject::getStatus, status);
        qw.orderByDesc(DonateProject::getSort).orderByDesc(DonateProject::getCreateTime);
        Page<DonateProject> p = projectService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @PostMapping("/projects")
    public Result<?> createProject(@RequestBody DonateProject project) {
        projectService.save(project);
        return Result.ok(project);
    }

    @PutMapping("/projects/{id}")
    public Result<?> updateProject(@PathVariable Long id, @RequestBody DonateProject project) {
        project.setId(id);
        projectService.updateById(project);
        return Result.ok("更新成功");
    }

    @DeleteMapping("/projects/{id}")
    public Result<?> deleteProject(@PathVariable Long id) {
        projectService.removeById(id);
        return Result.ok("删除成功");
    }

    // ========== 小程序端：捐赠项目 ==========
    @GetMapping("/wx/projects")
    public Result<PageResult<DonateProject>> wxListProjects(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "10") int size) {
        LambdaQueryWrapper<DonateProject> qw = new LambdaQueryWrapper<>();
        qw.eq(DonateProject::getStatus, 1).orderByDesc(DonateProject::getSort);
        Page<DonateProject> p = projectService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    @GetMapping("/wx/project/{id}")
    public Result<Map<String, Object>> wxGetProject(@PathVariable Long id) {
        DonateProject project = projectService.getById(id);
        long donateCount = recordService.lambdaQuery()
                .eq(DonateRecord::getProjectId, id).eq(DonateRecord::getPayStatus, 1).count();
        List<DonateMessage> messages = new ArrayList<>(); // 通过jdbc查询
        Map<String, Object> result = new HashMap<>();
        result.put("project", project);
        result.put("donateCount", donateCount);
        result.put("messages", messages);
        return Result.ok(result);
    }

    // ========== 捐赠 ==========
    @PostMapping("/wx/donate")
    @Transactional
    public Result<Map<String, Object>> donate(@RequestHeader("Authorization") String token,
                                               @RequestBody Map<String, Object> body) {
        Long userId = getUserId(token);
        Long projectId = Long.valueOf(body.get("projectId").toString());
        BigDecimal amount = new BigDecimal(body.get("amount").toString());
        String payMethod = (String) body.getOrDefault("payMethod", "wechat");
        String message = (String) body.getOrDefault("message", "");
        Boolean anonymous = (Boolean) body.getOrDefault("anonymous", false);

        DonateProject project = projectService.getById(projectId);
        if (project == null) return Result.fail("项目不存在");

        // 创建捐赠记录
        DonateRecord record = new DonateRecord();
        record.setDonateNo("DNT" + System.currentTimeMillis() + String.format("%04d", new Random().nextInt(10000)));
        record.setProjectId(projectId);
        record.setUserId(userId);
        record.setAmount(amount);
        record.setPayMethod(payMethod);
        record.setIsAnonymous(anonymous ? 1 : 0);
        record.setMessage(message);
        record.setPayStatus(0); // 待支付
        record.setPayTime(LocalDateTime.now());
        record.setCreateTime(LocalDateTime.now());
        recordService.save(record);

        // 原子更新项目已筹金额（使用参数化SQL避免SQL注入和并发竞态）
        projectService.lambdaUpdate().eq(DonateProject::getId, projectId)
                .setSql("raised_amount = COALESCE(raised_amount,0) + {0}", amount)
                .setSql("donate_count = COALESCE(donate_count,0) + 1").update();

        return Result.ok(Map.of("recordId", record.getId(), "amount", amount));
    }

    // ========== 我的捐赠记录 ==========
    @GetMapping("/wx/my-records")
    public Result<PageResult<DonateRecord>> myRecords(@RequestHeader("Authorization") String token,
                                                        @RequestParam(defaultValue = "1") int page,
                                                        @RequestParam(defaultValue = "10") int size) {
        Long userId = getUserId(token);
        LambdaQueryWrapper<DonateRecord> qw = new LambdaQueryWrapper<>();
        qw.eq(DonateRecord::getUserId, userId).orderByDesc(DonateRecord::getCreateTime);
        Page<DonateRecord> p = recordService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    // ========== 捐赠证书 ==========
    @GetMapping("/wx/certificate/{recordId}")
    public Result<Map<String, Object>> getCertificate(@PathVariable Long recordId) {
        DonateCertificate cert = certService.lambdaQuery().eq(DonateCertificate::getRecordId, recordId).one();
        DonateRecord record = recordService.getById(recordId);
        DonateProject project = projectService.getById(record.getProjectId());
        Map<String, Object> result = new HashMap<>();
        result.put("certificate", cert);
        result.put("record", record);
        result.put("project", project);
        return Result.ok(result);
    }

    // ========== 一起捐 ==========
    @PostMapping("/wx/together")
    public Result<?> createTogether(@RequestHeader("Authorization") String token,
                                     @RequestBody DonateTogether together) {
        together.setInitiatorUserId(getUserId(token));
        together.setRaisedAmount(BigDecimal.ZERO);
        together.setDonateCount(1);
        together.setStatus(1);
        togetherService.save(together);
        return Result.ok(together);
    }

    @GetMapping("/wx/togethers")
    public Result<PageResult<DonateTogether>> listTogethers(
            @RequestParam Long projectId,
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "10") int size) {
        LambdaQueryWrapper<DonateTogether> qw = new LambdaQueryWrapper<>();
        qw.eq(DonateTogether::getProjectId, projectId).eq(DonateTogether::getStatus, 1)
          .orderByDesc(DonateTogether::getRaisedAmount);
        Page<DonateTogether> p = togetherService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }

    // ========== 捐赠光荣榜（公开） ==========
    @GetMapping("/wx/honor-roll")
    public Result<List<Map<String, Object>>> honorRoll(@RequestParam(defaultValue = "latest") String type) {
        List<Map<String, Object>> result = new ArrayList<>();
        if ("top".equals(type)) {
            String sql = """
                SELECT CASE WHEN is_anonymous = 1 THEN '匿名校友' ELSE COALESCE(real_name, '校友') END AS donorName,
                       SUM(amount) AS totalAmount, COUNT(*) AS donateCount, MAX(pay_time) AS lastDonateTime
                FROM donate_record WHERE pay_status = 1
                GROUP BY is_anonymous, COALESCE(real_name, '校友') ORDER BY totalAmount DESC LIMIT 20
                """;
            result = jdbcTemplate.queryForList(sql);
        } else {
            var records = recordService.lambdaQuery()
                .eq(DonateRecord::getPayStatus, 1)
                .orderByDesc(DonateRecord::getPayTime)
                .last("LIMIT 20")
                .list();
            for (DonateRecord r : records) {
                Map<String, Object> m = new HashMap<>();
                m.put("id", r.getId());
                m.put("donorName", r.getIsAnonymous() == 1 ? "匿名校友" : (r.getRealName() != null ? r.getRealName() : "校友"));
                m.put("amount", r.getAmount());
                m.put("message", r.getMessage());
                m.put("payTime", r.getPayTime());
                result.add(m);
            }
        }
        return Result.ok(result);
    }

    // ========== 后台：捐赠记录管理 ==========
    @GetMapping("/records")
    public Result<PageResult<DonateRecord>> listRecords(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Long projectId) {
        LambdaQueryWrapper<DonateRecord> qw = new LambdaQueryWrapper<>();
        if (projectId != null) qw.eq(DonateRecord::getProjectId, projectId);
        qw.orderByDesc(DonateRecord::getCreateTime);
        Page<DonateRecord> p = recordService.page(new Page<>(page, size), qw);
        return Result.ok(new PageResult<>(p.getTotal(), page, size, p.getRecords()));
    }
}
