package com.zhxy.alumni.controller;

import cn.hutool.core.util.StrUtil;
import com.zhxy.alumni.entity.AlumniStudentArchive;
import com.zhxy.alumni.service.AlumniStudentArchiveService;
import com.zhxy.common.core.Result;
import com.zhxy.common.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/wx/archive")
@RequiredArgsConstructor
public class ArchiveController {

    private final JwtUtils jwtUtils;
    private final AlumniStudentArchiveService studentArchiveService;
    private final JdbcTemplate jdbcTemplate;

    /** 获取当前用户关联的学籍档案列表 */
    @GetMapping("/my")
    public Result<List<Map<String, Object>>> getMyArchives(@RequestHeader("Authorization") String auth) {
        Long userId = jwtUtils.getUserId(auth.substring(7));
        List<AlumniStudentArchive> archives = studentArchiveService.lambdaQuery()
                .eq(AlumniStudentArchive::getUserId, userId)
                .orderByDesc(AlumniStudentArchive::getGraduationYear)
                .list();
        List<Map<String, Object>> result = new ArrayList<>();
        for (AlumniStudentArchive a : archives) {
            result.add(mapArchive(a));
        }
        return Result.ok(result);
    }

    /** 新增一条学籍档案 */
    @PostMapping
    public Result<?> addArchive(@RequestHeader("Authorization") String auth,
                                @RequestBody AlumniStudentArchive archive) {
        Long userId = jwtUtils.getUserId(auth.substring(7));
        archive.setUserId(userId);
        archive.setStatus("1");
        studentArchiveService.save(archive);
        return Result.ok(mapArchive(archive));
    }

    /** 更新学籍档案 */
    @PutMapping("/{id}")
    public Result<?> updateArchive(@RequestHeader("Authorization") String auth,
                                   @PathVariable Long id,
                                   @RequestBody AlumniStudentArchive archive) {
        Long userId = jwtUtils.getUserId(auth.substring(7));
        AlumniStudentArchive existing = studentArchiveService.getById(id);
        if (existing == null || !userId.equals(existing.getUserId())) {
            return Result.fail("无权操作该学籍记录");
        }
        archive.setId(id);
        archive.setUserId(userId);
        studentArchiveService.updateById(archive);
        return Result.ok(mapArchive(archive));
    }

    /** 获取修改记录（纠错记录） */
    @GetMapping("/corrections")
    public Result<List<Map<String, Object>>> getCorrections(@RequestHeader("Authorization") String auth) {
        Long userId = jwtUtils.getUserId(auth.substring(7));
        List<Map<String, Object>> list = jdbcTemplate.queryForList(
                "SELECT id, archive_type, correction_data, status, create_time FROM archive_correction WHERE user_id = ? ORDER BY create_time DESC",
                userId);
        // 将 correction_data JSON 字段解析展开
        List<Map<String, Object>> result = new ArrayList<>();
        for (Map<String, Object> row : list) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("id", row.get("id"));
            entry.put("status", row.get("status"));
            entry.put("createTime", row.get("create_time"));
            String jsonData = (String) row.get("correction_data");
            if (jsonData != null) {
                try {
                    cn.hutool.json.JSONObject json = new cn.hutool.json.JSONObject(jsonData);
                    entry.put("field", json.getStr("field"));
                    entry.put("originalValue", json.getStr("originalValue"));
                    entry.put("correctedValue", json.getStr("correctedValue"));
                    entry.put("reason", json.getStr("reason"));
                } catch (Exception e) { /* ignore JSON parse errors */ }
            }
            result.add(entry);
        }
        return Result.ok(result);
    }

    private Map<String, Object> mapArchive(AlumniStudentArchive a) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", a.getId());
        m.put("education", StrUtil.isNotBlank(a.getEducationLevel()) ? a.getEducationLevel() : "本科");
        m.put("enrollmentYear", a.getEnrollmentYear());
        m.put("graduationYear", a.getGraduationYear());
        m.put("college", a.getCollege());
        m.put("major", a.getMajor());
        m.put("studentNo", a.getStudentNo());
        m.put("className", a.getClassName());
        m.put("realName", a.getRealName());
        return m;
    }
}
