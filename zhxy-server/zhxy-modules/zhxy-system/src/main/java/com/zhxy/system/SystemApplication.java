package com.zhxy.system;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@MapperScan({"com.zhxy.alumni.mapper", "com.zhxy.content.mapper", "com.zhxy.donate.mapper", "com.zhxy.message.mapper", "com.zhxy.system.mapper"})
@SpringBootApplication(scanBasePackages = "com.zhxy")
public class SystemApplication {
    public static void main(String[] args) {
        SpringApplication.run(SystemApplication.class, args);
    }
}
