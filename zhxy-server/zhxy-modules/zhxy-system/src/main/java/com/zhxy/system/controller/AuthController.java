package com.zhxy.system.controller;

import com.zhxy.alumni.entity.AlumniUser;
import com.zhxy.alumni.service.AlumniUserService;
import com.zhxy.common.core.Result;
import com.zhxy.common.security.JwtUtils;
import com.zhxy.system.dto.AuthRequest;
import com.zhxy.system.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/wx/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final AlumniUserService alumniUserService;
    private final JwtUtils jwtUtils;
    private final JdbcTemplate jdbcTemplate;

    @PostMapping("/realname")
    public Result<Map<String, Object>> realnameAuth(@RequestHeader("Authorization") String token,
                                                     @RequestBody AuthRequest request) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        return Result.ok(authService.realnameAuth(userId, request.getRealnameData()));
    }

    @PostMapping("/identity")
    public Result<Map<String, Object>> identityAuth(@RequestHeader("Authorization") String token,
                                                     @RequestBody AuthRequest request) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        return Result.ok(authService.identityAuth(userId, request.getIdentityData()));
    }

    @PostMapping("/classmate-verify")
    public Result<Map<String, Object>> classmateVerify(@RequestHeader("Authorization") String token,
                                                        @RequestBody AuthRequest request) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        return Result.ok(authService.classmateVerify(userId, request.getClassmatesAnswer()));
    }

    @PostMapping("/manual-select")
    public Result<Map<String, Object>> manualSelect(@RequestHeader("Authorization") String token,
                                                     @RequestBody Map<String, Object> params) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        Long archiveId = ((Number) params.get("archiveId")).longValue();
        String type = (String) params.getOrDefault("type", "student");
        return Result.ok(authService.manualSelectArchive(userId, archiveId, type));
    }

    @GetMapping("/status")
    public Result<Map<String, Object>> authStatus(@RequestHeader("Authorization") String token) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        AlumniUser user = alumniUserService.getById(userId);
        return Result.ok(Map.of(
            "realAuthStatus", user.getRealAuthStatus() != null ? user.getRealAuthStatus() : 0,
            "identityAuthStatus", user.getIdentityAuthStatus() != null ? user.getIdentityAuthStatus() : 0,
            "infoCompleteness", user.getInfoCompleteness() != null ? user.getInfoCompleteness() : 0
        ));
    }

    @PostMapping("/archive-correction")
    public Result<?> submitCorrection(@RequestHeader("Authorization") String token,
                                       @RequestBody Map<String, Object> params) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        String field = (String) params.getOrDefault("field", "");
        String originalValue = (String) params.getOrDefault("originalValue", "");
        String correctedValue = (String) params.getOrDefault("correctedValue", "");
        String reason = (String) params.getOrDefault("reason", "");
        cn.hutool.json.JSONObject correctionJson = new cn.hutool.json.JSONObject();
        correctionJson.set("field", field);
        correctionJson.set("originalValue", originalValue);
        correctionJson.set("correctedValue", correctedValue);
        correctionJson.set("reason", reason);
        jdbcTemplate.update(
            "INSERT INTO archive_correction (user_id, correction_data, status, create_time) VALUES (?,?,0,?)",
            userId, correctionJson.toString(), LocalDateTime.now());
        return Result.ok("纠错申请已提交");
    }
}
