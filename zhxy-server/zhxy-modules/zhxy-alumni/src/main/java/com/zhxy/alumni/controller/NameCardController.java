package com.zhxy.alumni.controller;

import cn.hutool.core.util.StrUtil;
import com.zhxy.alumni.entity.AlumniUser;
import com.zhxy.alumni.entity.UserNameCard;
import com.zhxy.alumni.mapper.UserNameCardMapper;
import com.zhxy.alumni.service.AlumniUserService;
import com.zhxy.alumni.service.PointsService;
import com.zhxy.common.core.Result;
import com.zhxy.common.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/wx/social/namecard")
@RequiredArgsConstructor
public class NameCardController {

    private final UserNameCardMapper nameCardMapper;
    private final AlumniUserService alumniUserService;
    private final PointsService pointsService;
    private final JwtUtils jwtUtils;

    @PostMapping("/exchange/{contactUserId}")
    public Result<?> exchange(@RequestHeader("Authorization") String token, @PathVariable Long contactUserId) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        if (userId.equals(contactUserId)) {
            return Result.fail("不能和自己交换名片");
        }

        // 检查是否已交换
        Long count = nameCardMapper.selectCount(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<UserNameCard>()
                .eq(UserNameCard::getUserId, userId)
                .eq(UserNameCard::getContactUserId, contactUserId));
        if (count != null && count > 0) {
            return Result.ok(Map.of("exchanged", true));
        }

        AlumniUser contact = alumniUserService.getById(contactUserId);
        if (contact == null) {
            return Result.fail("用户不存在");
        }

        UserNameCard card = new UserNameCard();
        card.setUserId(userId);
        card.setContactUserId(contactUserId);
        card.setContactName(contact.getRealName());
        card.setContactAvatar(contact.getAvatar());
        card.setContactCompany(contact.getCompany());
        card.setContactPosition(contact.getPosition());
        card.setContactPhone(contact.getPhone());
        card.setContactCollege(contact.getEducation());
        nameCardMapper.insert(card);

        // 双向交换：对方的通讯录也自动加入当前用户
        UserNameCard reverse = new UserNameCard();
        reverse.setUserId(contactUserId);
        reverse.setContactUserId(userId);
        AlumniUser me = alumniUserService.getById(userId);
        reverse.setContactName(me.getRealName());
        reverse.setContactAvatar(me.getAvatar());
        reverse.setContactCompany(me.getCompany());
        reverse.setContactPosition(me.getPosition());
        reverse.setContactPhone(me.getPhone());
        reverse.setContactCollege(me.getEducation());
        nameCardMapper.insert(reverse);

        // 积分奖励
        pointsService.addPoints(userId, 2, "namecard_exchange", "交换名片", card.getId());

        return Result.ok(Map.of("exchanged", true, "contactName", contact.getRealName()));
    }

    @GetMapping("/my")
    public Result<List<Map<String, Object>>> myCards(@RequestHeader("Authorization") String token) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        List<UserNameCard> list = nameCardMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<UserNameCard>()
                .eq(UserNameCard::getUserId, userId)
                .orderByDesc(UserNameCard::getCreateTime));

        List<Map<String, Object>> result = new ArrayList<>();
        for (UserNameCard c : list) {
            Map<String, Object> m = new HashMap<>();
            m.put("id", c.getId());
            m.put("contactUserId", c.getContactUserId());
            m.put("contactName", c.getContactName());
            m.put("contactAvatar", c.getContactAvatar());
            m.put("contactCompany", c.getContactCompany());
            m.put("contactPosition", c.getContactPosition());
            m.put("contactPhone", c.getContactPhone());
            m.put("contactCollege", c.getContactCollege());
            m.put("contactEnrollmentYear", c.getContactEnrollmentYear());
            m.put("createTime", c.getCreateTime());
            result.add(m);
        }
        return Result.ok(result);
    }

    @GetMapping("/count")
    public Result<Map<String, Object>> count(@RequestHeader("Authorization") String token) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        Long cnt = nameCardMapper.selectCount(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<UserNameCard>()
                .eq(UserNameCard::getUserId, userId));
        return Result.ok(Map.of("count", cnt != null ? cnt : 0));
    }
}
