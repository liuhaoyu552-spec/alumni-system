package com.zhxy.alumni.controller;

import cn.hutool.core.util.StrUtil;
import com.zhxy.common.core.PageResult;
import com.zhxy.common.core.Result;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/admin/audit")
@RequiredArgsConstructor
public class AdminAuditController {

    private final JdbcTemplate jdbcTemplate;

    // ========== 通用审核列表 ==========
    @GetMapping("/list")
    public Result<Map<String, Object>> getAuditList(
            @RequestParam String type,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) Integer status) {
        int offset = (page - 1) * size;
        String table, idCol, statusCol, userCol;
        switch (type) {
            case "realname": table = "alumni_user"; idCol = "id"; statusCol = "real_auth_status"; userCol = "id"; break;
            case "identity": table = "alumni_user"; idCol = "id"; statusCol = "identity_auth_status"; userCol = "id"; break;
            case "card": table = "alumni_card"; idCol = "id"; statusCol = "card_status"; userCol = "user_id"; break;
            case "visit": table = "visit_booking"; idCol = "id"; statusCol = "status"; userCol = "user_id"; break;
            case "booking": table = "school_booking"; idCol = "id"; statusCol = "status"; userCol = "user_id"; break;
            case "org": table = "alumni_organization"; idCol = "id"; statusCol = "status"; userCol = "id"; break;
            case "class": table = "alumni_class"; idCol = "id"; statusCol = "status"; userCol = "admin_user_id"; break;
            case "post": table = "square_post"; idCol = "id"; statusCol = "status"; userCol = "user_id"; break;
            case "enterprise": table = "alumni_enterprise"; idCol = "id"; statusCol = "status"; userCol = "user_id"; break;
            case "correction": table = "archive_correction"; idCol = "id"; statusCol = "status"; userCol = "user_id"; break;
            case "feedback": table = "feedback"; idCol = "id"; statusCol = "status"; userCol = "user_id"; break;
            default: return Result.fail("未知审核类型");
        }
        // 构建 WHERE 条件
        StringBuilder where = new StringBuilder(" WHERE deleted = 0");
        List<Object> params = new ArrayList<>();
        if (status != null) {
            where.append(" AND ").append(statusCol).append(" = ?");
            params.add(status);
        }
        // 返校预约类型使用别名查询（JdbcTemplate 不自动转换 snake_case → camelCase）
        String selectSql;
        if ("booking".equals(type)) {
            selectSql = "SELECT id, user_id AS userId, booking_date AS bookingDate, name, phone, " +
                "id_card AS idCard, in_time AS inTime, out_time AS outTime, college, " +
                "graduation_year AS graduationYear, in_type AS inType, remark, status, " +
                "create_time AS createTime FROM " + table + where + " ORDER BY create_time DESC LIMIT ?, ?";
        } else {
            selectSql = "SELECT * FROM " + table + where + " ORDER BY create_time DESC LIMIT ?, ?";
        }
        params.add(offset);
        params.add(size);
        List<Map<String, Object>> list = jdbcTemplate.queryForList(selectSql, params.toArray());
        List<Object> countParams = params.subList(0, params.size() - 2);
        Long total = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM " + table + where, countParams.toArray(), Long.class);

        // 返校预约类型：附加随行人员数据
        if ("booking".equals(type)) {
            for (Map<String, Object> record : list) {
                Object id = record.get("id");
                List<Map<String, Object>> companions = jdbcTemplate.queryForList(
                    "SELECT name AS companionName, id_card AS companionIdCard, relation FROM school_booking_companion WHERE booking_id = ? AND deleted = 0", id);
                record.put("companionList", companions);
            }
        }

        return Result.ok(Map.of("records", list, "total", total != null ? total : 0));
    }

    // ========== 审核操作 ==========
    @PostMapping("/approve")
    public Result<?> approve(@RequestBody Map<String, Object> body) {
        String type = (String) body.get("type");
        Long id = Long.valueOf(body.get("id").toString());
        String remark = (String) body.getOrDefault("remark", "");

        switch (type) {
            case "realname":
                jdbcTemplate.update("UPDATE alumni_user SET real_auth_status = 1 WHERE id = ?", id); break;
            case "identity":
                jdbcTemplate.update("UPDATE alumni_user SET identity_auth_status = 1 WHERE id = ?", id); break;
            case "card":
                jdbcTemplate.update("UPDATE alumni_card SET card_status = 1, approve_time = NOW() WHERE id = ?", id); break;
            case "visit":
                jdbcTemplate.update("UPDATE visit_booking SET status = 1, audit_remark = ? WHERE id = ?", remark, id); break;
            case "booking":
                jdbcTemplate.update("UPDATE school_booking SET status = 2 WHERE id = ?", id); break;
            case "org":
                jdbcTemplate.update("UPDATE alumni_organization SET status = 1 WHERE id = ?", id); break;
            case "class":
                jdbcTemplate.update("UPDATE alumni_class SET status = 1 WHERE id = ?", id); break;
            case "post":
                jdbcTemplate.update("UPDATE square_post SET status = 1 WHERE id = ?", id); break;
            case "enterprise":
                jdbcTemplate.update("UPDATE alumni_enterprise SET status = 1 WHERE id = ?", id); break;
            case "correction":
                jdbcTemplate.update("UPDATE archive_correction SET status = 1, audit_remark = ? WHERE id = ?", remark, id); break;
            case "feedback":
                jdbcTemplate.update("UPDATE feedback SET status = 1, reply_content = ?, reply_time = NOW() WHERE id = ?", remark, id); break;
            default: return Result.fail("未知审核类型");
        }
        return Result.ok("审核通过");
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@PathVariable Long id, @RequestParam String type) {
        String table;
        switch (type) {
            case "realname": case "identity": table = "alumni_user"; break;
            case "card": table = "alumni_card"; break;
            case "visit": table = "visit_booking"; break;
            case "booking": table = "school_booking"; break;
            case "org": table = "alumni_organization"; break;
            case "class": table = "alumni_class"; break;
            case "post": table = "square_post"; break;
            case "enterprise": table = "alumni_enterprise"; break;
            case "correction": table = "archive_correction"; break;
            case "feedback": table = "feedback"; break;
            default: return Result.fail("未知审核类型");
        }
        jdbcTemplate.update("UPDATE " + table + " SET deleted = 1 WHERE id = ?", id);
        return Result.ok("删除成功");
    }

    @PostMapping("/reject")
    public Result<?> reject(@RequestBody Map<String, Object> body) {
        String type = (String) body.get("type");
        Long id = Long.valueOf(body.get("id").toString());
        String remark = (String) body.getOrDefault("remark", "审核未通过");

        switch (type) {
            case "realname":
                jdbcTemplate.update("UPDATE alumni_user SET real_auth_status = 2 WHERE id = ?", id); break;
            case "identity":
                jdbcTemplate.update("UPDATE alumni_user SET identity_auth_status = 2 WHERE id = ?", id); break;
            case "card":
                jdbcTemplate.update("UPDATE alumni_card SET card_status = 2 WHERE id = ?", id); break;
            case "visit":
                jdbcTemplate.update("UPDATE visit_booking SET status = 2, audit_remark = ? WHERE id = ?", remark, id); break;
            case "booking":
                jdbcTemplate.update("UPDATE school_booking SET status = 3 WHERE id = ?", id); break;
            case "org":
                jdbcTemplate.update("UPDATE alumni_organization SET status = 2 WHERE id = ?", id); break;
            case "class":
                jdbcTemplate.update("UPDATE alumni_class SET status = 2 WHERE id = ?", id); break;
            case "post":
                jdbcTemplate.update("UPDATE square_post SET status = 2 WHERE id = ?", id); break;
            case "enterprise":
                jdbcTemplate.update("UPDATE alumni_enterprise SET status = 2 WHERE id = ?", id); break;
            case "correction":
                jdbcTemplate.update("UPDATE archive_correction SET status = 2, audit_remark = ? WHERE id = ?", remark, id); break;
            case "feedback":
                jdbcTemplate.update("UPDATE feedback SET status = 2, reply_content = ? WHERE id = ?", remark, id); break;
            default: return Result.fail("未知审核类型");
        }
        return Result.ok("已拒绝");
    }
}
