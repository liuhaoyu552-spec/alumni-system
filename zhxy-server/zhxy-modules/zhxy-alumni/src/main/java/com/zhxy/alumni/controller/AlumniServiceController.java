package com.zhxy.alumni.controller;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.IService;
import com.zhxy.common.core.PageResult;
import com.zhxy.common.core.Result;
import com.zhxy.common.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/wx/service")
@RequiredArgsConstructor
public class AlumniServiceController {

    private final JwtUtils jwtUtils;
    private final com.zhxy.alumni.service.AlumniUserService alumniUserService;
    private final org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    private Long getUserId(String token) {
        return jwtUtils.getUserId(token.substring(7));
    }

    // ========== 返校预约 ==========
    @PostMapping("/visit")
    public Result<?> bookVisit(@RequestHeader("Authorization") String token, @RequestBody Map<String, Object> body) {
        Long userId = getUserId(token);
        jdbcTemplate.update(
            "INSERT INTO visit_booking (user_id, visit_type, visit_date, visitor_count, companions, visit_purpose, form_data, status, create_time) VALUES (?,?,?,?,?,?,?,0,NOW())",
            userId, body.get("visitType"), body.get("visitDate"), body.getOrDefault("visitorCount", 1),
            body.get("companions"), body.get("visitPurpose"), body.toString());
        return Result.ok("预约已提交，等待审核");
    }

    @GetMapping("/visit/my")
    public Result<List<Map<String, Object>>> myVisits(@RequestHeader("Authorization") String token) {
        Long userId = getUserId(token);
        return Result.ok(jdbcTemplate.queryForList(
            "SELECT id, visit_type AS visitType, visit_date AS visitDate, visitor_count AS visitorCount, " +
            "companions, visit_purpose AS visitPurpose, status, create_time AS createTime " +
            "FROM visit_booking WHERE user_id = ? ORDER BY create_time DESC", userId));
    }

    // ========== 意见反馈 ==========
    @PostMapping("/feedback")
    public Result<?> submitFeedback(@RequestHeader("Authorization") String token, @RequestBody Map<String, Object> body) {
        Long userId = getUserId(token);
        jdbcTemplate.update(
            "INSERT INTO feedback (user_id, category_id, content, images, status, create_time, update_time) VALUES (?,?,?,?,0,NOW(),NOW())",
            userId, body.get("categoryId"), body.get("content"), body.get("images"));
        return Result.ok("反馈已提交");
    }

    @GetMapping("/feedback/my")
    public Result<List<Map<String, Object>>> myFeedback(@RequestHeader("Authorization") String token) {
        Long userId = getUserId(token);
        return Result.ok(jdbcTemplate.queryForList(
            "SELECT id, content, images, status, reply_content AS replyContent, " +
            "create_time AS createTime, update_time AS updateTime " +
            "FROM feedback WHERE user_id = ? ORDER BY create_time DESC", userId));
    }

    // ========== 校友刊物 ==========
    @GetMapping("/magazines")
    public Result<Map<String, Object>> listMagazines(@RequestParam(defaultValue = "1") int page,
                                                            @RequestParam(defaultValue = "10") int size) {
        int offset = (page - 1) * size;
        List<Map<String, Object>> list = jdbcTemplate.queryForList(
            "SELECT * FROM alumni_magazine WHERE status = 1 ORDER BY publish_date DESC LIMIT ?, ?", offset, size);
        Long total = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM alumni_magazine WHERE status = 1", Long.class);
        return Result.ok(Map.of("records", list, "total", total != null ? total : 0));
    }

    @GetMapping("/magazine/{id}")
    public Result<Map<String, Object>> getMagazine(@PathVariable Long id) {
        List<Map<String, Object>> list = jdbcTemplate.queryForList("SELECT * FROM alumni_magazine WHERE id = ?", id);
        if (list.isEmpty()) return Result.fail("刊物不存在");
        jdbcTemplate.update("UPDATE alumni_magazine SET view_count = view_count + 1 WHERE id = ?", id);
        return Result.ok(list.get(0));
    }

