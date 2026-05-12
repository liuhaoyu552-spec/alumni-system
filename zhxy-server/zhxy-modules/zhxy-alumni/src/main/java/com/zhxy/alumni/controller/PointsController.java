package com.zhxy.alumni.controller;

import com.zhxy.alumni.service.PointsService;
import com.zhxy.common.core.Result;
import com.zhxy.common.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wx/points")
@RequiredArgsConstructor
public class PointsController {

    private final PointsService pointsService;
    private final JwtUtils jwtUtils;

    @GetMapping("/my")
    public Result<Map<String, Object>> getMyPoints(@RequestHeader("Authorization") String token) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        return Result.ok(Map.of(
            "totalPoints", pointsService.getUserPoints(userId),
            "tasks", pointsService.getPointTasks(userId)
        ));
    }

    @GetMapping("/records")
    public Result<Map<String, Object>> getRecords(@RequestHeader("Authorization") String token,
                                                   @RequestParam(defaultValue = "1") int page,
                                                   @RequestParam(defaultValue = "20") int size) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        List<Map<String, Object>> records = pointsService.getPointsRecords(userId, page, size);
        long total = pointsService.getPointsRecordCount(userId);
        return Result.ok(Map.of("records", records, "total", total));
    }

    @PostMapping("/sign-in")
    public Result<Map<String, Object>> signIn(@RequestHeader("Authorization") String token) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        return Result.ok(pointsService.dailySignIn(userId));
    }
}
