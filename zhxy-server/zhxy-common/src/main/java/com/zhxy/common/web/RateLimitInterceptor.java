package com.zhxy.common.web;

import com.zhxy.common.core.Result;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
public class RateLimitInterceptor implements HandlerInterceptor {

    private static final Map<String, RateLimitEntry> COUNTERS = new ConcurrentHashMap<>();

    static {
        // 每 5 分钟清理一次过期条目
        Thread cleanup = new Thread(() -> {
            while (true) {
                try { Thread.sleep(300000); } catch (InterruptedException e) { break; }
                long now = System.currentTimeMillis();
                COUNTERS.entrySet().removeIf(e -> now - e.getValue().windowStart > e.getValue().windowMs * 2);
            }
        }, "rate-limit-cleanup");
        cleanup.setDaemon(true);
        cleanup.start();
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response,
                             Object handler) throws Exception {
        if (!(handler instanceof HandlerMethod hm)) return true;

        RateLimit annotation = hm.getMethodAnnotation(RateLimit.class);
        if (annotation == null) return true;

        String key = buildKey(request, hm);
        long now = System.currentTimeMillis();
        long windowMs = annotation.seconds() * 1000L;

        RateLimitEntry entry = COUNTERS.compute(key, (k, v) -> {
            if (v == null || now - v.windowStart > windowMs) {
                return new RateLimitEntry(now, 1, windowMs);
            }
            v.count++;
            return v;
        });

        if (entry.count > annotation.maxRequests()) {
            log.warn("请求频率超限: key={}, count={}, max={}", key, entry.count, annotation.maxRequests());
            response.setContentType("application/json;charset=UTF-8");
            response.setStatus(429);
            response.getWriter().write(new ObjectMapper().writeValueAsString(
                Result.fail(429, "请求过于频繁，请稍后再试")
            ));
            return false;
        }

        return true;
    }

    private String buildKey(HttpServletRequest request, HandlerMethod hm) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty()) ip = request.getHeader("X-Real-IP");
        if (ip == null || ip.isEmpty()) ip = request.getRemoteAddr();
        return ip + ":" + request.getMethod() + ":" + request.getRequestURI();
    }

    private static class RateLimitEntry {
        final long windowStart;
        volatile int count;
        final long windowMs;

        RateLimitEntry(long windowStart, int count, long windowMs) {
            this.windowStart = windowStart;
            this.count = count;
            this.windowMs = windowMs;
        }
    }
}