    // ========== 校友之家 ==========
    @GetMapping("/homes")
    public Result<List<Map<String, Object>>> listHomes() {
        return Result.ok(jdbcTemplate.queryForList("SELECT * FROM alumni_home WHERE status = 1"));
    }

    // ========== 优惠券 ==========
    @GetMapping("/coupons")
    public Result<List<Map<String, Object>>> listCoupons() {
        return Result.ok(jdbcTemplate.queryForList(
            "SELECT id, coupon_name AS couponName, coupon_type AS couponType, " +
            "face_value AS amount, threshold AS minAmount, " +
            "end_time AS expireTime, start_time AS startTime, per_limit AS perLimit " +
            "FROM coupon_info WHERE status = 1 AND end_time > NOW() ORDER BY create_time DESC"));
    }

    @PostMapping("/coupon/{id}/receive")
    public Result<?> receiveCoupon(@RequestHeader("Authorization") String token, @PathVariable Long id) {
        Long userId = getUserId(token);
        // check per_limit
        Long received = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM user_coupon WHERE user_id = ? AND coupon_id = ?", Long.class, userId, id);
        Integer perLimit = jdbcTemplate.queryForObject(
            "SELECT per_limit FROM coupon_info WHERE id = ?", Integer.class, id);
        if (received != null && perLimit != null && received >= perLimit) return Result.fail("已达到领取上限");
        jdbcTemplate.update("INSERT INTO user_coupon (user_id, coupon_id, use_status, create_time) VALUES (?,?,0,NOW())", userId, id);
        jdbcTemplate.update("UPDATE coupon_info SET received_count = COALESCE(received_count,0) + 1 WHERE id = ?", id);
        return Result.ok("领取成功");
    }

    @GetMapping("/my-coupons")
    public Result<List<Map<String, Object>>> myCoupons(@RequestHeader("Authorization") String token) {
        Long userId = getUserId(token);
        return Result.ok(jdbcTemplate.queryForList(
            "SELECT uc.*, ci.coupon_name, ci.coupon_type, ci.face_value, ci.threshold, ci.end_time FROM user_coupon uc LEFT JOIN coupon_info ci ON uc.coupon_id = ci.id WHERE uc.user_id = ? ORDER BY uc.create_time DESC", userId));
    }

    // ========== 抽奖 ==========
    @GetMapping("/lottery/current")
    public Result<Map<String, Object>> currentLottery() {
        List<Map<String, Object>> activities = jdbcTemplate.queryForList(
            "SELECT * FROM lottery_activity WHERE status = 1 AND start_time <= NOW() AND end_time >= NOW() LIMIT 1");
        if (activities.isEmpty()) return Result.ok(Map.of("hasActivity", false));
        Map<String, Object> activity = activities.get(0);
        List<Map<String, Object>> prizes = jdbcTemplate.queryForList(
            "SELECT * FROM lottery_prize WHERE activity_id = ? ORDER BY sort", activity.get("id"));
        activity.put("prizes", prizes);
        activity.put("hasActivity", true);
        return Result.ok(activity);
    }

    @Transactional
    @PostMapping("/lottery/draw")
    public Result<Map<String, Object>> draw(@RequestHeader("Authorization") String token, @RequestBody Map<String, Object> body) {
        Long userId = getUserId(token);
        Long activityId = Long.valueOf(body.get("activityId").toString());

        Long perDayLimit = jdbcTemplate.queryForObject(
            "SELECT per_day_limit FROM lottery_activity WHERE id = ?", Long.class, activityId);
        Long todayCount = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM lottery_win_record WHERE activity_id = ? AND user_id = ? AND DATE(create_time) = CURDATE()", Long.class, activityId, userId);
        if (perDayLimit != null && todayCount != null && todayCount >= perDayLimit) return Result.fail("今日抽奖次数已用完");

        // 使用数据库原子操作扣减库存，避免竞态条件
        List<Map<String, Object>> prizes = jdbcTemplate.queryForList(
            "SELECT * FROM lottery_prize WHERE activity_id = ? AND remain_count > 0 FOR UPDATE", activityId);
        if (prizes.isEmpty()) return Result.fail("奖品已抽完");

        double totalProb = prizes.stream().mapToDouble(p -> ((BigDecimal) p.get("probability")).doubleValue()).sum();
        double random = Math.random() * totalProb;
        double cumulative = 0;
        Map<String, Object> won = null;
        for (Map<String, Object> prize : prizes) {
            cumulative += ((BigDecimal) prize.get("probability")).doubleValue();
            if (random <= cumulative) { won = prize; break; }
        }
        if (won == null) return Result.ok(Map.of("won", false, "message", "未中奖"));

        // 原子扣减：UPDATE ... AND remain_count > 0 保证不超发
        int updated = jdbcTemplate.update(
            "UPDATE lottery_prize SET remain_count = remain_count - 1 WHERE id = ? AND remain_count > 0", won.get("id"));
        if (updated == 0) return Result.fail("奖品已被抢完");

        String verifyCode = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        jdbcTemplate.update(
            "INSERT INTO lottery_win_record (activity_id, prize_id, user_id, verify_code, prize_status, create_time) VALUES (?,?,?,?,0,NOW())",
            activityId, won.get("id"), userId, verifyCode);
        return Result.ok(Map.of("won", true, "prize", won, "verifyCode", verifyCode));
    }

