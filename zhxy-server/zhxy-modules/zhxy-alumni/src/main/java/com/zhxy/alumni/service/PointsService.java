package com.zhxy.alumni.service;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class PointsService {

    private final JdbcTemplate jdbcTemplate;

    public int getUserPoints(Long userId) {
        Integer total = jdbcTemplate.queryForObject(
            "SELECT COALESCE(SUM(points), 0) FROM points_record WHERE user_id = ?", Integer.class, userId);
        return total != null ? total : 0;
    }

    @Transactional
    public int addPoints(Long userId, int points, String actionType, String description, Long relationId) {
        jdbcTemplate.update(
            "INSERT INTO points_record (user_id, points, action_type, description, relation_id) VALUES (?, ?, ?, ?, ?)",
            userId, points, actionType, description, relationId);
        return getUserPoints(userId);
    }

    public List<Map<String, Object>> getPointsRecords(Long userId, int page, int size) {
        int offset = (page - 1) * size;
        return jdbcTemplate.queryForList(
            "SELECT * FROM points_record WHERE user_id = ? ORDER BY create_time DESC LIMIT ?, ?",
            userId, offset, size);
    }

    public long getPointsRecordCount(Long userId) {
        Long count = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM points_record WHERE user_id = ?", Long.class, userId);
        return count != null ? count : 0;
    }

    // 每日签到
    @Transactional
    public Map<String, Object> dailySignIn(Long userId) {
        String today = LocalDate.now().toString();
        // 检查今日是否已签到
        Long count = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM points_record WHERE user_id = ? AND action_type = 'sign_in' AND DATE(create_time) = ?",
            Long.class, userId, today);
        if (count != null && count > 0) {
            return Map.of("signed", true, "message", "今日已签到");
        }
        int newPoints = addPoints(userId, 5, "sign_in", "每日签到", null);
        return Map.of("signed", false, "points", 5, "totalPoints", newPoints, "message", "签到成功，+5积分");
    }

    // 获取积分任务列表
    public List<Map<String, Object>> getPointTasks(Long userId) {
        String today = LocalDate.now().toString();
        Long signCount = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM points_record WHERE user_id = ? AND action_type = 'sign_in' AND DATE(create_time) = ?",
            Long.class, userId, today);

        Long cardCount = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM points_record WHERE user_id = ? AND action_type = 'card_apply'",
            Long.class, userId);
        Long namecardCount = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM points_record WHERE user_id = ? AND action_type = 'namecard_exchange'",
            Long.class, userId);
        Long activityCount = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM points_record WHERE user_id = ? AND action_type = 'activity_signup'",
            Long.class, userId);
        Long profileCount = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM points_record WHERE user_id = ? AND action_type = 'profile_complete'",
            Long.class, userId);
        Long postCount = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM points_record WHERE user_id = ? AND action_type = 'create_post'",
            Long.class, userId);

        List<Map<String, Object>> tasks = new ArrayList<>();
        tasks.add(Map.of("name", "每日签到", "points", 5, "done", signCount != null && signCount > 0, "icon", "📅"));
        tasks.add(Map.of("name", "完善个人信息", "points", 10, "done", profileCount != null && profileCount > 0, "icon", "📝"));
        tasks.add(Map.of("name", "领取校友卡", "points", 20, "done", cardCount != null && cardCount > 0, "icon", "💳"));
        tasks.add(Map.of("name", "发布留言", "points", 3, "done", postCount != null && postCount > 0, "icon", "💬"));
        tasks.add(Map.of("name", "交换名片", "points", 2, "done", namecardCount != null && namecardCount > 0, "icon", "🤝"));
        tasks.add(Map.of("name", "参与活动", "points", 15, "done", activityCount != null && activityCount > 0, "icon", "🎉"));
        return tasks;
    }
}
