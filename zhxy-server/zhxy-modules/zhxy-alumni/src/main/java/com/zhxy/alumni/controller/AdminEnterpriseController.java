package com.zhxy.alumni.controller;

import cn.hutool.core.util.StrUtil;
import com.zhxy.common.core.PageResult;
import com.zhxy.common.core.Result;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/admin/enterprises")
@RequiredArgsConstructor
public class AdminEnterpriseController {

    private final JdbcTemplate jdbcTemplate;

    @GetMapping
    public Result<PageResult<Map<String, Object>>> list(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) Integer status) {
        int offset = (page - 1) * size;
        List<Object> params = new ArrayList<>();
        StringBuilder where = new StringBuilder(" WHERE deleted = 0");
        if (status != null) {
            where.append(" AND status = ?");
            params.add(status);
        }
        String countSql = "SELECT COUNT(*) FROM alumni_enterprise" + where;
        Long total = jdbcTemplate.queryForObject(countSql, params.toArray(), Long.class);

        params.add(size);
        params.add(offset);
        List<Map<String, Object>> records = jdbcTemplate.queryForList(
            "SELECT * FROM alumni_enterprise" + where + " ORDER BY create_time DESC LIMIT ? OFFSET ?",
            params.toArray());

        return Result.ok(new PageResult<>(total != null ? total : 0, page, size, records));
    }

    @GetMapping("/{id}")
    public Result<Map<String, Object>> getById(@PathVariable Long id) {
        Map<String, Object> record = jdbcTemplate.queryForMap(
            "SELECT * FROM alumni_enterprise WHERE id = ? AND deleted = 0", id);
        return Result.ok(record);
    }

    @PutMapping("/{id}")
    public Result<?> update(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        StringBuilder sql = new StringBuilder("UPDATE alumni_enterprise SET ");
        List<Object> params = new ArrayList<>();
        String[] fields = {"enterpriseName", "logo", "industry", "scale", "address", "description", "contactName", "contactPhone", "website", "status"};
        for (String field : fields) {
            if (body.containsKey(field)) {
                sql.append(StrUtil.toUnderlineCase(field)).append(" = ?, ");
                params.add(body.get(field));
            }
        }
        if (params.isEmpty()) return Result.fail("无更新字段");
        sql.setLength(sql.length() - 2);
        sql.append(" WHERE id = ?");
        params.add(id);
        jdbcTemplate.update(sql.toString(), params.toArray());
        return Result.ok("更新成功");
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id) {
        jdbcTemplate.update("UPDATE alumni_enterprise SET deleted = 1 WHERE id = ?", id);
        return Result.ok("删除成功");
    }
}