    @GetMapping("/lottery/my-wins")
    public Result<List<Map<String, Object>>> myWinRecords(@RequestHeader("Authorization") String token) {
        Long userId = getUserId(token);
        return Result.ok(jdbcTemplate.queryForList(
            "SELECT lwr.*, lp.prize_name FROM lottery_win_record lwr LEFT JOIN lottery_prize lp ON lwr.prize_id = lp.id WHERE lwr.user_id = ? ORDER BY lwr.create_time DESC", userId));
    }

    // ========== 纪念品商城 ==========
    @GetMapping("/shop/products")
    public Result<List<Map<String, Object>>> shopProducts(
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) Long categoryId) {
        int offset = (page - 1) * size;
        String sql = "SELECT * FROM shop_product WHERE status = 1";
        if (categoryId != null) sql += " AND category_id = ?";
        sql += " ORDER BY create_time DESC LIMIT ?, ?";
        List<Map<String, Object>> list = categoryId != null
            ? jdbcTemplate.queryForList(sql, categoryId, offset, size)
            : jdbcTemplate.queryForList(sql, offset, size);
        return Result.ok(list);
    }

    @PostMapping("/shop/order")
    public Result<?> createOrder(@RequestHeader("Authorization") String token, @RequestBody Map<String, Object> body) {
        Long userId = getUserId(token);
        Long productId = Long.valueOf(body.get("productId").toString());
        int quantity = Integer.parseInt(body.getOrDefault("quantity", 1).toString());
        boolean usePoints = (boolean) body.getOrDefault("usePoints", false);

        List<Map<String, Object>> products = jdbcTemplate.queryForList("SELECT * FROM shop_product WHERE id = ?", productId);
        if (products.isEmpty()) return Result.fail("商品不存在");
        Map<String, Object> product = products.get(0);

        String orderNo = "SO" + System.currentTimeMillis();
        BigDecimal price = (BigDecimal) product.get("price");
        BigDecimal totalAmount = price.multiply(BigDecimal.valueOf(quantity));

        jdbcTemplate.update(
            "INSERT INTO shop_order (order_no, user_id, product_id, product_name, quantity, total_amount, order_status, receiver_name, receiver_phone, receiver_address, create_time, update_time) VALUES (?,?,?,?,?,?,'pending',?,?,?,NOW(),NOW())",
            orderNo, userId, productId, product.get("product_name"), quantity, totalAmount,
            body.get("receiverName"), body.get("receiverPhone"), body.get("receiverAddress"));
        return Result.ok(Map.of("orderNo", orderNo, "totalAmount", totalAmount));
    }

    // ========== 积分兑换 ==========
    @GetMapping("/points/check-in-status")
    public Result<Map<String, Object>> checkInStatus(@RequestHeader("Authorization") String token) {
        Long userId = getUserId(token);
        Long count = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM points_record WHERE user_id = ? AND action_type = 'sign_in' AND DATE(create_time) = CURDATE()", Long.class, userId);
        return Result.ok(Map.of("checkedIn", count != null && count > 0));
    }
}
