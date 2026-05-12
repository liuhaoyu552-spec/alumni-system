package com.zhxy.alumni.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.AlumniUser;
import com.zhxy.alumni.mapper.AlumniUserMapper;
import com.zhxy.alumni.service.AlumniUserService;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AlumniUserServiceImpl extends ServiceImpl<AlumniUserMapper, AlumniUser> implements AlumniUserService {

    private final JdbcTemplate jdbcTemplate;

    public AlumniUserServiceImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void addTagToUser(Long userId, Long tagId) {
        try {
            jdbcTemplate.update(
                "INSERT IGNORE INTO alumni_user_tag (user_id, tag_id) VALUES (?, ?)", userId, tagId);
        } catch (Exception e) {
            // 忽略重复
        }
    }

    @Override
    public void removeTagFromUser(Long userId, Long tagId) {
        jdbcTemplate.update(
            "DELETE FROM alumni_user_tag WHERE user_id = ? AND tag_id = ?", userId, tagId);
    }

    @Override
    public List<Long> getUserTags(Long userId) {
        return jdbcTemplate.queryForList(
            "SELECT tag_id FROM alumni_user_tag WHERE user_id = ?", Long.class, userId);
    }
}
