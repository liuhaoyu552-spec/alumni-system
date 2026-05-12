package com.zhxy.alumni.controller;

import cn.hutool.core.util.RandomUtil;
import com.zhxy.alumni.entity.AlumniCard;
import com.zhxy.alumni.entity.AlumniUser;
import com.zhxy.alumni.service.AlumniCardService;
import com.zhxy.alumni.service.AlumniUserService;
import com.zhxy.alumni.service.PointsService;
import com.zhxy.common.core.Result;
import com.zhxy.common.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/wx/alumni-card")
@RequiredArgsConstructor
public class AlumniCardController {

    private final AlumniCardService cardService;
    private final AlumniUserService alumniUserService;
    private final PointsService pointsService;
    private final JwtUtils jwtUtils;

    @GetMapping("/my")
    public Result<Map<String, Object>> getMyCard(@RequestHeader("Authorization") String token) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        AlumniCard card = cardService.lambdaQuery().eq(AlumniCard::getUserId, userId).one();
        if (card == null) {
            return Result.ok(Map.of("hasCard", false));
        }
        AlumniUser user = alumniUserService.getById(userId);
        Map<String, Object> result = new HashMap<>();
        result.put("hasCard", true);
        result.put("cardNo", card.getCardNo());
        result.put("cardStatus", card.getCardStatus());
        result.put("applyTime", card.getApplyTime());
        result.put("name", user != null ? user.getRealName() : "");
        result.put("avatar", user != null ? user.getAvatar() : "");
        result.put("education", user != null ? user.getEducation() : "");
        result.put("educationLevel", user != null ? user.getEducationLevel() : "");
        result.put("college", user != null ? user.getCollege() : "");
        result.put("major", user != null ? user.getMajor() : "");
        result.put("graduationYear", user != null ? user.getGraduationYear() : "");
        result.put("enrollmentYear", user != null ? user.getEnrollmentYear() : "");
        result.put("studentNo", user != null ? user.getStudentNo() : "");
        result.put("photo", card.getPhoto() != null ? card.getPhoto() : "");
        result.put("rights", Arrays.asList("校园通行", "图书馆阅览", "食堂就餐", "活动优先报名", "纪念品折扣"));
        return Result.ok(result);
    }

    @PostMapping("/upload-photo")
    public Result<Map<String, Object>> uploadPhoto(@RequestHeader("Authorization") String token,
                                                   @RequestParam("file") MultipartFile file) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        AlumniCard card = cardService.lambdaQuery().eq(AlumniCard::getUserId, userId).one();
        if (card == null) {
            return Result.fail("请先申请校友卡");
        }
        try {
            String uploadDir = System.getProperty("user.dir") + File.separator + "uploads" + File.separator + "card" + File.separator;
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            String ext = ".jpg";
            String originalName = file.getOriginalFilename();
            if (originalName != null && originalName.contains(".")) {
                ext = originalName.substring(originalName.lastIndexOf("."));
            }
            String fileName = "card_" + userId + "_" + System.currentTimeMillis() + ext;
            Path filePath = uploadPath.resolve(fileName);
            file.transferTo(filePath.toFile());

            String photoUrl = "/uploads/card/" + fileName;
            cardService.lambdaUpdate()
                    .eq(AlumniCard::getUserId, userId)
                    .set(AlumniCard::getPhoto, photoUrl)
                    .update();

            return Result.ok(Map.of("photo", photoUrl));
        } catch (IOException e) {
            return Result.fail("照片上传失败");
        }
    }

    @PostMapping("/apply")
    public Result<Map<String, Object>> applyCard(@RequestHeader("Authorization") String token) {
        Long userId = jwtUtils.getUserId(token.substring(7));
        AlumniCard existing = cardService.lambdaQuery().eq(AlumniCard::getUserId, userId).one();
        if (existing != null) {
            return Result.fail("已申请过校友卡，请勿重复申请");
        }

        AlumniUser user = alumniUserService.getById(userId);
        if (user.getIdentityAuthStatus() == null || user.getIdentityAuthStatus() != 1) {
            return Result.fail("请先完成身份认证");
        }

        AlumniCard card = new AlumniCard();
        card.setUserId(userId);
        card.setCardNo("ZXY" + RandomUtil.randomNumbers(10));
        card.setCardStatus(0); // 待审核
        card.setApplyTime(LocalDateTime.now());
        cardService.save(card);

        // 领取校友卡得积分
        pointsService.addPoints(userId, 20, "card_apply", "领取校友卡", card.getId());

        return Result.ok(Map.of("cardNo", card.getCardNo(), "status", "pending"));
    }
}
