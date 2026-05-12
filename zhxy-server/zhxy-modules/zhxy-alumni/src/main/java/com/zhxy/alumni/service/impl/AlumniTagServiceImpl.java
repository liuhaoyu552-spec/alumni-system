package com.zhxy.alumni.service.impl;

import cn.hutool.json.JSONUtil;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.zhxy.alumni.entity.AlumniTag;
import com.zhxy.alumni.entity.AlumniUser;
import com.zhxy.alumni.mapper.AlumniTagMapper;
import com.zhxy.alumni.service.AlumniTagService;
import com.zhxy.alumni.service.AlumniUserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AlumniTagServiceImpl extends ServiceImpl<AlumniTagMapper, AlumniTag> implements AlumniTagService {

    private final AlumniUserService alumniUserService;

    @Override
    public void applySmartTag(AlumniTag tag) {
        if (tag.getConditions() == null) return;
        @SuppressWarnings({"rawtypes", "unchecked"})
        List<Map<String, Object>> conditions = (List) JSONUtil.parseArray(tag.getConditions()).toList(Map.class);
        // 构建动态查询条件并标记校友
        List<AlumniUser> matched = alumniUserService.list();
        for (AlumniUser user : matched) {
            boolean allMatch = true;
            for (Map<String, Object> cond : conditions) {
                String field = (String) cond.get("field");
                String op = (String) cond.get("op");
                String value = (String) cond.get("value");
                // 简化: 仅支持等于匹配
                String fieldValue = getUserFieldValue(user, field);
                if (!value.equals(fieldValue)) {
                    allMatch = false;
                    break;
                }
            }
            if (allMatch) {
                // 为匹配的校友添加标签
                alumniUserService.addTagToUser(user.getId(), tag.getId());
            }
        }
    }

    private String getUserFieldValue(AlumniUser user, String field) {
        return switch (field) {
            case "education" -> user.getEducation();
            case "industry" -> user.getIndustry();
            case "currentCity" -> user.getCurrentCity();
            case "alumniType" -> user.getAlumniType();
            case "company" -> user.getCompany();
            default -> "";
        };
    }
}
