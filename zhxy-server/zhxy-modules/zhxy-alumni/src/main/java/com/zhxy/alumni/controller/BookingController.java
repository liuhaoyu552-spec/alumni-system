package com.zhxy.alumni.controller;

import com.zhxy.alumni.service.SchoolBookingService;
import com.zhxy.common.core.Result;
import com.zhxy.common.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/booking")
@RequiredArgsConstructor
public class BookingController {

    private final SchoolBookingService bookingService;
    private final JwtUtils jwtUtils;

    @PostMapping("/getDateList")
    public Result<List<Map<String, Object>>> getDateList() {
        return Result.ok(bookingService.getDateList());
    }

    @PostMapping("/submit")
    public Result<?> submit(@RequestHeader("Authorization") String token,
                            @RequestBody Map<String, Object> body) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        bookingService.submitBooking(userId, body);
        return Result.ok("预约已提交，等待审核");
    }

    @PostMapping("/myList")
    public Result<List<Map<String, Object>>> myList(@RequestHeader("Authorization") String token) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        return Result.ok(bookingService.getMyList(userId));
    }

    @PostMapping("/detail")
    public Result<Map<String, Object>> detail(@RequestBody Map<String, Object> body) {
        Integer id = (Integer) body.get("id");
        return Result.ok(bookingService.getDetail(id));
    }
}
