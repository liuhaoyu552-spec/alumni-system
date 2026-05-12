package com.zhxy.common.web;

import java.lang.annotation.*;

@Target({ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface RateLimit {
    /** 时间窗口内最大请求数 */
    int maxRequests() default 10;
    /** 时间窗口(秒) */
    int seconds() default 60;
}
