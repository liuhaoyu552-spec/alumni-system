package com.zhxy.common.security;

import cn.hutool.core.util.StrUtil;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Date;
import java.util.Map;
import java.util.concurrent.atomic.AtomicReference;

@Data
@Component
@ConfigurationProperties(prefix = "jwt")
public class JwtUtils {
    private String secret = "";
    private long expiration = 86400000L;

    private final AtomicReference<SecretKey> cachedKey = new AtomicReference<>(null);

    private SecretKey getSigningKey() {
        SecretKey existing = cachedKey.get();
        if (existing != null) return existing;

        String keyStr = System.getenv("JWT_SECRET");
        if (StrUtil.isBlank(keyStr)) {
            keyStr = secret;
        }
        if (StrUtil.isBlank(keyStr)) {
            throw new IllegalStateException(
                "JWT签名密钥未配置。请设置环境变量 JWT_SECRET 或在 application.yml 中配置 jwt.secret。\n" +
                "生产环境必须使用固定密钥（32字符以上），否则应用重启后所有已签发 token 将失效。"
            );
        }
        byte[] keyBytes = keyStr.getBytes(StandardCharsets.UTF_8);
        if (keyBytes.length < 32) {
            throw new IllegalStateException("JWT签名密钥长度不足32字节，请使用更长的密钥（推荐64字符以上随机字符串）");
        }
        SecretKey key = Keys.hmacShaKeyFor(keyBytes);
        cachedKey.compareAndSet(null, key);
        return cachedKey.get();
    }

    public String generateToken(Long userId, String openid, Map<String, Object> claims) {
        SecretKey key = getSigningKey();
        var builder = Jwts.builder()
                .subject(String.valueOf(userId))
                .claim("openid", openid)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expiration));
        if (claims != null) {
            claims.forEach(builder::claim);
        }
        return builder.signWith(key).compact();
    }

    public Claims parseToken(String token) {
        SecretKey key = getSigningKey();
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }

    public Long getUserId(String token) {
        try {
            String subject = parseToken(token).getSubject();
            return StrUtil.isNotBlank(subject) ? Long.valueOf(subject) : null;
        } catch (Exception e) {
            return null;
        }
    }

    public String getOpenid(String token) {
        try {
            return (String) parseToken(token).get("openid");
        } catch (Exception e) {
            return null;
        }
    }

    public String getRole(String token) {
        try {
            Object role = parseToken(token).get("role");
            return role != null ? role.toString() : null;
        } catch (Exception e) {
            return null;
        }
    }

    public boolean isTokenExpired(String token) {
        try {
            return parseToken(token).getExpiration().before(new Date());
        } catch (Exception e) {
            return true;
        }
    }
}
