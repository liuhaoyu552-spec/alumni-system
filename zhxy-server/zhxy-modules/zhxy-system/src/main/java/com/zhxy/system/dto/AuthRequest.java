package com.zhxy.system.dto;

import lombok.Data;

@Data
public class AuthRequest {
    /** 认证类型: realname-实名 identity-身份 */
    private String authType;
    /** 校友身份类型: student/teacher */
    private String identityType;
    /** 实名认证数据 (JSON): {realName, idCard, faceImage} */
    private String realnameData;
    /** 身份认证数据 (JSON): {studentNo, realName, idCard, enrollmentYear, graduationYear, college, major} */
    private String identityData;
    /** 班级同学认证答案 (JSON): 选择的同学ID列表 */
    private String classmatesAnswer;
}
