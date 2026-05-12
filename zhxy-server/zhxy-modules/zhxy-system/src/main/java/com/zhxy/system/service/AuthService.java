package com.zhxy.system.service;

import cn.hutool.core.util.StrUtil;
import cn.hutool.json.JSONObject;
import cn.hutool.json.JSONUtil;
import com.zhxy.alumni.entity.AlumniCard;
import com.zhxy.alumni.entity.AlumniStudentArchive;
import com.zhxy.alumni.entity.AlumniTeacherArchive;
import com.zhxy.alumni.entity.AlumniUser;
import com.zhxy.alumni.service.AlumniCardService;
import com.zhxy.alumni.service.AlumniStudentArchiveService;
import com.zhxy.alumni.service.AlumniTeacherArchiveService;
import com.zhxy.alumni.service.AlumniUserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final AlumniUserService alumniUserService;
    private final AlumniStudentArchiveService studentArchiveService;
    private final AlumniTeacherArchiveService teacherArchiveService;
    private final AlumniCardService cardService;

    @Transactional
    public Map<String, Object> realnameAuth(Long userId, String realnameData) {
        JSONObject data = JSONUtil.parseObj(realnameData);
        String realName = data.getStr("realName");
        String idCard = data.getStr("idCard");

        AlumniUser user = alumniUserService.getById(userId);
        if (user == null) throw new RuntimeException("用户不存在");

        user.setRealName(realName);
        user.setIdCard(idCard);
        user.setRealAuthStatus(1);
        user.setInfoCompleteness(calcCompleteness(user));
        alumniUserService.updateById(user);

        return Map.of("status", "success", "message", "实名认证通过");
    }

    /**
     * 校友卡身份认证：通过身份证号匹配校友档案，匹配成功后自动颁发校友卡并同步用户信息
     */
    @Transactional
    public Map<String, Object> identityAuth(Long userId, String identityData) {
        JSONObject data = JSONUtil.parseObj(identityData);
        String identityType = data.getStr("identityType", "student");
        // 去除空格并统一大写（身份证号末位X可能小写）
        String idCard = StrUtil.trim(data.getStr("idCard"));
        if (idCard != null) idCard = idCard.toUpperCase();

        if (StrUtil.isBlank(idCard)) {
            return Map.of("status", "failed", "message", "身份证号为必填项");
        }

        AlumniUser user = alumniUserService.getById(userId);
        if (user == null) throw new RuntimeException("用户不存在");

        if (StrUtil.isBlank(user.getPhone())) {
            return Map.of("status", "failed", "message", "请先完成手机号注册");
        }

        if ("student".equals(identityType)) {
            data.set("idCard", idCard);
            return matchStudentArchive(user, data);
        } else {
            String teacherNo = StrUtil.trim(data.getStr("teacherNo"));
            if (StrUtil.isBlank(teacherNo)) {
                return Map.of("status", "failed", "message", "工号为必填项");
            }
            data.set("teacherNo", teacherNo);
            data.set("idCard", idCard);
            return matchTeacherArchive(user, data);
        }
    }

    private Map<String, Object> matchStudentArchive(AlumniUser user, JSONObject data) {
        String idCard = data.getStr("idCard");

        log.info("校友卡认证: 用户输入 idCard=[{}]", idCard);

        // 按身份证号查找学籍档案
        List<AlumniStudentArchive> byIdCard = studentArchiveService.lambdaQuery()
                .apply("TRIM(id_card) = {0}", idCard).list();

        if (byIdCard.isEmpty()) {
            log.info("身份证号无匹配");
            return Map.of("status", "failed", "message", "未找到匹配的学籍档案，请确认身份证号正确");
        }

        if (byIdCard.size() == 1) {
            AlumniStudentArchive a = byIdCard.get(0);
            log.info("匹配成功: archiveId={}", a.getId());
            linkArchiveToUser(user, a, data);
            String cardNo = issueAlumniCard(user);
            return Map.of("status", "success", "message", "校友卡认证通过，已为您颁发电子校友卡",
                    "cardNo", cardNo);
        }

        // 多条匹配，让用户手动选择
        log.info("按身份证号找到 {} 条记录，需要手动选择", byIdCard.size());
        Map<String, Object> result = new HashMap<>();
        result.put("status", "multi_match");
        result.put("needManualSelect", true);
        result.put("message", "该身份证号对应多条学籍记录，请选择");
        result.put("candidates", byIdCard.stream().map(a -> buildArchiveMap(a)).collect(Collectors.toList()));
        return result;
    }

    private Map<String, Object> buildArchiveMap(AlumniStudentArchive a) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", a.getId());
        m.put("studentNo", a.getStudentNo());
        m.put("realName", a.getRealName());
        m.put("college", a.getCollege());
        m.put("major", a.getMajor());
        m.put("graduationYear", a.getGraduationYear());
        m.put("className", a.getClassName());
        return m;
    }

    private Map<String, Object> matchTeacherArchive(AlumniUser user, JSONObject data) {
        String teacherNo = data.getStr("teacherNo");
        String idCard = data.getStr("idCard");

        if (StrUtil.isBlank(teacherNo) || StrUtil.isBlank(idCard)) {
            return Map.of("status", "failed", "message", "工号和身份证号为必填项");
        }

        AlumniTeacherArchive archive = teacherArchiveService.lambdaQuery()
                .eq(AlumniTeacherArchive::getTeacherNo, teacherNo)
                .eq(AlumniTeacherArchive::getIdCard, idCard)
                .one();

        if (archive == null) {
            return Map.of("status", "failed", "message", "未找到匹配的教职工档案，请确认工号和身份证号正确");
        }

        // 从档案同步基础信息
        user.setTeacherNo(archive.getTeacherNo());
        user.setRealName(archive.getRealName());
        user.setGender(archive.getGender());
        user.setIdCard(archive.getIdCard());
        user.setCollege(archive.getDepartment());

        // 从表单同步扩展信息
        if (StrUtil.isNotBlank(data.getStr("company"))) user.setCompany(data.getStr("company"));
        if (StrUtil.isNotBlank(data.getStr("industry"))) user.setIndustry(data.getStr("industry"));
        if (StrUtil.isNotBlank(data.getStr("currentCity"))) user.setCurrentCity(data.getStr("currentCity"));

        user.setRealAuthStatus(1);
        user.setAlumniType("teacher");
        user.setIdentityAuthStatus(1);
        user.setInfoCompleteness(calcCompleteness(user));
        alumniUserService.updateById(user);

        // 回写档案关联
        archive.setUserId(user.getId());
        teacherArchiveService.updateById(archive);

        String cardNo = issueAlumniCard(user);
        return Map.of("status", "success", "message", "教职工认证通过，已为您颁发电子校友卡",
                "cardNo", cardNo);
    }

    @Transactional
    public Map<String, Object> classmateVerify(Long userId, String classmatesAnswer) {
        List<Long> selectedIds = JSONUtil.parseArray(classmatesAnswer).toList(Long.class);
        AlumniUser user = alumniUserService.getById(userId);
        if (user == null) throw new RuntimeException("用户不存在");

        AlumniStudentArchive userArchive = studentArchiveService.lambdaQuery()
                .eq(AlumniStudentArchive::getRealName, user.getRealName())
                .one();

        if (userArchive != null) {
            long correctCount = 0;
            for (Long id : selectedIds) {
                AlumniStudentArchive selected = studentArchiveService.getById(id);
                if (selected != null
                    && Objects.equals(selected.getClassName(), userArchive.getClassName())
                    && Objects.equals(selected.getGraduationYear(), userArchive.getGraduationYear())) {
                    correctCount++;
                }
            }
            if (correctCount >= 2) {
                user.setIdentityAuthStatus(1);
                user.setInfoCompleteness(calcCompleteness(user));
                alumniUserService.updateById(user);
                issueAlumniCard(user);
                return Map.of("status", "success", "message", "班级同学认证通过，已为您颁发电子校友卡");
            }
        }

        return Map.of("status", "failed", "message", "验证未通过，请重新尝试或进入人工审核");
    }

    @Transactional
    public Map<String, Object> manualSelectArchive(Long userId, Long archiveId, String type) {
        AlumniUser user = alumniUserService.getById(userId);
        if ("student".equals(type)) {
            AlumniStudentArchive archive = studentArchiveService.getById(archiveId);
            if (archive != null) {
                linkArchiveToUser(user, archive, JSONUtil.parseObj("{}"));
                issueAlumniCard(user);
            }
        } else {
            AlumniTeacherArchive archive = teacherArchiveService.getById(archiveId);
            if (archive != null) {
                user.setTeacherNo(archive.getTeacherNo());
                user.setIdentityAuthStatus(1);
                alumniUserService.updateById(user);
                issueAlumniCard(user);
            }
        }
        return Map.of("status", "success", "message", "认证通过，已为您颁发电子校友卡");
    }

    // ========== 内部方法 ==========

    private void linkArchiveToUser(AlumniUser user, AlumniStudentArchive archive, JSONObject formData) {
        // 从档案同步基础信息
        user.setStudentNo(archive.getStudentNo());
        user.setRealName(archive.getRealName());
        user.setGender(archive.getGender());
        user.setIdCard(archive.getIdCard());
        user.setCollege(archive.getCollege());
        user.setMajor(archive.getMajor());
        user.setEnrollmentYear(archive.getEnrollmentYear());
        user.setGraduationYear(archive.getGraduationYear());
        if (StrUtil.isNotBlank(archive.getEducationLevel())) {
            user.setEducationLevel(archive.getEducationLevel());
        }
        if (StrUtil.isNotBlank(archive.getCounselor())) {
            user.setCounselor(archive.getCounselor());
        }

        // 从表单同步扩展信息
        if (StrUtil.isNotBlank(formData.getStr("company"))) user.setCompany(formData.getStr("company"));
        if (StrUtil.isNotBlank(formData.getStr("position"))) user.setPosition(formData.getStr("position"));
        if (StrUtil.isNotBlank(formData.getStr("industry"))) user.setIndustry(formData.getStr("industry"));
        if (StrUtil.isNotBlank(formData.getStr("currentCity"))) user.setCurrentCity(formData.getStr("currentCity"));
        if (StrUtil.isNotBlank(formData.getStr("phone"))) user.setPhone(formData.getStr("phone"));

        user.setRealAuthStatus(1);
        user.setAlumniType("graduate");
        user.setIdentityAuthStatus(1);
        user.setInfoCompleteness(calcCompleteness(user));
        alumniUserService.updateById(user);

        // 回写档案关联
        archive.setUserId(user.getId());
        studentArchiveService.updateById(archive);
    }

    private String issueAlumniCard(AlumniUser user) {
        String idCard = StrUtil.nullToEmpty(user.getIdCard());
        String phone = StrUtil.nullToEmpty(user.getPhone());
        String cardNo = (idCard.length() >= 4 ? idCard.substring(0, 4) : idCard)
                + (phone.length() >= 4 ? phone.substring(phone.length() - 4) : phone)
                + String.format("%03d", user.getId() % 1000);

        AlumniCard existing = cardService.lambdaQuery().eq(AlumniCard::getUserId, user.getId()).one();
        if (existing != null) {
            // 已有校友卡（含重新注册后重置的），更新卡号和状态
            existing.setCardNo(cardNo);
            existing.setCardStatus(1);
            existing.setApplyTime(LocalDateTime.now());
            existing.setApproveTime(LocalDateTime.now());
            cardService.updateById(existing);
            log.info("校友卡已重新颁发: userId={}, cardNo={}", user.getId(), cardNo);
            return cardNo;
        }

        AlumniCard card = new AlumniCard();
        card.setUserId(user.getId());
        card.setCardNo(cardNo);
        card.setCardStatus(1); // 自动通过
        card.setApplyTime(LocalDateTime.now());
        card.setApproveTime(LocalDateTime.now());
        cardService.save(card);
        log.info("校友卡已自动颁发: userId={}, cardNo={}", user.getId(), cardNo);
        return cardNo;
    }

    private int calcCompleteness(AlumniUser user) {
        int score = 0;
        if (StrUtil.isNotBlank(user.getRealName())) score += 20;
        if (StrUtil.isNotBlank(user.getIdCard())) score += 10;
        if (StrUtil.isNotBlank(user.getPhone())) score += 15;
        if (StrUtil.isNotBlank(user.getEmail())) score += 10;
        if (StrUtil.isNotBlank(user.getCompany())) score += 15;
        if (StrUtil.isNotBlank(user.getPosition())) score += 5;
        if (StrUtil.isNotBlank(user.getCurrentCity())) score += 10;
        if (StrUtil.isNotBlank(user.getIndustry())) score += 10;
        if (user.getRealAuthStatus() != null && user.getRealAuthStatus() == 1) score += 5;
        return Math.min(score, 100);
    }
}
