/*
 Navicat Premium Dump SQL

 Source Server         : localhost_3306
 Source Server Type    : MySQL
 Source Server Version : 80046 (8.0.46)
 Source Host           : localhost:3306
 Source Schema         : zhxy

 Target Server Type    : MySQL
 Target Server Version : 80046 (8.0.46)
 File Encoding         : 65001

 Date: 15/05/2026 16:16:55
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for activity_info
-- ----------------------------
DROP TABLE IF EXISTS `activity_info`;
CREATE TABLE `activity_info`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '活动标题',
  `activity_type` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '活动类型',
  `cover_img` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '封面图',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '活动介绍',
  `start_time` datetime NULL DEFAULT NULL COMMENT '开始时间',
  `end_time` datetime NULL DEFAULT NULL COMMENT '结束时间',
  `signup_start_time` datetime NULL DEFAULT NULL COMMENT '报名开始时间',
  `signup_end_time` datetime NULL DEFAULT NULL COMMENT '报名截止时间',
  `address` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '活动地点',
  `longitude` decimal(10, 7) NULL DEFAULT NULL COMMENT '经度',
  `latitude` decimal(10, 7) NULL DEFAULT NULL COMMENT '纬度',
  `max_participants` int NULL DEFAULT NULL COMMENT '最大报名人数',
  `current_participants` int NULL DEFAULT 0 COMMENT '当前报名人数',
  `signup_need_audit` tinyint NULL DEFAULT 0 COMMENT '报名是否需要审核',
  `signup_fields` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '自定义报名表单字段(JSON)',
  `points` int NULL DEFAULT 0 COMMENT '参与可获得积分',
  `org_id` bigint NULL DEFAULT NULL COMMENT '所属组织ID',
  `qr_code` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '活动二维码',
  `status` tinyint NULL DEFAULT 0 COMMENT '状态: 0草稿 1发布 2取消',
  `create_by` bigint NULL DEFAULT NULL COMMENT '创建人',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_start_time`(`start_time` ASC) USING BTREE,
  INDEX `idx_org_id`(`org_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '校友活动' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of activity_info
-- ----------------------------

-- ----------------------------
-- Table structure for activity_signup
-- ----------------------------
DROP TABLE IF EXISTS `activity_signup`;
CREATE TABLE `activity_signup`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `activity_id` bigint NOT NULL COMMENT '活动ID',
  `user_id` bigint NOT NULL COMMENT '校友ID',
  `signup_data` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '报名表单数据(JSON)',
  `check_in_status` tinyint NULL DEFAULT 0 COMMENT '签到状态: 0未签到 1已签到',
  `check_in_time` datetime NULL DEFAULT NULL COMMENT '签到时间',
  `check_in_point` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '签到点',
  `qr_code` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '签到二维码',
  `signup_status` tinyint NULL DEFAULT 0 COMMENT '状态: 0待审核 1已通过 2已拒绝',
  `signup_time` datetime NULL DEFAULT NULL COMMENT '报名时间',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_activity_user`(`activity_id` ASC, `user_id` ASC) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE,
  CONSTRAINT `fk_signup_activity` FOREIGN KEY (`activity_id`) REFERENCES `activity_info` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '活动报名' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of activity_signup
-- ----------------------------

-- ----------------------------
-- Table structure for album_info
-- ----------------------------
DROP TABLE IF EXISTS `album_info`;
CREATE TABLE `album_info`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `album_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '相册名称',
  `cover_img` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '封面图',
  `album_type` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '类型: org-组织 class-班级 activity-活动',
  `relation_id` bigint NULL DEFAULT NULL COMMENT '关联ID(组织/班级/活动)',
  `photo_count` int NULL DEFAULT 0 COMMENT '照片数',
  `status` tinyint NULL DEFAULT 0 COMMENT '状态: 0待审核 1已发布',
  `create_by` bigint NULL DEFAULT NULL COMMENT '创建人',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '相册' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of album_info
-- ----------------------------
INSERT INTO `album_info` VALUES (2, 'test1', '\"D:\\zhihuijiaoshi\\测试照片集\\1.jpg\"', 'activity', 1, 1, 1, NULL, '2026-05-15 15:49:27', '2026-05-15 16:00:16', 0);
INSERT INTO `album_info` VALUES (3, 'test2', '\"D:\\zhihuijiaoshi\\测试照片集\\2.jpg\"', 'org', 2, 1, 1, NULL, '2026-05-15 15:49:54', '2026-05-15 16:00:12', 0);
INSERT INTO `album_info` VALUES (4, 'test3', '\"D:\\zhihuijiaoshi\\测试照片集\\3.jpg\"', 'class', 3, 1, 1, NULL, '2026-05-15 15:50:11', '2026-05-15 16:00:05', 0);

-- ----------------------------
-- Table structure for album_photo
-- ----------------------------
DROP TABLE IF EXISTS `album_photo`;
CREATE TABLE `album_photo`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `album_id` bigint NOT NULL COMMENT '相册ID',
  `photo_url` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '照片URL',
  `thumbnail_url` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '缩略图URL',
  `description` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '描述',
  `status` tinyint NULL DEFAULT 0 COMMENT '审核状态: 0待审核 1已通过 2已拒绝',
  `create_by` bigint NULL DEFAULT NULL COMMENT '上传人',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_album_id`(`album_id` ASC) USING BTREE,
  CONSTRAINT `fk_photo_album` FOREIGN KEY (`album_id`) REFERENCES `album_info` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '照片' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of album_photo
-- ----------------------------
INSERT INTO `album_photo` VALUES (1, 4, '/uploads/album/4/photo_1778832005839_0.jpg', '/uploads/album/4/photo_1778832005839_0.jpg', NULL, 1, NULL, '2026-05-15 16:00:06', '2026-05-15 16:00:05', 0);
INSERT INTO `album_photo` VALUES (2, 3, '/uploads/album/3/photo_1778832012437_0.jpg', '/uploads/album/3/photo_1778832012437_0.jpg', NULL, 1, NULL, '2026-05-15 16:00:12', '2026-05-15 16:00:12', 0);
INSERT INTO `album_photo` VALUES (3, 2, '/uploads/album/2/photo_1778832016874_0.jpg', '/uploads/album/2/photo_1778832016874_0.jpg', NULL, 1, NULL, '2026-05-15 16:00:17', '2026-05-15 16:00:16', 0);

-- ----------------------------
-- Table structure for alumni_card
-- ----------------------------
DROP TABLE IF EXISTS `alumni_card`;
CREATE TABLE `alumni_card`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '校友ID',
  `card_no` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '校友卡号',
  `card_status` tinyint NULL DEFAULT 0 COMMENT '状态: 0待审核 1已通过 2已拒绝',
  `card_design` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '卡面设计配置(JSON)',
  `apply_time` datetime NULL DEFAULT NULL COMMENT '申请时间',
  `approve_time` datetime NULL DEFAULT NULL COMMENT '审核时间',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  `photo` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '校友卡照片URL',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `card_no`(`card_no` ASC) USING BTREE,
  UNIQUE INDEX `uk_user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 52 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '校友卡' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of alumni_card
-- ----------------------------
INSERT INTO `alumni_card` VALUES (1, 6, '41013610', 1, NULL, '2026-05-07 23:48:53', '2026-05-07 23:48:53', '2026-05-07 23:48:53', '2026-05-08 20:53:46', 1, NULL);
INSERT INTO `alumni_card` VALUES (2, 7, '41013380', 1, NULL, '2026-05-08 13:25:30', '2026-05-08 13:25:30', '2026-05-08 13:25:30', '2026-05-08 20:53:47', 1, NULL);
INSERT INTO `alumni_card` VALUES (17, 11, '41013610011', 1, NULL, '2026-05-08 14:56:44', '2026-05-08 14:56:44', '2026-05-08 14:56:44', '2026-05-08 20:53:44', 1, NULL);
INSERT INTO `alumni_card` VALUES (18, 12, '41143610012', 1, NULL, '2026-05-08 15:43:53', '2026-05-08 15:43:53', '2026-05-08 15:43:53', '2026-05-08 20:53:48', 1, NULL);
INSERT INTO `alumni_card` VALUES (19, 14, '41013610014', 1, NULL, '2026-05-08 21:39:41', '2026-05-08 21:39:41', '2026-05-08 21:39:41', '2026-05-08 23:18:55', 1, NULL);
INSERT INTO `alumni_card` VALUES (20, 15, '41013610015', 1, NULL, '2026-05-08 23:23:36', '2026-05-08 23:23:36', '2026-05-08 23:23:36', '2026-05-09 12:55:07', 1, NULL);
INSERT INTO `alumni_card` VALUES (21, 16, '41013610016', 1, NULL, '2026-05-09 12:57:01', '2026-05-09 12:57:01', '2026-05-09 12:57:01', '2026-05-09 13:01:58', 1, NULL);
INSERT INTO `alumni_card` VALUES (22, 20, '41013610020', 1, NULL, '2026-05-09 13:22:27', '2026-05-09 13:22:27', '2026-05-09 13:22:27', '2026-05-09 20:49:34', 1, '/uploads/card/card_20_1778304167128.png');
INSERT INTO `alumni_card` VALUES (23, 21, '41013610021', 1, NULL, '2026-05-09 13:24:47', '2026-05-09 13:24:47', '2026-05-09 13:24:47', '2026-05-09 23:26:45', 1, '/uploads/card/card_21_1778304301556.png');
INSERT INTO `alumni_card` VALUES (24, 23, '41013610023', 1, NULL, '2026-05-09 23:51:51', '2026-05-09 23:51:51', '2026-05-09 23:51:51', '2026-05-09 23:55:48', 1, '/uploads/card/card_23_1778341932978.png');
INSERT INTO `alumni_card` VALUES (25, 24, '41013610024', 1, NULL, '2026-05-09 23:58:40', '2026-05-09 23:58:40', '2026-05-09 23:58:40', '2026-05-10 18:36:32', 1, '/uploads/card/card_24_1778342336114.png');
INSERT INTO `alumni_card` VALUES (26, 25, '41013610025', 1, NULL, '2026-05-10 00:17:04', '2026-05-10 00:17:04', '2026-05-10 00:17:04', '2026-05-10 18:36:33', 1, '/uploads/card/card_25_1778343437013.png');
INSERT INTO `alumni_card` VALUES (27, 26, '41013610026', 1, NULL, '2026-05-10 00:20:33', '2026-05-10 00:20:33', '2026-05-10 00:20:33', '2026-05-10 00:20:43', 0, '/uploads/card/card_26_1778343643304.png');
INSERT INTO `alumni_card` VALUES (28, 27, '41013610027', 1, NULL, '2026-05-10 00:54:04', '2026-05-10 00:54:04', '2026-05-10 00:54:04', '2026-05-10 00:54:21', 0, '/uploads/card/card_27_1778345661671.png');
INSERT INTO `alumni_card` VALUES (29, 28, '41013610028', 1, NULL, '2026-05-10 11:44:56', '2026-05-10 11:44:56', '2026-05-10 11:44:56', '2026-05-10 11:45:38', 1, '/uploads/card/card_28_1778384706858.png');
INSERT INTO `alumni_card` VALUES (37, 29, '41013610029', 1, NULL, '2026-05-10 12:14:28', '2026-05-10 12:14:28', '2026-05-10 12:14:28', '2026-05-10 12:24:54', 1, '/uploads/card/card_29_1778386480037.png');
INSERT INTO `alumni_card` VALUES (38, 30, '41013610030', 1, NULL, '2026-05-10 18:41:35', '2026-05-10 18:41:35', '2026-05-10 18:41:35', '2026-05-10 18:42:41', 1, '/uploads/card/card_30_1778409712315.png');
INSERT INTO `alumni_card` VALUES (41, 31, '41013610031', 1, NULL, '2026-05-10 19:05:04', '2026-05-13 20:46:12', '2026-05-10 19:05:04', '2026-05-13 20:46:12', 0, '/uploads/card/card_31_1778411115322.png');
INSERT INTO `alumni_card` VALUES (42, 32, '41013610032', 1, NULL, '2026-05-10 19:50:19', '2026-05-13 20:46:13', '2026-05-10 19:50:19', '2026-05-13 20:46:13', 0, '/uploads/card/card_32_1778413831018.png');
INSERT INTO `alumni_card` VALUES (43, 33, '41013610033', 1, NULL, '2026-05-10 20:05:29', '2026-05-10 20:05:29', '2026-05-10 20:05:29', '2026-05-10 20:05:39', 0, '/uploads/card/card_33_1778414739122.png');
INSERT INTO `alumni_card` VALUES (44, 34, '41143380034', 1, NULL, '2026-05-10 20:07:41', '2026-05-10 20:07:41', '2026-05-10 20:07:41', '2026-05-10 20:07:59', 0, '/uploads/card/card_34_1778414879397.png');
INSERT INTO `alumni_card` VALUES (45, 35, '41013610035', 1, NULL, '2026-05-14 20:41:36', '2026-05-14 20:41:36', '2026-05-14 20:41:36', '2026-05-14 20:41:59', 0, '/uploads/card/card_35_1778762519899.png');
INSERT INTO `alumni_card` VALUES (46, 36, 'AL00000036', 1, NULL, '2026-05-14 20:43:39', '2026-05-14 20:43:39', '2026-05-14 20:43:39', '2026-05-14 20:44:27', 1, NULL);
INSERT INTO `alumni_card` VALUES (47, 37, 'AL00000037', 1, NULL, '2026-05-14 20:44:27', '2026-05-14 20:44:27', '2026-05-14 20:44:27', '2026-05-14 20:44:27', 0, NULL);
INSERT INTO `alumni_card` VALUES (48, 38, 'AL00000038', 1, NULL, '2026-05-14 20:52:50', '2026-05-14 20:52:50', '2026-05-14 20:52:50', '2026-05-14 20:52:50', 0, NULL);
INSERT INTO `alumni_card` VALUES (49, 40, 'AL00000040', 1, NULL, '2026-05-15 12:57:41', '2026-05-15 12:57:41', '2026-05-15 12:57:41', '2026-05-15 12:57:41', 0, NULL);
INSERT INTO `alumni_card` VALUES (50, 41, 'AL00000041', 1, NULL, '2026-05-15 14:11:23', '2026-05-15 15:43:06', '2026-05-15 14:11:23', '2026-05-15 15:43:06', 0, NULL);
INSERT INTO `alumni_card` VALUES (51, 42, 'AL00000042', 1, NULL, '2026-05-15 14:26:01', '2026-05-15 15:43:05', '2026-05-15 14:26:01', '2026-05-15 15:43:05', 0, NULL);

-- ----------------------------
-- Table structure for alumni_class
-- ----------------------------
DROP TABLE IF EXISTS `alumni_class`;
CREATE TABLE `alumni_class`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `class_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '班级名称',
  `enrollment_year` int NULL DEFAULT NULL COMMENT '入学年',
  `college` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '学院',
  `major` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '专业',
  `graduation_photo` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '毕业照',
  `class_description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '班级介绍',
  `cohesion_score` int NULL DEFAULT 0 COMMENT '凝聚力值',
  `member_count` int NULL DEFAULT 0 COMMENT '成员数',
  `admin_user_id` bigint NULL DEFAULT NULL COMMENT '班级管理员',
  `status` tinyint NULL DEFAULT 0 COMMENT '状态: 0待审核 1已通过',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_college_year`(`college` ASC, `enrollment_year` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '班级空间' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of alumni_class
-- ----------------------------

-- ----------------------------
-- Table structure for alumni_enterprise
-- ----------------------------
DROP TABLE IF EXISTS `alumni_enterprise`;
CREATE TABLE `alumni_enterprise`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '校友ID',
  `enterprise_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '企业名称',
  `logo` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '企业logo',
  `industry` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '所属行业',
  `scale` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '企业规模',
  `address` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '企业地址',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '企业介绍',
  `contact_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '联系人',
  `contact_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '联系电话',
  `website` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '企业网址',
  `status` tinyint NULL DEFAULT 0 COMMENT '状态: 0待审核 1已通过 2已拒绝',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '校友企业' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of alumni_enterprise
-- ----------------------------

-- ----------------------------
-- Table structure for alumni_famous
-- ----------------------------
DROP TABLE IF EXISTS `alumni_famous`;
CREATE TABLE `alumni_famous`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '校友ID',
  `real_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '姓名',
  `avatar` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '照片',
  `title` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '头衔/称号',
  `category` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '分类: 学术/政界/商界/文艺等',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '简介',
  `achievements` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '主要成就',
  `sort` int NULL DEFAULT 0 COMMENT '排序',
  `is_show` tinyint NULL DEFAULT 1 COMMENT '是否展示',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '知名校友' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of alumni_famous
-- ----------------------------
INSERT INTO `alumni_famous` VALUES (1, 0, '刘昊雨', '', '', '其他', '', NULL, 0, 1, '2026-05-07 12:19:30', '2026-05-07 12:19:36', 1);
INSERT INTO `alumni_famous` VALUES (2, 0, '刘昊雨', '', 'test', '其他', 'heloo', NULL, 0, 1, '2026-05-07 13:33:07', '2026-05-08 12:36:24', 1);

-- ----------------------------
-- Table structure for alumni_history_department
-- ----------------------------
DROP TABLE IF EXISTS `alumni_history_department`;
CREATE TABLE `alumni_history_department`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `department_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '院系名称',
  `parent_id` bigint NULL DEFAULT 0 COMMENT '上级院系ID',
  `start_year` int NULL DEFAULT NULL COMMENT '起始年',
  `end_year` int NULL DEFAULT NULL COMMENT '结束年',
  `majors` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '包含专业(JSON数组)',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '历史院系库' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of alumni_history_department
-- ----------------------------
INSERT INTO `alumni_history_department` VALUES (1, '软件学院', 0, 2000, 2026, NULL, '2026-05-03 23:10:45', '2026-05-03 23:10:45', 0);
INSERT INTO `alumni_history_department` VALUES (2, '信息技术学院', 0, 2000, 2027, NULL, '2026-05-07 20:45:02', '2026-05-07 20:45:02', 0);

-- ----------------------------
-- Table structure for alumni_home
-- ----------------------------
DROP TABLE IF EXISTS `alumni_home`;
CREATE TABLE `alumni_home`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '名称',
  `cover_img` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '封面图',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '介绍',
  `address` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '地址',
  `longitude` decimal(10, 7) NULL DEFAULT NULL COMMENT '经度',
  `latitude` decimal(10, 7) NULL DEFAULT NULL COMMENT '纬度',
  `services` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '服务项目(JSON)',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '校友之家' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of alumni_home
-- ----------------------------

-- ----------------------------
-- Table structure for alumni_magazine
-- ----------------------------
DROP TABLE IF EXISTS `alumni_magazine`;
CREATE TABLE `alumni_magazine`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '刊名',
  `cover_img` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '封面图',
  `category_id` bigint NULL DEFAULT NULL COMMENT '分类ID',
  `pdf_url` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT 'PDF文件URL',
  `read_url` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '在线浏览URL',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '简介',
  `publish_date` date NULL DEFAULT NULL COMMENT '出版日期',
  `view_count` int NULL DEFAULT 0 COMMENT '阅读量',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '校友刊物' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of alumni_magazine
-- ----------------------------

-- ----------------------------
-- Table structure for alumni_major
-- ----------------------------
DROP TABLE IF EXISTS `alumni_major`;
CREATE TABLE `alumni_major`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `major_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '专业名称',
  `major_code` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '专业代码',
  `department_id` bigint NULL DEFAULT NULL COMMENT '所属院系ID',
  `education_level` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '学历层次',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '专业库' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of alumni_major
-- ----------------------------
INSERT INTO `alumni_major` VALUES (1, '数据科学与大数据技术专业', NULL, NULL, NULL, '2026-05-03 23:10:29', '2026-05-08 20:53:57', 1);
INSERT INTO `alumni_major` VALUES (2, '数据科学与大数据技术', NULL, 1, NULL, '2026-05-03 23:11:03', '2026-05-08 20:53:59', 1);
INSERT INTO `alumni_major` VALUES (3, '数据科学与大数据技术', NULL, 1, NULL, '2026-05-07 20:45:16', '2026-05-07 20:45:16', 0);

-- ----------------------------
-- Table structure for alumni_organization
-- ----------------------------
DROP TABLE IF EXISTS `alumni_organization`;
CREATE TABLE `alumni_organization`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `org_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '组织名称',
  `org_type` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '组织类型: 地方分会/院系分会/行业分会/兴趣社团',
  `parent_id` bigint NULL DEFAULT 0 COMMENT '上级组织ID',
  `logo` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '组织logo',
  `cover_img` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '封面图',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '组织介绍',
  `region` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '所属地区',
  `longitude` decimal(10, 7) NULL DEFAULT NULL COMMENT '经度',
  `latitude` decimal(10, 7) NULL DEFAULT NULL COMMENT '纬度',
  `member_count` int NULL DEFAULT 0 COMMENT '成员数',
  `qr_code` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '组织二维码',
  `contact_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '联系人',
  `contact_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '联系电话',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态',
  `sort` int NULL DEFAULT 0 COMMENT '排序',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_org_type`(`org_type` ASC) USING BTREE,
  INDEX `idx_region`(`region` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '校友组织' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of alumni_organization
-- ----------------------------
INSERT INTO `alumni_organization` VALUES (1, '畅游大数据社团', '兴趣社团', 0, '', '', 'hello', '河南商丘', NULL, NULL, 0, NULL, 'liuhaoyu', '17760713610', 1, 0, '2026-05-07 20:57:33', '2026-05-07 21:08:16', 1);

-- ----------------------------
-- Table structure for alumni_student_archive
-- ----------------------------
DROP TABLE IF EXISTS `alumni_student_archive`;
CREATE TABLE `alumni_student_archive`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `student_no` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '学号',
  `real_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '姓名',
  `gender` varchar(8) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '性别',
  `id_card` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '身份证号',
  `enrollment_year` int NULL DEFAULT NULL COMMENT '入学年',
  `graduation_year` int NULL DEFAULT NULL COMMENT '毕业年',
  `college` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '学院',
  `major` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '专业',
  `class_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '班级',
  `education_level` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '学历层次',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '联系电话',
  `photo_url` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '照片URL',
  `status` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '学籍状态',
  `user_id` bigint NULL DEFAULT NULL COMMENT '关联校友用户ID',
  `import_batch` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '导入批次',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  `counselor` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '辅导员',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_student_no`(`student_no` ASC) USING BTREE,
  INDEX `idx_name`(`real_name` ASC) USING BTREE,
  INDEX `idx_graduation_year`(`graduation_year` ASC) USING BTREE,
  INDEX `idx_college`(`college` ASC) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 31 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '学生档案库' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of alumni_student_archive
-- ----------------------------
INSERT INTO `alumni_student_archive` VALUES (1, '2020001', '张明', '男', '411402199803154536', 2020, 2024, '数学与统计学院', '数学与应用数学', '数学2020-1班', '本科', '13837101101', NULL, NULL, NULL, '2026-05-07T12-06-22-401Z', '2026-05-07 20:06:26', '2026-05-07 20:21:14', 1, NULL);
INSERT INTO `alumni_student_archive` VALUES (2, '2020002', '李娟', '女', '411403199905202341', 2020, 2024, '数学与统计学院', '信息与计算科学', '信计2020-1班', '本科', '13937101102', NULL, NULL, NULL, '2026-05-07T12-06-22-401Z', '2026-05-07 20:06:26', '2026-05-07 20:21:16', 1, NULL);
INSERT INTO `alumni_student_archive` VALUES (3, '2020003', '王磊', '男', '411404200001103456', 2020, 2024, '物理与电子学院', '物理学', '物理2020-1班', '本科', '13737101103', NULL, NULL, NULL, '2026-05-07T12-06-22-401Z', '2026-05-07 20:06:26', '2026-05-07 20:21:18', 1, NULL);
INSERT INTO `alumni_student_archive` VALUES (4, '2019001', '赵芳', '女', '411405199807152345', 2019, 2023, '化学化工学院', '化学', '化学2019-1班', '本科', '13637101104', NULL, NULL, NULL, '2026-05-07T12-06-22-401Z', '2026-05-07 20:06:26', '2026-05-07 20:21:19', 1, NULL);
INSERT INTO `alumni_student_archive` VALUES (5, '2019002', '刘强', '男', '411406199912013678', 2019, 2023, '化学化工学院', '应用化学', '应化2019-1班', '本科', '13537101105', NULL, NULL, NULL, '2026-05-07T12-06-22-401Z', '2026-05-07 20:06:26', '2026-05-07 20:21:21', 1, NULL);
INSERT INTO `alumni_student_archive` VALUES (6, '2021001', '陈静', '女', '411407200106123890', 2021, 2025, '外语学院', '英语', '英语2021-1班', '本科', '13437101106', NULL, NULL, NULL, '2026-05-07T12-06-22-401Z', '2026-05-07 20:06:26', '2026-05-07 20:21:06', 1, NULL);
INSERT INTO `alumni_student_archive` VALUES (7, '2021002', '周伟', '男', '411408200208154567', 2021, 2025, '计算机与信息学院', '计算机科学与技术', '计科2021-1班', '本科', '13337101107', NULL, NULL, NULL, '2026-05-07T12-06-22-401Z', '2026-05-07 20:06:26', '2026-05-07 20:21:10', 1, NULL);
INSERT INTO `alumni_student_archive` VALUES (8, '2021003', '吴丽', '女', '411409200309165678', 2021, 2025, '计算机与信息学院', '软件工程', '软工2021-1班', '本科', '13237101108', NULL, NULL, NULL, '2026-05-07T12-06-22-401Z', '2026-05-07 20:06:26', '2026-05-07 20:21:13', 1, NULL);
INSERT INTO `alumni_student_archive` VALUES (9, '2018001', '郑涛', '男', '411410199705103210', 2018, 2022, '文学院', '汉语言文学', '汉语言2018-1班', '本科', '13137101109', NULL, NULL, NULL, '2026-05-07T12-06-22-401Z', '2026-05-07 20:06:26', '2026-05-07 20:21:08', 1, NULL);
INSERT INTO `alumni_student_archive` VALUES (10, '2018002', '孙雪', '女', '411411199806114321', 2018, 2022, '文学院', '新闻学', '新闻2018-1班', '本科', '13037101110', NULL, NULL, NULL, '2026-05-07T12-06-22-401Z', '2026-05-07 20:06:26', '2026-05-07 20:20:46', 1, NULL);
INSERT INTO `alumni_student_archive` VALUES (11, '2022001', '马超', '男', '411412200304157890', 2022, 2026, '音乐学院', '音乐表演', '音乐2022-1班', '本科', '13937101111', NULL, NULL, NULL, '2026-05-07T12-06-22-401Z', '2026-05-07 20:06:26', '2026-05-07 20:20:53', 1, NULL);
INSERT INTO `alumni_student_archive` VALUES (12, '2022002', '黄婷', '女', '411413200405167901', 2022, 2026, '美术学院', '美术学', '美术2022-1班', '本科', '13837101112', NULL, NULL, NULL, '2026-05-07T12-06-22-401Z', '2026-05-07 20:06:26', '2026-05-07 20:20:54', 1, NULL);
INSERT INTO `alumni_student_archive` VALUES (13, '2023001', '钱鹏', '男', '411414200506179012', 2023, 2027, '体育学院', '体育教育', '体育2023-1班', '本科', '13737101113', NULL, NULL, NULL, '2026-05-07T12-06-22-401Z', '2026-05-07 20:06:26', '2026-05-07 20:20:50', 1, NULL);
INSERT INTO `alumni_student_archive` VALUES (14, '2023002', '蒋梅', '女', '411415200608180123', 2023, 2027, '经管学院', '工商管理', '工商2023-1班', '本科', '13637101114', NULL, NULL, NULL, '2026-05-07T12-06-22-401Z', '2026-05-07 20:06:26', '2026-05-07 20:20:51', 1, NULL);
INSERT INTO `alumni_student_archive` VALUES (15, '2017001', '韩磊', '男', '411416199606115678', 2017, 2021, '经管学院', '市场营销', '营销2017-1班', '本科', '13537101115', NULL, NULL, NULL, '2026-05-07T12-06-22-401Z', '2026-05-07 20:06:26', '2026-05-07 20:20:44', 1, NULL);
INSERT INTO `alumni_student_archive` VALUES (16, '2020001', '张明', '男', '411402199803154536', 2020, 2024, '数学与统计学院', '数学与应用数学', '数学2020-1班', '本科', '13837101101', NULL, NULL, NULL, '2026-05-07T12-21-36-183Z', '2026-05-07 20:21:36', '2026-05-07 20:21:36', 0, NULL);
INSERT INTO `alumni_student_archive` VALUES (17, '2020002', '李娟', '女', '411403199905202341', 2020, 2024, '数学与统计学院', '信息与计算科学', '信计2020-1班', '本科', '13937101102', NULL, NULL, NULL, '2026-05-07T12-21-36-183Z', '2026-05-07 20:21:36', '2026-05-07 20:21:36', 0, NULL);
INSERT INTO `alumni_student_archive` VALUES (18, '2020003', '王磊', '男', '411404200001103456', 2020, 2024, '物理与电子学院', '物理学', '物理2020-1班', '本科', '13737101103', NULL, NULL, NULL, '2026-05-07T12-21-36-183Z', '2026-05-07 20:21:36', '2026-05-07 20:21:36', 0, NULL);
INSERT INTO `alumni_student_archive` VALUES (19, '2019001', '赵芳', '女', '411405199807152345', 2019, 2023, '化学化工学院', '化学', '化学2019-1班', '本科', '13637101104', NULL, NULL, NULL, '2026-05-07T12-21-36-183Z', '2026-05-07 20:21:36', '2026-05-07 20:21:36', 0, NULL);
INSERT INTO `alumni_student_archive` VALUES (20, '2019002', '刘强', '男', '411406199912013678', 2019, 2023, '化学化工学院', '应用化学', '应化2019-1班', '本科', '13537101105', NULL, NULL, NULL, '2026-05-07T12-21-36-183Z', '2026-05-07 20:21:36', '2026-05-07 20:21:36', 0, NULL);
INSERT INTO `alumni_student_archive` VALUES (21, '2021001', '陈静', '女', '411407200106123890', 2021, 2025, '外语学院', '英语', '英语2021-1班', '本科', '13437101106', NULL, NULL, NULL, '2026-05-07T12-21-36-183Z', '2026-05-07 20:21:36', '2026-05-07 20:21:36', 0, NULL);
INSERT INTO `alumni_student_archive` VALUES (22, '2021002', '周伟', '男', '411408200208154567', 2021, 2025, '计算机与信息学院', '计算机科学与技术', '计科2021-1班', '本科', '13337101107', NULL, NULL, NULL, '2026-05-07T12-21-36-183Z', '2026-05-07 20:21:36', '2026-05-07 20:21:36', 0, NULL);
INSERT INTO `alumni_student_archive` VALUES (23, '2021003', '吴丽', '女', '411409200309165678', 2021, 2025, '计算机与信息学院', '软件工程', '软工2021-1班', '本科', '13237101108', NULL, NULL, NULL, '2026-05-07T12-21-36-183Z', '2026-05-07 20:21:36', '2026-05-07 20:21:36', 0, NULL);
INSERT INTO `alumni_student_archive` VALUES (24, '2018001', '郑涛', '男', '411410199705103210', 2018, 2022, '文学院', '汉语言文学', '汉语言2018-1班', '本科', '13137101109', NULL, NULL, NULL, '2026-05-07T12-21-36-183Z', '2026-05-07 20:21:36', '2026-05-07 20:21:36', 0, NULL);
INSERT INTO `alumni_student_archive` VALUES (25, '2018002', '孙雪', '女', '411411199806114321', 2018, 2022, '文学院', '新闻学', '新闻2018-1班', '本科', '13037101110', NULL, NULL, NULL, '2026-05-07T12-21-36-183Z', '2026-05-07 20:21:36', '2026-05-07 20:21:36', 0, NULL);
INSERT INTO `alumni_student_archive` VALUES (26, '2447103049', '刘昊煜', '男', '410185200603300198', 2024, 2028, '软件学院', '数据科学与大数据技术', '音乐2022-1班', '本科', '17760713610', NULL, NULL, 28, '2026-05-07T12-21-36-183Z', '2026-05-07 20:21:36', '2026-05-10 11:45:38', 1, '陈洋洋');
INSERT INTO `alumni_student_archive` VALUES (27, '2022002', '黄婷停', '女', '411413200405167901', 2022, 2026, '美术学院', '美术学', '美术2022-1班', '本科', '13837101112', NULL, NULL, NULL, '2026-05-07T12-21-36-183Z', '2026-05-07 20:21:36', '2026-05-07 21:46:16', 0, '');
INSERT INTO `alumni_student_archive` VALUES (28, '2447103049', '刘昊煜', '男', '410185200603300198', 2024, 2028, '软件学院', '数据科学与大数据技术', '体育2023-1班', '本科', '17760713610', NULL, NULL, 35, '2026-05-07T12-21-36-183Z', '2026-05-07 20:21:36', '2026-05-10 18:40:37', 0, '陈洋洋');
INSERT INTO `alumni_student_archive` VALUES (29, '2447103049', '刘昊煜', '男', '410185200603300197', 2023, 2028, '软件学院', '数据科学与大数据技术', '工商2023-1班', '本科', '17760713610', NULL, NULL, 11, '2026-05-07T12-21-36-183Z', '2026-05-07 20:21:36', '2026-05-08 15:35:23', 1, '陈洋洋');
INSERT INTO `alumni_student_archive` VALUES (30, '2017001', '韩磊', '男', '411416199606115678', 2017, 2021, '经管学院', '市场营销', '营销2017-1班', '本科', '13537101115', NULL, NULL, NULL, '2026-05-07T12-21-36-183Z', '2026-05-07 20:21:36', '2026-05-07 20:21:36', 0, NULL);

-- ----------------------------
-- Table structure for alumni_tag
-- ----------------------------
DROP TABLE IF EXISTS `alumni_tag`;
CREATE TABLE `alumni_tag`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `tag_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '标签名称',
  `tag_color` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT '#409EFF' COMMENT '标签颜色',
  `tag_type` tinyint NULL DEFAULT 1 COMMENT '类型: 1普通 2智能',
  `conditions` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '智能标签条件(JSON)',
  `sort` int NULL DEFAULT 0 COMMENT '排序',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '标签管理' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of alumni_tag
-- ----------------------------
INSERT INTO `alumni_tag` VALUES (1, '123', '#409EFF', 1, NULL, 0, '2026-05-02 20:19:23', '2026-05-07 20:55:51', 1);
INSERT INTO `alumni_tag` VALUES (2, '活动', '#409EFF', 1, NULL, 0, '2026-05-07 20:56:04', '2026-05-08 16:21:37', 1);

-- ----------------------------
-- Table structure for alumni_teacher_archive
-- ----------------------------
DROP TABLE IF EXISTS `alumni_teacher_archive`;
CREATE TABLE `alumni_teacher_archive`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `teacher_no` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '工号',
  `real_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '姓名',
  `gender` varchar(8) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '性别',
  `id_card` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '身份证号',
  `department` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '部门/院系',
  `position_title` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '职称',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '联系电话',
  `entry_date` date NULL DEFAULT NULL COMMENT '入职日期',
  `leave_date` date NULL DEFAULT NULL COMMENT '离职日期',
  `status` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '状态: 在职/离职',
  `user_id` bigint NULL DEFAULT NULL COMMENT '关联校友用户ID',
  `import_batch` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '导入批次',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_teacher_no`(`teacher_no` ASC) USING BTREE,
  INDEX `idx_name`(`real_name` ASC) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 46 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '教职工档案库' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of alumni_teacher_archive
-- ----------------------------
INSERT INTO `alumni_teacher_archive` VALUES (1, 'T20200001', '张明远', NULL, NULL, '数学与统计学院', '教授', '13803700101', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:27:00', '2026-05-07 21:27:23', 1);
INSERT INTO `alumni_teacher_archive` VALUES (2, 'T20200002', '李慧芳', NULL, NULL, '文学院', '副教授', '13803700102', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:27:00', '2026-05-07 21:27:25', 1);
INSERT INTO `alumni_teacher_archive` VALUES (3, 'T20200003', '王建国', NULL, NULL, '计算机与信息技术学院', '教授', '13803700103', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:27:00', '2026-05-07 21:27:26', 1);
INSERT INTO `alumni_teacher_archive` VALUES (4, 'T20200004', '陈晓华', NULL, NULL, '外国语学院', '讲师', '13803700104', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:27:00', '2026-05-07 21:27:28', 1);
INSERT INTO `alumni_teacher_archive` VALUES (5, 'T20200005', '刘志强', NULL, NULL, '物理与电气信息学院', '教授', '13803700105', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:27:00', '2026-05-07 21:27:30', 1);
INSERT INTO `alumni_teacher_archive` VALUES (6, 'T20200006', '赵雪梅', NULL, NULL, '化学化工学院', '副教授', '13803700106', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:27:00', '2026-05-07 21:39:28', 1);
INSERT INTO `alumni_teacher_archive` VALUES (7, 'T20200007', '周文博', NULL, NULL, '历史学院', '教授', '13803700107', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:27:00', '2026-05-07 21:39:27', 1);
INSERT INTO `alumni_teacher_archive` VALUES (8, 'T20200008', '孙丽琴', NULL, NULL, '音乐学院', '讲师', '13803700108', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:27:00', '2026-05-07 21:39:26', 1);
INSERT INTO `alumni_teacher_archive` VALUES (9, 'T20200009', '吴志刚', NULL, NULL, '体育学院', '副教授', '13803700109', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:27:00', '2026-05-07 21:39:25', 1);
INSERT INTO `alumni_teacher_archive` VALUES (10, 'T20200010', '郑雅琳', NULL, NULL, '美术学院', '教授', '13803700110', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:27:00', '2026-05-07 21:39:24', 1);
INSERT INTO `alumni_teacher_archive` VALUES (11, 'T20200011', '冯伟强', NULL, NULL, '教育科学学院', '副教授', '13803700111', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:27:00', '2026-05-07 21:39:22', 1);
INSERT INTO `alumni_teacher_archive` VALUES (12, 'T20200012', '何丽萍', NULL, NULL, '马克思主义学院', '讲师', '13803700112', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:27:00', '2026-05-07 21:39:21', 1);
INSERT INTO `alumni_teacher_archive` VALUES (13, 'T20200013', '唐国栋', NULL, NULL, '生物与食品学院', '教授', '13803700113', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:27:00', '2026-05-07 21:39:20', 1);
INSERT INTO `alumni_teacher_archive` VALUES (14, 'T20200014', '吕小红', NULL, NULL, '测绘与规划学院', '讲师', '13803700114', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:27:00', '2026-05-07 21:39:19', 1);
INSERT INTO `alumni_teacher_archive` VALUES (15, 'T20200015', '许志峰', NULL, NULL, '经济管理学院', '教授', '13803700115', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:27:00', '2026-05-07 21:39:17', 1);
INSERT INTO `alumni_teacher_archive` VALUES (16, 'T20200001', '张明远', NULL, NULL, '数学与统计学院', '教授', '13803700101', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:39:33', '2026-05-07 21:44:24', 1);
INSERT INTO `alumni_teacher_archive` VALUES (17, 'T20200002', '李慧芳', NULL, NULL, '文学院', '副教授', '13803700102', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:39:33', '2026-05-07 21:44:26', 1);
INSERT INTO `alumni_teacher_archive` VALUES (18, 'T20200003', '王建国', NULL, NULL, '计算机与信息技术学院', '教授', '13803700103', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:39:33', '2026-05-07 21:44:27', 1);
INSERT INTO `alumni_teacher_archive` VALUES (19, 'T20200004', '陈晓华', NULL, NULL, '外国语学院', '讲师', '13803700104', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:39:33', '2026-05-07 21:44:29', 1);
INSERT INTO `alumni_teacher_archive` VALUES (20, 'T20200005', '刘志强', NULL, NULL, '物理与电气信息学院', '教授', '13803700105', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:39:33', '2026-05-07 21:44:30', 1);
INSERT INTO `alumni_teacher_archive` VALUES (21, 'T20200006', '赵雪梅', NULL, NULL, '化学化工学院', '副教授', '13803700106', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:39:33', '2026-05-07 21:44:32', 1);
INSERT INTO `alumni_teacher_archive` VALUES (22, 'T20200007', '周文博', NULL, NULL, '历史学院', '教授', '13803700107', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:39:33', '2026-05-07 21:44:44', 1);
INSERT INTO `alumni_teacher_archive` VALUES (23, 'T20200008', '孙丽琴', NULL, NULL, '音乐学院', '讲师', '13803700108', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:39:33', '2026-05-07 21:44:43', 1);
INSERT INTO `alumni_teacher_archive` VALUES (24, 'T20200009', '吴志刚', NULL, NULL, '体育学院', '副教授', '13803700109', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:39:33', '2026-05-07 21:44:42', 1);
INSERT INTO `alumni_teacher_archive` VALUES (25, 'T20200010', '郑雅琳', NULL, NULL, '美术学院', '教授', '13803700110', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:39:33', '2026-05-07 21:44:40', 1);
INSERT INTO `alumni_teacher_archive` VALUES (26, 'T20200011', '冯伟强', NULL, NULL, '教育科学学院', '副教授', '13803700111', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:39:33', '2026-05-07 21:44:40', 1);
INSERT INTO `alumni_teacher_archive` VALUES (27, 'T20200012', '何丽萍', NULL, NULL, '马克思主义学院', '讲师', '13803700112', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:39:33', '2026-05-07 21:44:38', 1);
INSERT INTO `alumni_teacher_archive` VALUES (28, 'T20200013', '唐国栋', NULL, NULL, '生物与食品学院', '教授', '13803700113', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:39:33', '2026-05-07 21:44:37', 1);
INSERT INTO `alumni_teacher_archive` VALUES (29, 'T20200014', '吕小红', NULL, NULL, '测绘与规划学院', '讲师', '13803700114', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:39:33', '2026-05-07 21:44:36', 1);
INSERT INTO `alumni_teacher_archive` VALUES (30, 'T20200015', '许志峰', NULL, NULL, '经济管理学院', '教授', '13803700115', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:39:33', '2026-05-07 21:44:34', 1);
INSERT INTO `alumni_teacher_archive` VALUES (31, 'T20200001', '张明远', '女', '411402198503152637', '数学与统计学院', '教授', '13803700101', NULL, NULL, NULL, 34, NULL, '2026-05-07 21:44:53', '2026-05-08 20:46:02', 0);
INSERT INTO `alumni_teacher_archive` VALUES (32, 'T20200002', '李慧芳', '男', '411402197809214528', '文学院', '副教授', '13803700102', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:44:53', '2026-05-07 23:02:16', 0);
INSERT INTO `alumni_teacher_archive` VALUES (33, 'T20200003', '王建国', '男', '411402198212083019', '计算机与信息技术学院', '老师', '13803700103', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:44:53', '2026-05-07 21:46:24', 0);
INSERT INTO `alumni_teacher_archive` VALUES (34, 'T20200004', '陈晓华', '女', '411402199006174426', '外国语学院', '讲师', '13803700104', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:44:53', '2026-05-07 21:44:53', 0);
INSERT INTO `alumni_teacher_archive` VALUES (35, 'T20200005', '刘志强', '男', '411402197506303812', '物理与电气信息学院', '教授', '13803700105', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:44:53', '2026-05-07 21:44:53', 0);
INSERT INTO `alumni_teacher_archive` VALUES (36, 'T20200006', '赵雪梅', '女', '411402198707125309', '化学化工学院', '副教授', '13803700106', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:44:53', '2026-05-07 21:44:53', 0);
INSERT INTO `alumni_teacher_archive` VALUES (37, 'T20200007', '周文博', '男', '411402198103284110', '历史学院', '教授', '13803700107', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:44:53', '2026-05-07 21:44:53', 0);
INSERT INTO `alumni_teacher_archive` VALUES (38, 'T20200008', '孙丽琴', '女', '411402199209194718', '音乐学院', '讲师', '13803700108', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:44:53', '2026-05-07 21:44:53', 0);
INSERT INTO `alumni_teacher_archive` VALUES (39, 'T20200009', '吴志刚', '男', '411402197411113610', '体育学院', '副教授', '13803700109', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:44:53', '2026-05-07 21:44:53', 0);
INSERT INTO `alumni_teacher_archive` VALUES (40, 'T20200010', '郑雅琳', '女', '411402198508026515', '美术学院', '教授', '13803700110', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:44:53', '2026-05-07 21:44:53', 0);
INSERT INTO `alumni_teacher_archive` VALUES (41, 'T20200011', '冯伟强', '男', '411402197907183024', '教育科学学院', '副教授', '13803700111', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:44:53', '2026-05-07 21:44:53', 0);
INSERT INTO `alumni_teacher_archive` VALUES (42, 'T20200012', '何丽萍', '女', '411402199106142711', '马克思主义学院', '讲师', '13803700112', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:44:53', '2026-05-07 21:44:53', 0);
INSERT INTO `alumni_teacher_archive` VALUES (43, 'T20200013', '唐国栋', '男', '411402198609253914', '生物与食品学院', '教授', '13803700113', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:44:53', '2026-05-07 21:44:53', 0);
INSERT INTO `alumni_teacher_archive` VALUES (44, 'T20200014', '吕小红', '女', '411402199311184221', '测绘与规划学院', '讲师', '13803700114', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:44:53', '2026-05-07 21:44:53', 0);
INSERT INTO `alumni_teacher_archive` VALUES (45, 'T20200015', '许志峰', '男', '411402198012233804', '经济管理学院', '教授', '13803700115', NULL, NULL, NULL, NULL, NULL, '2026-05-07 21:44:53', '2026-05-07 21:44:53', 0);

-- ----------------------------
-- Table structure for alumni_user
-- ----------------------------
DROP TABLE IF EXISTS `alumni_user`;
CREATE TABLE `alumni_user`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `openid` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '微信openid',
  `unionid` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '微信unionid',
  `password` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '密码(BCrypt)',
  `real_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '真实姓名',
  `gender` varchar(8) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '性别',
  `id_card` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '身份证号',
  `student_no` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '学号',
  `teacher_no` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '工号',
  `avatar` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '头像',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '手机号',
  `email` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '邮箱',
  `wechat` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '微信号',
  `qq` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT 'QQ号',
  `birthday` date NULL DEFAULT NULL COMMENT '出生日期',
  `nation` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '民族',
  `native_place` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '籍贯',
  `political_status` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '政治面貌',
  `current_city` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '所在城市',
  `current_district` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '所在区县',
  `current_address` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '详细地址',
  `company` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '工作单位',
  `position` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '职务',
  `industry` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '行业',
  `education` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '最高学历',
  `alma_mater` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '毕业院校',
  `introduction` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '自我介绍',
  `alumni_type` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '校友类型: student-在校生 teacher-教职工 graduate-毕业生',
  `real_auth_status` tinyint NULL DEFAULT 0 COMMENT '实名认证: 0未认证 1已认证 2认证失败',
  `identity_auth_status` tinyint NULL DEFAULT 0 COMMENT '身份认证: 0未认证 1已认证 2认证失败',
  `info_completeness` int NULL DEFAULT 0 COMMENT '信息完整度百分比',
  `is_famous` tinyint NULL DEFAULT 0 COMMENT '是否知名校友',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态',
  `register_time` datetime NULL DEFAULT NULL COMMENT '注册时间',
  `last_login_time` datetime NULL DEFAULT NULL COMMENT '最后登录时间',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  `enrollment_year` int NULL DEFAULT NULL COMMENT '入学年份',
  `graduation_year` int NULL DEFAULT NULL COMMENT '毕业年份',
  `major` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '专业',
  `college` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '学院',
  `counselor` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '辅导员',
  `education_level` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '学历层次',
  `username` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '用户名',
  `nickname` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '昵称',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_openid`(`openid` ASC) USING BTREE,
  INDEX `idx_phone`(`phone` ASC) USING BTREE,
  INDEX `idx_name`(`real_name` ASC) USING BTREE,
  INDEX `idx_college`(`education` ASC) USING BTREE,
  INDEX `idx_industry`(`industry` ASC) USING BTREE,
  INDEX `idx_city`(`current_city` ASC) USING BTREE,
  INDEX `idx_identity_auth`(`identity_auth_status` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 43 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '校友用户主库' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of alumni_user
-- ----------------------------
INSERT INTO `alumni_user` VALUES (1, 'wx_0d1KFLFa16b8EL0lhjIa1KUX1q2KFLF2', 'union_0d1KFLFa16b8EL0lhjIa1KUX1q2KFLF2', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 1, 0, 0, 1, '2026-05-03 22:07:13', '2026-05-03 22:07:13', '2026-05-03 22:07:13', '2026-05-04 16:43:44', 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `alumni_user` VALUES (2, 'wx_0c1rl2100VWMiW1Msp000TyQ6n3rl21q', 'union_0c1rl2100VWMiW1Msp000TyQ6n3rl21q', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1, 1, 0, 0, 1, '2026-05-03 22:37:57', '2026-05-03 22:37:57', '2026-05-03 22:37:57', '2026-05-07 13:27:49', 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `alumni_user` VALUES (3, 'wx_test123', 'union_test123', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1, 0, 0, 0, 1, '2026-05-04 17:44:09', '2026-05-04 17:44:09', '2026-05-04 17:44:09', '2026-05-07 13:27:51', 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `alumni_user` VALUES (4, 'wx_test_auth_debug', 'union_test_auth_debug', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 2, 0, 0, 0, 1, '2026-05-04 17:51:23', '2026-05-04 17:51:23', '2026-05-04 17:51:23', '2026-05-07 13:27:53', 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `alumni_user` VALUES (5, 'dev_920972289', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 0, 0, 1, '2026-05-07 23:45:00', '2026-05-07 23:45:00', '2026-05-07 23:45:00', '2026-05-08 12:36:32', 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `alumni_user` VALUES (6, 'dev_2035294075', NULL, '$2a$10$bNJtg7r1s/xkmYLdKopcCed5quFx1TL3waHuGcvhcraXaBunwS5qq', '刘浩宇', '男', '410185200503300198', '2447103049', NULL, NULL, '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, '互联网', NULL, NULL, NULL, 'graduate', 1, 1, 85, 0, 1, '2026-05-07 23:45:00', '2026-05-07 23:45:00', '2026-05-07 23:45:00', '2026-05-08 13:33:42', 1, 2023, 2027, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '刘浩宇', NULL);
INSERT INTO `alumni_user` VALUES (7, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$3cv3tc3HlP41cmkqcNowLuR9DR9.cwhlk.pBB5P12l0tt.mYSQPt.', '刘浩宇', '男', '410185200503300198', '2447103049', NULL, NULL, '17760713616', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, '互联网', NULL, NULL, NULL, 'graduate', 1, 1, 85, 0, 1, '2026-05-08 12:36:54', '2026-05-08 12:36:54', '2026-05-08 12:36:54', '2026-05-08 13:33:39', 1, 2023, 2027, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (8, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$5qJIUiR6UXegvK0rYTXTQeT8xN3R6Us3Ad8xjNyN15ujQW0NApA9e', NULL, NULL, NULL, NULL, NULL, NULL, '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 0, 0, 1, '2026-05-08 13:39:04', '2026-05-08 13:43:35', '2026-05-08 13:39:04', '2026-05-08 14:08:48', 1, NULL, NULL, NULL, NULL, NULL, NULL, '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (9, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$wj8uEZ9UKqyyTecfp44kouacUcSgVE6hPFat8PbhZb.PnCiGJtjP2', NULL, NULL, NULL, NULL, NULL, NULL, '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 0, 0, 1, '2026-05-08 14:09:08', '2026-05-08 14:09:08', '2026-05-08 14:09:08', '2026-05-08 14:17:43', 1, NULL, NULL, NULL, NULL, NULL, NULL, '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (10, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$Q8FLrSyXF3vqr34/0j4fNOg9v/XHSFG.3gS02RhnaOMGhgy/kC7cS', NULL, NULL, NULL, NULL, NULL, NULL, '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 0, 0, 1, '2026-05-08 14:17:50', '2026-05-08 14:17:50', '2026-05-08 14:17:50', '2026-05-08 14:53:43', 1, NULL, NULL, NULL, NULL, NULL, NULL, '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (11, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$2eAfI9xVx6xa2jHl2ORo5OZWoZyQcI.zY5L2mxVtlK6Kgykw6U7tS', '刘昊煜', '男', '410185200603300197', '2447103049', NULL, NULL, '17760713610', 'liuhaoyu552@Gmail.com', NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT', NULL, NULL, NULL, 'graduate', 1, 1, 85, 0, 1, '2026-05-08 14:55:10', '2026-05-08 15:24:57', '2026-05-08 14:55:10', '2026-05-08 15:35:26', 1, 2023, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (12, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$YZpkSy6e6zydYqrmP1VcCOIa2vVU3cYd2a9zEy6A.xyNxDq4yU70m', '钱鹏', '女', '411414200506179012', '2023001', NULL, '/uploads/avatar/avatar_12_1778244147543.jpeg', '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT', NULL, NULL, NULL, 'graduate', 1, 1, 85, 0, 1, '2026-05-08 15:41:26', '2026-05-08 20:42:16', '2026-05-08 15:41:26', '2026-05-08 20:42:42', 1, 2023, 2027, '体育教育', '体育学院', NULL, '本科', '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (13, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 0, 0, 1, '2026-05-08 21:03:58', '2026-05-08 21:03:58', '2026-05-08 21:03:58', '2026-05-08 21:10:08', 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `alumni_user` VALUES (14, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$.w/l83tg.ecIj1rpu.kx5.wNtrJknSrs7IEL4qPTw0yUrW0mbqKk6', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_14_1778247502386.jpeg', '17760713610', 'liuhaoyu552@Gmail.com', NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, '教育', NULL, NULL, NULL, 'graduate', 1, 1, 85, 0, 1, '2026-05-08 21:20:21', '2026-05-08 23:16:45', '2026-05-08 21:20:21', '2026-05-08 23:18:52', 1, 2024, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (15, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$O/phbsgNuVkYsMjsuJMuW.PWbvmbjCTI/0yu2NEtpnjkYtzSuxDBy', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_15_1778255317856.jpeg', '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT', NULL, NULL, NULL, 'graduate', 1, 1, 85, 0, 1, '2026-05-08 23:21:49', '2026-05-09 12:54:33', '2026-05-08 23:21:49', '2026-05-09 12:55:02', 1, 2024, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (16, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$crRmlMxn.j67LWHTq3zBg.w14eCfkfLwU00UEn4Ux7xbKXw05j4T6', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_16_1778302544335.jpeg', '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT', NULL, NULL, NULL, 'graduate', 1, 1, 85, 0, 1, '2026-05-09 12:55:39', '2026-05-09 13:01:26', '2026-05-09 12:55:39', '2026-05-09 13:02:03', 1, 2024, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (17, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$LKFUC77tSv.4sLHgadgWSuDl4HNmhKHH9yrJFg9CYrVJk9Pfizcfm', NULL, NULL, NULL, NULL, NULL, '/uploads/avatar/avatar_17_1778302963574.jpeg', '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 0, 0, 1, '2026-05-09 13:02:31', '2026-05-09 13:06:47', '2026-05-09 13:02:31', '2026-05-09 13:07:03', 1, NULL, NULL, NULL, NULL, NULL, NULL, '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (18, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$CaM71k6dp.xHbaeTyelGsefS2QbagsyKrmXHQnk0B5MswPZbBGgWW', NULL, NULL, NULL, NULL, NULL, '/uploads/avatar/avatar_18_1778303313097.jpeg', '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 0, 0, 1, '2026-05-09 13:08:28', '2026-05-09 13:10:29', '2026-05-09 13:08:28', '2026-05-09 13:10:44', 1, NULL, NULL, NULL, NULL, NULL, NULL, '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (19, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$PdGYdsMw167GRUZ87GnL3exaGXYcJHe2FCaRRr5sCw//ZkjeTRB.i', NULL, NULL, NULL, NULL, NULL, '/uploads/avatar/avatar_19_1778303752855.jpeg', '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 0, 0, 1, '2026-05-09 13:15:48', '2026-05-09 13:15:48', '2026-05-09 13:15:48', '2026-05-09 13:20:59', 1, NULL, NULL, NULL, NULL, NULL, NULL, '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (20, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$P6tAQUVyC6/ApMz4yeUUb.k9gg04cwYPQStCldZxtpwOgodIrzD2C', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_20_1778304085910.jpeg', '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT', NULL, NULL, NULL, 'graduate', 1, 1, 85, 0, 1, '2026-05-09 13:21:21', '2026-05-09 13:21:21', '2026-05-09 13:21:21', '2026-05-09 13:23:03', 1, 2024, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (21, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$d1AHkyPMxJLuwagIf77IJ..yQhpw4iRA9DESR3Lyv9Fs/6BF/d8im', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_21_1778304229615.jpeg', '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT', NULL, NULL, NULL, 'graduate', 1, 1, 85, 0, 1, '2026-05-09 13:23:42', '2026-05-09 13:23:42', '2026-05-09 13:23:42', '2026-05-09 23:26:41', 1, 2024, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (22, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$yEcAEcbUxGQw3rpXZ/0g/eJmpPc/xDcRbcBONeBbMWfjlvnE/9Uyy', NULL, NULL, NULL, NULL, NULL, '/uploads/avatar/avatar_22_1778340453778.jpeg', '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 0, 0, 1, '2026-05-09 23:27:29', '2026-05-09 23:27:29', '2026-05-09 23:27:29', '2026-05-09 23:44:59', 1, NULL, NULL, NULL, NULL, NULL, NULL, '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (23, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$Y0159NslvcUWAtleX7oJXuoSSbVvbOKLgfIDAmWFaPao2ro7qZiae', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_23_1778341567458.jpeg', '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT互联网', NULL, NULL, NULL, 'graduate', 1, 1, 85, 0, 1, '2026-05-09 23:46:03', '2026-05-09 23:46:03', '2026-05-09 23:46:03', '2026-05-09 23:55:42', 1, 2024, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (24, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$uzvkZeq0p531qMYxCVstheCU8QyzoA/cBngcaKJPaJq3m0P5TifyC', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_24_1778342197798.jpeg', '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT', NULL, NULL, NULL, 'graduate', 1, 1, 85, 0, 1, '2026-05-09 23:56:33', '2026-05-09 23:56:33', '2026-05-09 23:56:33', '2026-05-10 00:14:28', 1, 2024, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '刘昊煜', '刘');
INSERT INTO `alumni_user` VALUES (25, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$fL4zM6h3M4lcQ9fxTC6N6.eU0jAyhcZq23dKdX2UD3VYGlfp7x292', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_25_1778343524808.png', '17698993380', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT', NULL, NULL, NULL, 'graduate', 1, 1, 85, 0, 1, '2026-05-10 00:15:51', '2026-05-10 00:18:37', '2026-05-10 00:15:51', '2026-05-10 00:19:16', 1, 2024, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '老师', NULL);
INSERT INTO `alumni_user` VALUES (26, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$QcDFIFUKR/6AQhdaYnI24OGZJzl.0igIKf6cXT3pi3ufpLA5LSAkK', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_26_1778343581617.jpeg', '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT', NULL, NULL, NULL, 'graduate', 1, 1, 85, 0, 1, '2026-05-10 00:19:38', '2026-05-10 00:19:38', '2026-05-10 00:19:38', '2026-05-10 00:29:17', 1, 2024, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (27, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$gj/T5HseqksPQlC4M7Gzvuf6DNLR7sP1E20JVGSFHNXwHVjgLvrAK', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_27_1778382372050.jpeg', '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT', NULL, NULL, NULL, 'graduate', 0, 0, 0, 0, 1, '2026-05-10 00:52:32', '2026-05-10 11:06:07', '2026-05-10 00:52:32', '2026-05-10 11:42:46', 1, 2024, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (28, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$pRmcign.8bQwN8Osq5V0queqDt26EfqGDHEGcwYqkFWGMPoW12MWO', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_28_1778384794198.png', '17698993380', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT', NULL, NULL, NULL, 'graduate', 0, 0, 0, 0, 1, '2026-05-10 11:43:38', '2026-05-10 11:45:38', '2026-05-10 11:43:38', '2026-05-10 12:12:33', 1, 2024, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '老师', NULL);
INSERT INTO `alumni_user` VALUES (29, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$j.8BlfH7R3hMnhervlH83.R5LUjxzyi1qe.4WSK/H0kNHYh3iOD5G', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_29_1778387098889.jpeg', '17698993380', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT', NULL, NULL, NULL, 'graduate', 0, 0, 0, 0, 1, '2026-05-10 12:13:03', '2026-05-10 12:24:54', '2026-05-10 12:13:03', '2026-05-10 18:36:27', 1, 2024, 2028, '体育教育', '体育学院', NULL, '本科', '老师', NULL);
INSERT INTO `alumni_user` VALUES (30, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$ukv75ujEpJDYXseOXtPktOerrm968p16uR6NKaNdQZzzgui5YBS.e', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_30_1778409766948.png', '17698993380', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT', NULL, NULL, NULL, 'graduate', 0, 0, 0, 0, 1, '2026-05-10 18:39:36', '2026-05-10 18:42:41', '2026-05-10 18:39:36', '2026-05-10 19:03:26', 1, 2024, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '老师', NULL);
INSERT INTO `alumni_user` VALUES (31, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$Rn7LWQt4/EClEwBwJEgiUOwyEjYGebWo59U/vf41XMxDBn4b.Id2K', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_31_1778411173976.png', '17698993380', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT', NULL, NULL, NULL, 'graduate', 0, 0, 0, 0, 1, '2026-05-10 19:03:51', '2026-05-10 19:06:06', '2026-05-10 19:03:51', '2026-05-10 19:45:55', 1, 2024, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '老师', NULL);
INSERT INTO `alumni_user` VALUES (32, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$.DFoTEjuWubcG1VrwfIZVurWQNoFlQJ.0rVxQoJJOtJh7egfH8yt6', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_32_1778413869028.png', '17698993380', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT', NULL, NULL, NULL, 'graduate', 0, 0, 0, 0, 1, '2026-05-10 19:49:03', '2026-05-10 19:51:01', '2026-05-10 19:49:03', '2026-05-10 20:03:53', 1, 2024, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '老师', NULL);
INSERT INTO `alumni_user` VALUES (33, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$XTkij.pur1syHOCZk0JK..Qz8La312fAl3iuXTY4F15Ovfb5n7cka', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_33_1778414668593.jpeg', '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, 'IT', NULL, NULL, NULL, 'graduate', 1, 1, 85, 0, 1, '2026-05-10 20:04:24', '2026-05-14 13:49:50', '2026-05-10 20:04:24', '2026-05-14 20:37:14', 1, 2024, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', '刘昊煜', NULL);
INSERT INTO `alumni_user` VALUES (34, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$qqpoIpXMXC/HkzPgqlg/tukHdddv34NAAZXO.EPz7Cs0wxngXfVAG', '张明远', '女', '411402198503152637', NULL, 'T20200001', '/uploads/avatar/avatar_34_1778414799643.png', '17698993380', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', NULL, '教育', NULL, NULL, NULL, 'teacher', 1, 1, 85, 0, 1, '2026-05-10 20:06:32', '2026-05-10 20:08:34', '2026-05-10 20:06:32', '2026-05-14 20:37:17', 1, NULL, NULL, NULL, '数学与统计学院', NULL, NULL, '老师', NULL);
INSERT INTO `alumni_user` VALUES (35, NULL, NULL, '$2a$10$EJsGtptF3lfLZLFMjXxcuOJm3gHY/U8AM2zyZ7s0x.1cx4W3kDLF6', '刘昊煜', '男', '410185200603300198', '2447103049', NULL, '/uploads/avatar/avatar_35_1778762403680.jpeg', '17760713610', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', '学生', 'IT', NULL, NULL, NULL, 'graduate', 2, 1, 85, 0, 1, '2026-05-14 20:39:58', '2026-05-15 16:00:55', '2026-05-14 20:39:58', '2026-05-15 15:44:49', 0, 2024, 2028, '数据科学与大数据技术', '软件学院', '陈洋洋', '本科', 'Move.', 'Move');
INSERT INTO `alumni_user` VALUES (36, NULL, NULL, NULL, '徐小坡', '1', NULL, NULL, NULL, NULL, '19836963076', '无', NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', '学生', '教育', '本科', NULL, NULL, NULL, 0, 1, 0, 0, 1, '2026-05-14 20:43:39', NULL, '2026-05-14 20:43:39', '2026-05-14 20:44:27', 1, NULL, 2028, '数据科学与大数据技术', '软件学院', NULL, NULL, NULL, NULL);
INSERT INTO `alumni_user` VALUES (37, 'oyKZG3RprRiMsDv1WHzJwfCIyKiw', NULL, '$2a$10$5W1WyMscKSgqlwBU5EmPR.MZZ1WW0lKGsKmCByMANFFQx5IWDJHWm', '徐小坡', NULL, NULL, NULL, NULL, '/uploads/avatar/avatar_37_1778762678311.png', '19836963076', NULL, NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', '学生', NULL, NULL, NULL, NULL, NULL, 2, 1, 0, 0, 1, '2026-05-14 20:44:27', '2026-05-15 16:07:09', '2026-05-14 20:44:27', '2026-05-15 15:42:51', 0, NULL, 2028, '数据科学与大数据技术', '软件学院', NULL, NULL, '徐xp', NULL);
INSERT INTO `alumni_user` VALUES (38, NULL, NULL, NULL, '张三', '1', NULL, NULL, NULL, NULL, '17698993380', '', NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', '学生', 'IT', '本科', NULL, NULL, NULL, 0, 1, 0, 0, 1, '2026-05-14 20:52:50', NULL, '2026-05-14 20:52:50', '2026-05-14 20:52:50', 0, NULL, 2028, '数学与应用数学', '数学与统计学院', NULL, NULL, NULL, NULL);
INSERT INTO `alumni_user` VALUES (39, 'dev_2111451667', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, 0, 0, 0, 1, '2026-05-14 22:57:40', '2026-05-14 22:57:40', '2026-05-14 22:57:40', '2026-05-14 22:57:40', 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO `alumni_user` VALUES (40, NULL, NULL, NULL, '李四', '1', NULL, NULL, NULL, NULL, '13592632756', '2111757994@qq.com', NULL, NULL, NULL, NULL, NULL, NULL, '商丘', NULL, NULL, '学校', '无', '教育', '本科', NULL, NULL, NULL, 0, 1, 0, 0, 1, '2026-05-15 12:57:41', NULL, '2026-05-15 12:57:41', '2026-05-15 12:57:41', 0, NULL, 2027, '数学', '数学与统计学院', NULL, NULL, NULL, NULL);
INSERT INTO `alumni_user` VALUES (41, NULL, NULL, NULL, '王五', '1', NULL, NULL, NULL, NULL, '17760713610', '', NULL, NULL, NULL, NULL, NULL, NULL, '北京', NULL, NULL, '公司', '高管', 'IT', '本科', NULL, NULL, NULL, 0, 1, 0, 0, 1, '2026-05-15 14:11:23', NULL, '2026-05-15 14:11:23', '2026-05-15 14:11:23', 0, NULL, 2026, '计算机科学与技术', '计算机科学与技术学院', NULL, NULL, NULL, NULL);
INSERT INTO `alumni_user` VALUES (42, NULL, NULL, NULL, '老六', '1', NULL, NULL, NULL, NULL, '1789456454', '', NULL, NULL, NULL, NULL, NULL, NULL, '上海', NULL, NULL, '教育', '学生', '教育', '本科', NULL, NULL, NULL, 0, 1, 0, 0, 1, '2026-05-15 14:26:01', NULL, '2026-05-15 14:26:01', '2026-05-15 14:26:01', 0, NULL, 2026, '数据科学与大数据技术', '艺术学院', NULL, NULL, NULL, NULL);

-- ----------------------------
-- Table structure for alumni_user_tag
-- ----------------------------
DROP TABLE IF EXISTS `alumni_user_tag`;
CREATE TABLE `alumni_user_tag`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `tag_id` bigint NOT NULL,
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_user_tag`(`user_id` ASC, `tag_id` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '校友标签关联' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of alumni_user_tag
-- ----------------------------

-- ----------------------------
-- Table structure for archive_correction
-- ----------------------------
DROP TABLE IF EXISTS `archive_correction`;
CREATE TABLE `archive_correction`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '申请人',
  `archive_type` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '档案类型: student/teacher',
  `archive_id` bigint NULL DEFAULT NULL COMMENT '档案ID',
  `correction_data` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '纠错数据(JSON)',
  `attachment_urls` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '证明材料(JSON数组)',
  `status` tinyint NULL DEFAULT 0 COMMENT '状态: 0待审核 1已通过 2已拒绝',
  `audit_user_id` bigint NULL DEFAULT NULL COMMENT '审核人',
  `audit_remark` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '审核备注',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '学籍纠错申请' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of archive_correction
-- ----------------------------

-- ----------------------------
-- Table structure for auth_record
-- ----------------------------
DROP TABLE IF EXISTS `auth_record`;
CREATE TABLE `auth_record`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '校友ID',
  `auth_type` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '认证类型: real_name-实名 identity-身份',
  `auth_method` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '认证方式: face-人脸 student-学籍 match teacher-教职工',
  `auth_data` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '认证提交数据(JSON)',
  `match_archive_id` bigint NULL DEFAULT NULL COMMENT '匹配到的档案ID',
  `match_score` decimal(5, 2) NULL DEFAULT NULL COMMENT '匹配分数',
  `audit_status` tinyint NULL DEFAULT 0 COMMENT '审核状态: 0待审核 1自动通过 2人工通过 3拒绝',
  `audit_user_id` bigint NULL DEFAULT NULL COMMENT '审核人',
  `audit_remark` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '审核备注',
  `audit_time` datetime NULL DEFAULT NULL COMMENT '审核时间',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '认证记录' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of auth_record
-- ----------------------------

-- ----------------------------
-- Table structure for class_member
-- ----------------------------
DROP TABLE IF EXISTS `class_member`;
CREATE TABLE `class_member`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `class_id` bigint NOT NULL COMMENT '班级ID',
  `user_id` bigint NOT NULL COMMENT '校友ID',
  `member_role` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'member' COMMENT '角色: admin-管理员 member-成员',
  `join_status` tinyint NULL DEFAULT 0 COMMENT '状态: 0待审核 1已通过 2已拒绝',
  `join_time` datetime NULL DEFAULT NULL COMMENT '加入时间',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_class_user`(`class_id` ASC, `user_id` ASC) USING BTREE,
  CONSTRAINT `fk_class_member_class` FOREIGN KEY (`class_id`) REFERENCES `alumni_class` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '班级成员' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of class_member
-- ----------------------------

-- ----------------------------
-- Table structure for class_notice
-- ----------------------------
DROP TABLE IF EXISTS `class_notice`;
CREATE TABLE `class_notice`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `class_id` bigint NOT NULL COMMENT '班级ID',
  `title` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '标题',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '内容',
  `create_by` bigint NULL DEFAULT NULL COMMENT '发布人',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '班级公告' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of class_notice
-- ----------------------------

-- ----------------------------
-- Table structure for cms_alumni_style
-- ----------------------------
DROP TABLE IF EXISTS `cms_alumni_style`;
CREATE TABLE `cms_alumni_style`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NULL DEFAULT NULL COMMENT '关联校友',
  `title` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '标题',
  `cover_img` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '封面图',
  `summary` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '摘要',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '内容',
  `view_count` int NULL DEFAULT 0 COMMENT '浏览量',
  `is_top` tinyint NULL DEFAULT 0 COMMENT '是否置顶',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态',
  `publish_time` datetime NULL DEFAULT NULL COMMENT '发布时间',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '校友风采' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of cms_alumni_style
-- ----------------------------

-- ----------------------------
-- Table structure for cms_article
-- ----------------------------
DROP TABLE IF EXISTS `cms_article`;
CREATE TABLE `cms_article`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '标题',
  `category_id` bigint NULL DEFAULT NULL COMMENT '分类ID',
  `cover_img` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '封面图',
  `summary` varchar(512) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '摘要',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '内容',
  `content_type` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'article' COMMENT '内容类型: article-图文 video-视频 audio-音频 link-链接 file-文件 ebook-电子书',
  `media_url` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '媒体文件URL',
  `source_url` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '来源URL(公众号文章等)',
  `view_count` int NULL DEFAULT 0 COMMENT '浏览量',
  `is_top` tinyint NULL DEFAULT 0 COMMENT '是否置顶',
  `status` tinyint NULL DEFAULT 0 COMMENT '状态: 0草稿 1发布',
  `publish_time` datetime NULL DEFAULT NULL COMMENT '发布时间',
  `create_by` bigint NULL DEFAULT NULL COMMENT '创建人',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_category_id`(`category_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '内容文章' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of cms_article
-- ----------------------------
INSERT INTO `cms_article` VALUES (1, '其中考试通知', NULL, '', '', 'hello', 'article', NULL, NULL, 0, 0, 1, '2026-05-11 23:12:47', NULL, '2026-05-11 23:12:47', '2026-05-11 23:12:47', 0);
INSERT INTO `cms_article` VALUES (2, 'hello', NULL, 'https://www.sqnu.edu.cn/__local/7/F6/DE/9BD9A8B568BAF515A94FE0069C4_A736C588_94B3AA.jpg', '', '校党委理论学习中心组开展树立和践行正确政绩观学习教育第一次集中研讨会议\n作者：李云霄 | 时间：2026-04-30 ｜ 浏览次数：589\n4月30日，校党委理论学习中心组在归德楼320会议室召开研讨会议，围绕树立和践行正确政绩观学习教育开展第一次集中研讨。校领导张尚字、陈向炜、何瑞强、王晓征、翟滨、刘澜涛、韩桂玲、田萍、岁有生及校党委理论学习中心组全体成员参加会议。校党委书记张尚字主持会议并讲话。\n\n会上，张尚字首先领学了《习近平关于树立和践行正确政绩观论述摘编》第四章“坚持高质量发展要成为领导政绩观的重要内容”、第五章“坚持功成不必在我、功成必定有我，以实干出政绩”部分内容。\n\n张尚字强调，一要站稳人民立场、坚持育人为本，回答好“政绩为谁而树”这个首要问题。要把办学治校的一切工作最终落到育人成效和师生满意上。二要坚持科学决策、尊重教育规律，处理好“显绩”与“潜绩”的辩证关系。要有“功成不必在我”的境界和“功成必定有我”的担当，围绕十项重点工作，一张蓝图绘到底，推动学校高质量发展。三要坚持开门教育、民生为大，用心用情解决师生急难愁盼问题。学校各级领导干部要沉下身子，深入基层一线，真心实意听取师生意见，把师生的“需求清单”转化为“履职清单”。四要坚持以上率下、学查改贯通，推动学习教育走深走实。要坚持一体推进“学查改”，把学习教育与“十五五”规划编制实施紧密结合，与申硕攻坚工作紧密结合，与深入贯彻中央八项规定精神学习教育整改紧密结合，做到两手抓、两促进，坚决防止搞“两张皮”。\n\n校纪委书记、监察专员何瑞强，副校长刘澜涛和党政办公室、统战部、学生处、科学技术处、教务处等部门主要负责同志分别围绕学习研讨主题，结合工作实际，交流了心得体会。', 'article', NULL, NULL, 0, 0, 1, '2026-05-11 23:13:53', NULL, '2026-05-11 23:13:53', '2026-05-11 23:13:53', 0);

-- ----------------------------
-- Table structure for cms_category
-- ----------------------------
DROP TABLE IF EXISTS `cms_category`;
CREATE TABLE `cms_category`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `category_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '分类名称',
  `category_code` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '分类编码',
  `parent_id` bigint NULL DEFAULT 0 COMMENT '上级分类',
  `sort` int NULL DEFAULT 0 COMMENT '排序',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `category_code`(`category_code` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '内容分类' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of cms_category
-- ----------------------------

-- ----------------------------
-- Table structure for cms_news
-- ----------------------------
DROP TABLE IF EXISTS `cms_news`;
CREATE TABLE `cms_news`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '标题',
  `cover_img` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '封面图',
  `summary` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '摘要',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '内容',
  `source_url` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '来源URL',
  `news_type` tinyint NULL DEFAULT 0 COMMENT '新闻类型: 0自建内容 1外部链接',
  `view_count` int NULL DEFAULT 0 COMMENT '浏览量',
  `is_top` tinyint NULL DEFAULT 0 COMMENT '是否置顶',
  `status` tinyint NULL DEFAULT 0 COMMENT '状态: 0草稿 1发布',
  `publish_time` datetime NULL DEFAULT NULL COMMENT '发布时间',
  `create_by` bigint NULL DEFAULT NULL COMMENT '创建人',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '新闻资讯' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of cms_news
-- ----------------------------
INSERT INTO `cms_news` VALUES (1, '新闻', 'https://www.sqnu.edu.cn/__local/7/F6/DE/9BD9A8B568BAF515A94FE0069C4_A736C588_94B3AA.jpg', '校党委理论学习中心组开展树立和践行正确政绩观学习教育第一次集中研讨会议', '4月30日，校党委理论学习中心组在归德楼320会议室召开研讨会议，围绕树立和践行正确政绩观学习教育开展第一次集中研讨。校领导张尚字、陈向炜、何瑞强、王晓征、翟滨、刘澜涛、韩桂玲、田萍、岁有生及校党委理论学习中心组全体成员参加会议。校党委书记张尚字主持会议并讲话。\n\n会上，张尚字首先领学了《习近平关于树立和践行正确政绩观论述摘编》第四章“坚持高质量发展要成为领导政绩观的重要内容”、第五章“坚持功成不必在我、功成必定有我，以实干出政绩”部分内容。\n\n张尚字强调，一要站稳人民立场、坚持育人为本，回答好“政绩为谁而树”这个首要问题。要把办学治校的一切工作最终落到育人成效和师生满意上。二要坚持科学决策、尊重教育规律，处理好“显绩”与“潜绩”的辩证关系。要有“功成不必在我”的境界和“功成必定有我”的担当，围绕十项重点工作，一张蓝图绘到底，推动学校高质量发展。三要坚持开门教育、民生为大，用心用情解决师生急难愁盼问题。学校各级领导干部要沉下身子，深入基层一线，真心实意听取师生意见，把师生的“需求清单”转化为“履职清单”。四要坚持以上率下、学查改贯通，推动学习教育走深走实。要坚持一体推进“学查改”，把学习教育与“十五五”规划编制实施紧密结合，与申硕攻坚工作紧密结合，与深入贯彻中央八项规定精神学习教育整改紧密结合，做到两手抓、两促进，坚决防止搞“两张皮”。\n\n校纪委书记、监察专员何瑞强，副校长刘澜涛和党政办公室、统战部、学生处、科学技术处、教务处等部门主要负责同志分别围绕学习研讨主题，结合工作实际，交流了心得体会。', NULL, 0, 5, 0, 1, '2026-05-11 23:37:08', NULL, '2026-05-11 23:37:08', '2026-05-12 13:19:26', 1);
INSERT INTO `cms_news` VALUES (2, '新闻2', '', '', '4月30日，校党委理论学习中心组在归德楼320会议室召开研讨会议，围绕树立和践行正确政绩观学习教育开展第一次集中研讨。校领导张尚字、陈向炜、何瑞强、王晓征、翟滨、刘澜涛、韩桂玲、田萍、岁有生及校党委理论学习中心组全体成员参加会议。校党委书记张尚字主持会议并讲话。\n\n会上，张尚字首先领学了《习近平关于树立和践行正确政绩观论述摘编》第四章“坚持高质量发展要成为领导政绩观的重要内容”、第五章“坚持功成不必在我、功成必定有我，以实干出政绩”部分内容。\n\n张尚字强调，一要站稳人民立场、坚持育人为本，回答好“政绩为谁而树”这个首要问题。要把办学治校的一切工作最终落到育人成效和师生满意上。二要坚持科学决策、尊重教育规律，处理好“显绩”与“潜绩”的辩证关系。要有“功成不必在我”的境界和“功成必定有我”的担当，围绕十项重点工作，一张蓝图绘到底，推动学校高质量发展。三要坚持开门教育、民生为大，用心用情解决师生急难愁盼问题。学校各级领导干部要沉下身子，深入基层一线，真心实意听取师生意见，把师生的“需求清单”转化为“履职清单”。四要坚持以上率下、学查改贯通，推动学习教育走深走实。要坚持一体推进“学查改”，把学习教育与“十五五”规划编制实施紧密结合，与申硕攻坚工作紧密结合，与深入贯彻中央八项规定精神学习教育整改紧密结合，做到两手抓、两促进，坚决防止搞“两张皮”。\n\n校纪委书记、监察专员何瑞强，副校长刘澜涛和党政办公室、统战部、学生处、科学技术处、教务处等部门主要负责同志分别围绕学习研讨主题，结合工作实际，交流了心得体会。', NULL, 0, 1, 0, 1, '2026-05-11 23:38:08', NULL, '2026-05-11 23:38:08', '2026-05-12 13:19:29', 1);
INSERT INTO `cms_news` VALUES (3, '', '', '', '', NULL, 0, 2, 0, 1, '2026-05-12 12:55:55', NULL, '2026-05-12 12:55:55', '2026-05-12 13:19:30', 1);
INSERT INTO `cms_news` VALUES (4, '新闻', 'https://www.sqnu.edu.cn/__local/7/F6/DE/9BD9A8B568BAF515A94FE0069C4_A736C588_94B3AA.jpg', '校党委理论学习中心组开展树立和践行正确政绩观学习教育第一次集中研讨会议', '', 'https://www.sqnu.edu.cn/info/1010/27318.htm', 1, 2, 0, 1, '2026-05-12 19:11:14', NULL, '2026-05-12 19:11:14', '2026-05-12 23:26:39', 0);

-- ----------------------------
-- Table structure for cms_notice
-- ----------------------------
DROP TABLE IF EXISTS `cms_notice`;
CREATE TABLE `cms_notice`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '标题',
  `cover_img` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '封面图',
  `summary` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '摘要',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '内容',
  `view_count` int NULL DEFAULT 0 COMMENT '浏览量',
  `is_top` tinyint NULL DEFAULT 0 COMMENT '是否置顶',
  `status` tinyint NULL DEFAULT 0 COMMENT '状态: 0草稿 1发布',
  `publish_time` datetime NULL DEFAULT NULL COMMENT '发布时间',
  `create_by` bigint NULL DEFAULT NULL COMMENT '创建人',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '通知公告' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of cms_notice
-- ----------------------------
INSERT INTO `cms_notice` VALUES (1, '考试通知！！！', '', '', '', 2, 0, 1, '2026-05-11 23:35:44', NULL, '2026-05-11 23:35:44', '2026-05-15 15:46:35', 0);

-- ----------------------------
-- Table structure for coupon_info
-- ----------------------------
DROP TABLE IF EXISTS `coupon_info`;
CREATE TABLE `coupon_info`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `coupon_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '优惠券名称',
  `coupon_type` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '类型: discount-折扣 amount-满减',
  `face_value` decimal(10, 2) NULL DEFAULT NULL COMMENT '面值',
  `threshold` decimal(10, 2) NULL DEFAULT NULL COMMENT '使用门槛',
  `total_count` int NULL DEFAULT NULL COMMENT '发行总量',
  `received_count` int NULL DEFAULT 0 COMMENT '已领取数量',
  `per_limit` int NULL DEFAULT 1 COMMENT '每人限领',
  `start_time` datetime NULL DEFAULT NULL COMMENT '有效期开始',
  `end_time` datetime NULL DEFAULT NULL COMMENT '有效期结束',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '优惠券' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of coupon_info
-- ----------------------------

-- ----------------------------
-- Table structure for donate_category
-- ----------------------------
DROP TABLE IF EXISTS `donate_category`;
CREATE TABLE `donate_category`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `category_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '分类名称',
  `parent_id` bigint NULL DEFAULT 0 COMMENT '上级分类',
  `sort` int NULL DEFAULT 0 COMMENT '排序',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '捐赠项目分类' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of donate_category
-- ----------------------------

-- ----------------------------
-- Table structure for donate_certificate
-- ----------------------------
DROP TABLE IF EXISTS `donate_certificate`;
CREATE TABLE `donate_certificate`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `donate_record_id` bigint NOT NULL COMMENT '捐赠记录ID',
  `user_id` bigint NOT NULL COMMENT '校友ID',
  `certificate_no` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '证书编号',
  `certificate_url` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '证书文件URL',
  `design_config` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '证书设计配置(JSON)',
  `issue_time` datetime NULL DEFAULT NULL COMMENT '颁发时间',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `certificate_no`(`certificate_no` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '捐赠证书' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of donate_certificate
-- ----------------------------

-- ----------------------------
-- Table structure for donate_message
-- ----------------------------
DROP TABLE IF EXISTS `donate_message`;
CREATE TABLE `donate_message`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `project_id` bigint NOT NULL COMMENT '项目ID',
  `donate_record_id` bigint NULL DEFAULT NULL COMMENT '捐赠记录ID',
  `user_id` bigint NULL DEFAULT NULL COMMENT '留言人',
  `message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '留言内容',
  `is_show` tinyint NULL DEFAULT 1 COMMENT '是否公开显示',
  `status` tinyint NULL DEFAULT 0 COMMENT '审核状态: 0待审核 1已通过',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_project_id`(`project_id` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '捐赠留言' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of donate_message
-- ----------------------------

-- ----------------------------
-- Table structure for donate_project
-- ----------------------------
DROP TABLE IF EXISTS `donate_project`;
CREATE TABLE `donate_project`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `project_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '项目名称',
  `category_id` bigint NULL DEFAULT NULL COMMENT '分类ID',
  `poster_url` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '海报图',
  `target_amount` decimal(12, 2) NULL DEFAULT NULL COMMENT '筹款目标金额',
  `raised_amount` decimal(12, 2) NULL DEFAULT 0.00 COMMENT '已筹金额',
  `donate_count` int NULL DEFAULT 0 COMMENT '捐赠人次',
  `start_time` datetime NULL DEFAULT NULL COMMENT '开始时间',
  `end_time` datetime NULL DEFAULT NULL COMMENT '结束时间',
  `can_invoice` tinyint NULL DEFAULT 0 COMMENT '是否可开发票',
  `can_together` tinyint NULL DEFAULT 1 COMMENT '是否可一起捐',
  `can_anonymous` tinyint NULL DEFAULT 1 COMMENT '是否可匿名捐赠',
  `min_amount` decimal(10, 2) NULL DEFAULT 1.00 COMMENT '最低捐赠金额',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '项目简介',
  `detail` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '项目详情',
  `story` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '捐赠故事',
  `faq` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '常见问题(JSON)',
  `donate_options` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '分档捐赠金额(JSON)',
  `form_fields` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '捐赠表单字段配置(JSON)',
  `status` tinyint NULL DEFAULT 0 COMMENT '状态: 0草稿 1进行中 2已结束',
  `sort` int NULL DEFAULT 0 COMMENT '排序',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '捐赠项目' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of donate_project
-- ----------------------------
INSERT INTO `donate_project` VALUES (1, '公益', NULL, '', 10.00, 0.00, 0, NULL, NULL, 0, 1, 1, 1.00, '是F好伐i顺丰哈', '', NULL, NULL, NULL, NULL, 0, 0, '2026-05-02 18:29:24', '2026-05-02 18:29:24', 0);

-- ----------------------------
-- Table structure for donate_record
-- ----------------------------
DROP TABLE IF EXISTS `donate_record`;
CREATE TABLE `donate_record`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `project_id` bigint NULL DEFAULT NULL COMMENT '捐赠项目ID',
  `user_id` bigint NULL DEFAULT NULL COMMENT '捐赠人校友ID',
  `donate_no` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '捐赠编号',
  `amount` decimal(10, 2) NOT NULL COMMENT '捐赠金额',
  `real_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '捐赠人姓名',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '联系电话',
  `email` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '邮箱',
  `is_anonymous` tinyint NULL DEFAULT 0 COMMENT '是否匿名',
  `form_data` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '表单数据(JSON)',
  `need_invoice` tinyint NULL DEFAULT 0 COMMENT '是否需要发票',
  `invoice_info` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '发票信息(JSON)',
  `together_id` bigint NULL DEFAULT NULL COMMENT '一起捐ID',
  `pay_method` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '支付方式',
  `pay_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '支付单号',
  `pay_status` tinyint NULL DEFAULT 0 COMMENT '支付状态: 0待支付 1已支付 2已退款',
  `pay_time` datetime NULL DEFAULT NULL COMMENT '支付时间',
  `message` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '捐赠留言',
  `certificate_id` bigint NULL DEFAULT NULL COMMENT '关联证书ID',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `donate_no`(`donate_no` ASC) USING BTREE,
  INDEX `idx_project_id`(`project_id` ASC) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_pay_time`(`pay_time` ASC) USING BTREE,
  INDEX `idx_project_pay`(`project_id` ASC, `pay_status` ASC) USING BTREE,
  CONSTRAINT `fk_record_project` FOREIGN KEY (`project_id`) REFERENCES `donate_project` (`id`) ON DELETE SET NULL ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '捐赠记录' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of donate_record
-- ----------------------------

-- ----------------------------
-- Table structure for donate_seat
-- ----------------------------
DROP TABLE IF EXISTS `donate_seat`;
CREATE TABLE `donate_seat`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `project_id` bigint NOT NULL COMMENT '项目ID',
  `seat_no` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '座位号',
  `seat_row` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '排',
  `seat_col` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '列',
  `status` tinyint NULL DEFAULT 0 COMMENT '状态: 0可选 1已选 2已锁定',
  `select_user_id` bigint NULL DEFAULT NULL COMMENT '选择人',
  `donate_record_id` bigint NULL DEFAULT NULL COMMENT '关联捐赠记录',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_seat`(`project_id` ASC, `seat_no` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '冠名捐赠座位' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of donate_seat
-- ----------------------------

-- ----------------------------
-- Table structure for donate_together
-- ----------------------------
DROP TABLE IF EXISTS `donate_together`;
CREATE TABLE `donate_together`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `project_id` bigint NOT NULL COMMENT '项目ID',
  `initiator_user_id` bigint NOT NULL COMMENT '发起人',
  `team_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '团队名称',
  `team_description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '发起说明',
  `target_amount` decimal(10, 2) NULL DEFAULT NULL COMMENT '筹款目标',
  `raised_amount` decimal(10, 2) NULL DEFAULT 0.00 COMMENT '已筹金额',
  `per_limit` decimal(10, 2) NULL DEFAULT NULL COMMENT '每人限额',
  `donate_count` int NULL DEFAULT 0 COMMENT '捐赠人次',
  `poster_url` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '专题海报',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态: 1进行中 2已结束',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_project_id`(`project_id` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '一起捐' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of donate_together
-- ----------------------------

-- ----------------------------
-- Table structure for feedback
-- ----------------------------
DROP TABLE IF EXISTS `feedback`;
CREATE TABLE `feedback`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NULL DEFAULT NULL COMMENT '反馈人',
  `category_id` bigint NULL DEFAULT NULL COMMENT '分类ID',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '反馈内容',
  `images` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '图片(JSON)',
  `reply_content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '回复内容',
  `reply_user_id` bigint NULL DEFAULT NULL COMMENT '回复人',
  `reply_time` datetime NULL DEFAULT NULL COMMENT '回复时间',
  `status` tinyint NULL DEFAULT 0 COMMENT '状态: 0待处理 1已回复 2已关闭',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '意见反馈' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of feedback
-- ----------------------------
INSERT INTO `feedback` VALUES (1, 2, NULL, 'helloword!', '[]', 'hello\n', NULL, '2026-05-07 11:47:32', 1, '2026-05-03 23:06:50', '2026-05-07 11:47:32', 0);

-- ----------------------------
-- Table structure for lottery_activity
-- ----------------------------
DROP TABLE IF EXISTS `lottery_activity`;
CREATE TABLE `lottery_activity`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `activity_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '活动名称',
  `start_time` datetime NULL DEFAULT NULL COMMENT '开始时间',
  `end_time` datetime NULL DEFAULT NULL COMMENT '结束时间',
  `per_day_limit` int NULL DEFAULT 1 COMMENT '每人每天参与次数',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '活动说明',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '抽奖活动' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of lottery_activity
-- ----------------------------

-- ----------------------------
-- Table structure for lottery_prize
-- ----------------------------
DROP TABLE IF EXISTS `lottery_prize`;
CREATE TABLE `lottery_prize`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `activity_id` bigint NOT NULL COMMENT '活动ID',
  `prize_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '奖品名称',
  `prize_image` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '奖品图片',
  `prize_type` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '类型: coupon-优惠券 product-商品 points-积分',
  `prize_value` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '奖品值(JSON)',
  `probability` decimal(5, 4) NULL DEFAULT NULL COMMENT '中奖概率',
  `total_count` int NULL DEFAULT NULL COMMENT '总数',
  `remain_count` int NULL DEFAULT NULL COMMENT '剩余数量',
  `sort` int NULL DEFAULT 0 COMMENT '排序',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '抽奖奖品' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of lottery_prize
-- ----------------------------

-- ----------------------------
-- Table structure for lottery_win_record
-- ----------------------------
DROP TABLE IF EXISTS `lottery_win_record`;
CREATE TABLE `lottery_win_record`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `activity_id` bigint NOT NULL COMMENT '活动ID',
  `prize_id` bigint NOT NULL COMMENT '奖品ID',
  `user_id` bigint NOT NULL COMMENT '中奖用户',
  `verify_code` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '核销码',
  `prize_status` tinyint NULL DEFAULT 0 COMMENT '状态: 0待领取 1已领取 2已核销 3已过期',
  `verify_time` datetime NULL DEFAULT NULL COMMENT '核销时间',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '中奖记录' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of lottery_win_record
-- ----------------------------

-- ----------------------------
-- Table structure for msg_email_log
-- ----------------------------
DROP TABLE IF EXISTS `msg_email_log`;
CREATE TABLE `msg_email_log`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `template_id` bigint NULL DEFAULT NULL COMMENT '模板ID',
  `to_email` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '接收邮箱',
  `subject` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '邮件主题',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '邮件内容',
  `send_status` tinyint NULL DEFAULT 0 COMMENT '发送状态: 0待发送 1已发送 2发送失败',
  `send_time` datetime NULL DEFAULT NULL COMMENT '发送时间',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '邮件发送记录' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of msg_email_log
-- ----------------------------

-- ----------------------------
-- Table structure for msg_email_template
-- ----------------------------
DROP TABLE IF EXISTS `msg_email_template`;
CREATE TABLE `msg_email_template`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `template_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '模板名称',
  `subject` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '邮件主题',
  `template_content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '模板内容(HTML)',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '邮件模板' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of msg_email_template
-- ----------------------------

-- ----------------------------
-- Table structure for msg_sms_log
-- ----------------------------
DROP TABLE IF EXISTS `msg_sms_log`;
CREATE TABLE `msg_sms_log`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `template_id` bigint NULL DEFAULT NULL COMMENT '模板ID',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '接收手机号',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '发送内容',
  `send_status` tinyint NULL DEFAULT 0 COMMENT '发送状态: 0待发送 1已发送 2发送失败',
  `send_result` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '发送结果',
  `send_time` datetime NULL DEFAULT NULL COMMENT '发送时间',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '短信发送记录' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of msg_sms_log
-- ----------------------------
INSERT INTO `msg_sms_log` VALUES (1, NULL, '17760713610', '你好', 1, '模拟发送成功', '2026-05-02 18:29:52', '2026-05-02 18:29:52', '2026-05-02 18:29:52', 0);
INSERT INTO `msg_sms_log` VALUES (2, NULL, '17698993380', '你好', 1, '模拟发送成功', '2026-05-02 18:29:52', '2026-05-02 18:29:52', '2026-05-02 18:29:52', 0);
INSERT INTO `msg_sms_log` VALUES (3, NULL, '17760713610', 'sfFaF', 0, '发送失败', '2026-05-02 21:49:01', '2026-05-02 21:49:01', '2026-05-02 21:49:01', 0);
INSERT INTO `msg_sms_log` VALUES (4, NULL, '17760713610', 'sfFaF', 0, '发送失败', '2026-05-02 21:49:01', '2026-05-02 21:49:01', '2026-05-02 21:49:01', 0);
INSERT INTO `msg_sms_log` VALUES (5, NULL, '17760713610', 'j绝对是积分', 0, '发送失败', '2026-05-02 21:49:14', '2026-05-02 21:49:14', '2026-05-02 21:49:14', 0);

-- ----------------------------
-- Table structure for msg_sms_template
-- ----------------------------
DROP TABLE IF EXISTS `msg_sms_template`;
CREATE TABLE `msg_sms_template`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `template_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '模板名称',
  `template_code` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '第三方模板编码',
  `template_content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '模板内容',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '短信模板' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of msg_sms_template
-- ----------------------------
INSERT INTO `msg_sms_template` VALUES (1, 'test', '', '', 1, '2026-05-02 21:48:36', '2026-05-02 21:48:36', 0);

-- ----------------------------
-- Table structure for msg_wx_notify
-- ----------------------------
DROP TABLE IF EXISTS `msg_wx_notify`;
CREATE TABLE `msg_wx_notify`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '接收用户',
  `openid` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '接收人openid',
  `notify_type` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '通知类型',
  `title` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '通知标题',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '通知内容',
  `jump_path` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '跳转小程序路径',
  `read_status` tinyint NULL DEFAULT 0 COMMENT '阅读状态: 0未读 1已读',
  `send_time` datetime NULL DEFAULT NULL COMMENT '发送时间',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '微信消息通知' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of msg_wx_notify
-- ----------------------------

-- ----------------------------
-- Table structure for mutual_help
-- ----------------------------
DROP TABLE IF EXISTS `mutual_help`;
CREATE TABLE `mutual_help`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '发布人',
  `title` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '标题',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '内容',
  `help_type` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '互助类型',
  `contact_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '联系电话',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态: 1进行中 2已解决 3已关闭',
  `view_count` int NULL DEFAULT 0 COMMENT '浏览次数',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '校友互助' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of mutual_help
-- ----------------------------

-- ----------------------------
-- Table structure for online_form
-- ----------------------------
DROP TABLE IF EXISTS `online_form`;
CREATE TABLE `online_form`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `form_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '表单名称',
  `form_description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '表单说明',
  `form_fields` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '表单字段配置(JSON)',
  `need_audit` tinyint NULL DEFAULT 0 COMMENT '是否需要审核',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '在线表单' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of online_form
-- ----------------------------

-- ----------------------------
-- Table structure for online_form_data
-- ----------------------------
DROP TABLE IF EXISTS `online_form_data`;
CREATE TABLE `online_form_data`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `form_id` bigint NOT NULL COMMENT '表单ID',
  `user_id` bigint NULL DEFAULT NULL COMMENT '提交人',
  `form_data` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '提交数据(JSON)',
  `status` tinyint NULL DEFAULT 0 COMMENT '状态: 0待审核 1已通过',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_form_id`(`form_id` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '在线表单数据' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of online_form_data
-- ----------------------------

-- ----------------------------
-- Table structure for org_member
-- ----------------------------
DROP TABLE IF EXISTS `org_member`;
CREATE TABLE `org_member`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `org_id` bigint NOT NULL COMMENT '组织ID',
  `user_id` bigint NOT NULL COMMENT '校友ID',
  `member_role` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'member' COMMENT '角色: admin-管理员 member-成员',
  `join_status` tinyint NULL DEFAULT 0 COMMENT '状态: 0待审核 1已通过 2已拒绝',
  `join_reason` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '加入理由',
  `join_time` datetime NULL DEFAULT NULL COMMENT '加入时间',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_org_user`(`org_id` ASC, `user_id` ASC) USING BTREE,
  CONSTRAINT `fk_org_member_org` FOREIGN KEY (`org_id`) REFERENCES `alumni_organization` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '组织成员' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of org_member
-- ----------------------------

-- ----------------------------
-- Table structure for points_record
-- ----------------------------
DROP TABLE IF EXISTS `points_record`;
CREATE TABLE `points_record`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '校友ID',
  `points` int NOT NULL COMMENT '积分值(正为获得,负为消费)',
  `action_type` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '行为类型: sign_in-签到 info_complete-完善信息 activity-参与活动 exchange-兑换',
  `description` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '说明',
  `relation_id` bigint NULL DEFAULT NULL COMMENT '关联业务ID',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '积分记录' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of points_record
-- ----------------------------
INSERT INTO `points_record` VALUES (1, 33, 2, 'namecard_exchange', '交换名片', 1, '2026-05-10 20:51:38', '2026-05-10 20:51:38', 0);

-- ----------------------------
-- Table structure for school_booking
-- ----------------------------
DROP TABLE IF EXISTS `school_booking`;
CREATE TABLE `school_booking`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '校友ID',
  `booking_date` char(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '返校日期',
  `name` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '姓名',
  `phone` char(11) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '手机号',
  `id_card` char(18) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '身份证号',
  `in_time` char(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '入校时间',
  `out_time` char(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '离校时间',
  `college` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '学院',
  `graduation_year` char(4) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '毕业年份',
  `in_type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '进校方式',
  `remark` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NULL DEFAULT NULL COMMENT '备注',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态 1待审核 2通过 3驳回',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0 COMMENT '逻辑删除',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '返校预约表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of school_booking
-- ----------------------------
INSERT INTO `school_booking` VALUES (1, 21, '2026-05-10', '刘昊煜', '17760713610', '410185200603300198', '2026-05-10', '2026-05-11', '软件学院', '2028', '步行', '参观校园', 3, '2026-05-09 20:49:04', 1);
INSERT INTO `school_booking` VALUES (2, 21, '2026-05-09', '刘昊煜', '17760713610', '410185200603300198', '2026-05-09', '2026-05-10', '软件学院', '2028', '步行', '发给采购', 2, '2026-05-09 20:59:06', 1);
INSERT INTO `school_booking` VALUES (3, 21, '2026-05-09', '刘昊煜', '17760713610', '410185200503300198', '2026-05-09', '2026-05-09', '软件学院', '2028', '自驾', '经济', 2, '2026-05-09 21:10:19', 1);
INSERT INTO `school_booking` VALUES (4, 21, '2026-05-24', '刘昊煜', '17760713610', '410185200603300198', '2026-05-24', '2026-05-25', '软件学院', '2028', '步行', '参观校园', 2, '2026-05-09 21:35:37', 0);
INSERT INTO `school_booking` VALUES (5, 27, '2026-05-10', '刘昊煜', '17760713610', '410185200603300198', '2026-05-10', '2026-05-10', '软件学院', '2028', '自驾', '111', 2, '2026-05-10 00:55:15', 0);

-- ----------------------------
-- Table structure for school_booking_companion
-- ----------------------------
DROP TABLE IF EXISTS `school_booking_companion`;
CREATE TABLE `school_booking_companion`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `booking_id` int NOT NULL COMMENT '预约ID',
  `name` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '姓名',
  `id_card` char(18) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '身份证号',
  `relation` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT '与校友关系',
  `deleted` tinyint NULL DEFAULT 0 COMMENT '逻辑删除',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_booking_id`(`booking_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci COMMENT = '随行人员表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of school_booking_companion
-- ----------------------------
INSERT INTO `school_booking_companion` VALUES (1, 1, '杨某某', '410185200503300198', '家人', 0);
INSERT INTO `school_booking_companion` VALUES (2, 3, '杨某', '123456789123456789', '家人', 0);
INSERT INTO `school_booking_companion` VALUES (3, 4, '杨某', '123456789123456789', '家人', 0);

-- ----------------------------
-- Table structure for shop_category
-- ----------------------------
DROP TABLE IF EXISTS `shop_category`;
CREATE TABLE `shop_category`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `category_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '分类名称',
  `parent_id` bigint NULL DEFAULT 0 COMMENT '上级分类',
  `icon` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '图标',
  `sort` int NULL DEFAULT 0 COMMENT '排序',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '商品分类' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of shop_category
-- ----------------------------

-- ----------------------------
-- Table structure for shop_order
-- ----------------------------
DROP TABLE IF EXISTS `shop_order`;
CREATE TABLE `shop_order`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `order_no` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '订单号',
  `user_id` bigint NOT NULL COMMENT '购买用户',
  `product_id` bigint NOT NULL COMMENT '商品ID',
  `product_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '商品名称',
  `quantity` int NULL DEFAULT 1 COMMENT '数量',
  `total_amount` decimal(10, 2) NULL DEFAULT NULL COMMENT '总金额',
  `points_used` int NULL DEFAULT 0 COMMENT '使用积分',
  `pay_method` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '支付方式',
  `pay_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '支付单号',
  `order_status` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'pending' COMMENT '订单状态: pending-待支付 paid-已支付 shipped-已发货 completed-已完成 cancelled-已取消 refunding-退款中 refunded-已退款',
  `receiver_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '收货人',
  `receiver_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '收货电话',
  `receiver_address` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '收货地址',
  `express_company` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '快递公司',
  `express_no` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '快递单号',
  `pay_time` datetime NULL DEFAULT NULL COMMENT '支付时间',
  `ship_time` datetime NULL DEFAULT NULL COMMENT '发货时间',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `order_no`(`order_no` ASC) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '订单' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of shop_order
-- ----------------------------

-- ----------------------------
-- Table structure for shop_product
-- ----------------------------
DROP TABLE IF EXISTS `shop_product`;
CREATE TABLE `shop_product`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `product_name` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '商品名称',
  `category_id` bigint NULL DEFAULT NULL COMMENT '分类ID',
  `cover_img` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '封面图',
  `images` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '商品图片(JSON)',
  `price` decimal(10, 2) NOT NULL COMMENT '价格',
  `points_price` int NULL DEFAULT 0 COMMENT '积分兑换所需积分',
  `stock` int NULL DEFAULT 0 COMMENT '库存',
  `sales` int NULL DEFAULT 0 COMMENT '销量',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '商品描述',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态: 1上架 0下架',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '纪念品商品' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of shop_product
-- ----------------------------

-- ----------------------------
-- Table structure for square_comment
-- ----------------------------
DROP TABLE IF EXISTS `square_comment`;
CREATE TABLE `square_comment`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `post_id` bigint NOT NULL COMMENT '帖子ID',
  `user_id` bigint NOT NULL COMMENT '评论人',
  `parent_id` bigint NULL DEFAULT 0 COMMENT '父评论ID',
  `reply_to_user_id` bigint NULL DEFAULT NULL COMMENT '回复目标用户',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '评论内容',
  `status` tinyint NULL DEFAULT 0 COMMENT '状态: 0待审核 1已发布 2已拒绝',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_post_id`(`post_id` ASC) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE,
  CONSTRAINT `fk_comment_post` FOREIGN KEY (`post_id`) REFERENCES `square_post` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '帖子评论' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of square_comment
-- ----------------------------
INSERT INTO `square_comment` VALUES (1, 1, 2, 0, NULL, 'hello!', 0, '2026-05-03 23:07:13', '2026-05-03 23:07:13', 0);

-- ----------------------------
-- Table structure for square_like
-- ----------------------------
DROP TABLE IF EXISTS `square_like`;
CREATE TABLE `square_like`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `post_id` bigint NOT NULL,
  `user_id` bigint NOT NULL,
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0 COMMENT '閫昏緫鍒犻櫎',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_post_user`(`post_id` ASC, `user_id` ASC) USING BTREE,
  INDEX `idx_post_id`(`post_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '帖子点赞' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of square_like
-- ----------------------------
INSERT INTO `square_like` VALUES (1, 1, 2, '2026-05-03 23:07:07', 0);
INSERT INTO `square_like` VALUES (2, 2, 2, '2026-05-03 23:12:46', 0);

-- ----------------------------
-- Table structure for square_post
-- ----------------------------
DROP TABLE IF EXISTS `square_post`;
CREATE TABLE `square_post`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '发布人',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '内容',
  `images` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '图片列表(JSON)',
  `location` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '位置信息',
  `longitude` decimal(10, 7) NULL DEFAULT NULL COMMENT '经度',
  `latitude` decimal(10, 7) NULL DEFAULT NULL COMMENT '纬度',
  `post_category` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '分类',
  `like_count` int NULL DEFAULT 0 COMMENT '点赞数',
  `comment_count` int NULL DEFAULT 0 COMMENT '评论数',
  `status` tinyint NULL DEFAULT 0 COMMENT '状态: 0待审核 1已发布 2已拒绝',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_create_time`(`create_time` ASC) USING BTREE,
  INDEX `idx_status_create`(`status` ASC, `create_time` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '校友广场帖子' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of square_post
-- ----------------------------
INSERT INTO `square_post` VALUES (1, 1, 'hello\n', NULL, NULL, NULL, NULL, '母校新闻', 1, 1, 1, '2026-05-03 22:08:28', '2026-05-03 23:07:13', 0);
INSERT INTO `square_post` VALUES (2, 2, 'hello~~~~~', NULL, NULL, NULL, NULL, '校友动态', 1, 0, 1, '2026-05-03 23:07:06', '2026-05-03 23:12:46', 0);

-- ----------------------------
-- Table structure for sys_config
-- ----------------------------
DROP TABLE IF EXISTS `sys_config`;
CREATE TABLE `sys_config`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `config_key` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '配置键',
  `config_value` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '配置值',
  `config_type` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'string' COMMENT '配置类型',
  `remark` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '备注',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `config_key`(`config_key` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '系统配置' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of sys_config
-- ----------------------------
INSERT INTO `sys_config` VALUES (1, 'card_bg_color', '#2e1a25', 'card', NULL, '2026-05-07 11:27:23', '2026-05-07 11:27:23', 0);
INSERT INTO `sys_config` VALUES (2, 'card_name', '电子校友卡', 'card', NULL, '2026-05-07 11:27:23', '2026-05-07 11:27:23', 0);
INSERT INTO `sys_config` VALUES (3, 'card_audit_mode', 'manual', 'card', NULL, '2026-05-07 11:27:23', '2026-05-07 11:27:23', 0);

-- ----------------------------
-- Table structure for sys_menu
-- ----------------------------
DROP TABLE IF EXISTS `sys_menu`;
CREATE TABLE `sys_menu`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `parent_id` bigint NULL DEFAULT 0 COMMENT '父菜单ID',
  `menu_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '菜单名称',
  `menu_type` char(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'M' COMMENT '类型: M目录 C菜单 F按钮',
  `path` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '路由地址',
  `component` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '组件路径',
  `perms` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '权限标识',
  `icon` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '图标',
  `sort` int NULL DEFAULT 0 COMMENT '排序',
  `visible` tinyint NULL DEFAULT 1 COMMENT '是否可见',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 11 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '系统菜单' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of sys_menu
-- ----------------------------
INSERT INTO `sys_menu` VALUES (1, 0, '校友管理', 'M', '/alumni', NULL, NULL, 'user', 1, 1, '2026-05-02 13:17:12', '2026-05-02 13:17:12', 0);
INSERT INTO `sys_menu` VALUES (2, 1, '校友数据库', 'C', 'database', 'alumni/database', NULL, '', 1, 1, '2026-05-02 13:17:12', '2026-05-02 13:17:12', 0);
INSERT INTO `sys_menu` VALUES (3, 1, '学生档案', 'C', 'student-archive', 'alumni/student-archive', NULL, '', 2, 1, '2026-05-02 13:17:12', '2026-05-02 13:17:12', 0);
INSERT INTO `sys_menu` VALUES (4, 1, '教职工档案', 'C', 'teacher-archive', 'alumni/teacher-archive', NULL, '', 3, 1, '2026-05-02 13:17:12', '2026-05-02 13:17:12', 0);
INSERT INTO `sys_menu` VALUES (5, 0, '审批中心', 'M', '/audit', NULL, NULL, 'check', 2, 1, '2026-05-02 13:17:12', '2026-05-02 13:17:12', 0);
INSERT INTO `sys_menu` VALUES (6, 0, '内容管理', 'M', '/content', NULL, NULL, 'document', 3, 1, '2026-05-02 13:17:12', '2026-05-02 13:17:12', 0);
INSERT INTO `sys_menu` VALUES (7, 0, '活动管理', 'M', '/activity', NULL, NULL, 'calendar', 4, 1, '2026-05-02 13:17:12', '2026-05-02 13:17:12', 0);
INSERT INTO `sys_menu` VALUES (8, 0, '捐赠管理', 'M', '/donation', NULL, NULL, 'money', 5, 1, '2026-05-02 13:17:12', '2026-05-02 13:17:12', 0);
INSERT INTO `sys_menu` VALUES (9, 0, '系统管理', 'M', '/system', NULL, NULL, 'setting', 6, 1, '2026-05-02 13:17:12', '2026-05-02 13:17:12', 0);
INSERT INTO `sys_menu` VALUES (10, 0, '数据大屏', 'M', '/dashboard', NULL, NULL, 'monitor', 7, 1, '2026-05-02 13:17:12', '2026-05-02 13:17:12', 0);

-- ----------------------------
-- Table structure for sys_notice
-- ----------------------------
DROP TABLE IF EXISTS `sys_notice`;
CREATE TABLE `sys_notice`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '标题',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '内容',
  `notice_type` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '类型',
  `cover_img` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '封面图',
  `status` tinyint NULL DEFAULT 0 COMMENT '状态: 0草稿 1发布',
  `publish_time` datetime NULL DEFAULT NULL COMMENT '发布时间',
  `create_by` bigint NULL DEFAULT NULL COMMENT '创建人',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '通知公告' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of sys_notice
-- ----------------------------

-- ----------------------------
-- Table structure for sys_oper_log
-- ----------------------------
DROP TABLE IF EXISTS `sys_oper_log`;
CREATE TABLE `sys_oper_log`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NULL DEFAULT NULL COMMENT '操作用户',
  `module` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '操作模块',
  `operation` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '操作类型',
  `method` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '请求方法',
  `request_url` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '请求URL',
  `request_ip` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '请求IP',
  `request_params` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '请求参数',
  `response_result` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '响应结果',
  `cost_time` bigint NULL DEFAULT NULL COMMENT '耗时(ms)',
  `status` tinyint NULL DEFAULT 1 COMMENT '操作状态',
  `error_msg` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '错误信息',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '操作日志' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of sys_oper_log
-- ----------------------------

-- ----------------------------
-- Table structure for sys_role
-- ----------------------------
DROP TABLE IF EXISTS `sys_role`;
CREATE TABLE `sys_role`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `role_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '角色名称',
  `role_code` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '角色编码',
  `role_sort` int NULL DEFAULT 0 COMMENT '排序',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态',
  `remark` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '备注',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `role_code`(`role_code` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '系统角色' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of sys_role
-- ----------------------------
INSERT INTO `sys_role` VALUES (1, '超级管理员', 'super_admin', 1, 1, NULL, '2026-05-02 13:17:12', '2026-05-02 13:17:12', 0);
INSERT INTO `sys_role` VALUES (2, '校友工作管理员', 'alumni_admin', 2, 1, NULL, '2026-05-02 13:17:12', '2026-05-02 13:17:12', 0);
INSERT INTO `sys_role` VALUES (3, '校友组织管理员', 'org_admin', 3, 1, NULL, '2026-05-02 13:17:12', '2026-05-02 13:17:12', 0);
INSERT INTO `sys_role` VALUES (4, '班级管理员', 'class_admin', 4, 1, NULL, '2026-05-02 13:17:12', '2026-05-07 20:46:57', 1);

-- ----------------------------
-- Table structure for sys_role_menu
-- ----------------------------
DROP TABLE IF EXISTS `sys_role_menu`;
CREATE TABLE `sys_role_menu`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `role_id` bigint NOT NULL,
  `menu_id` bigint NOT NULL,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `fk_role_menu_role`(`role_id` ASC) USING BTREE,
  INDEX `fk_role_menu_menu`(`menu_id` ASC) USING BTREE,
  CONSTRAINT `fk_role_menu_menu` FOREIGN KEY (`menu_id`) REFERENCES `sys_menu` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_role_menu_role` FOREIGN KEY (`role_id`) REFERENCES `sys_role` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '角色菜单关联' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of sys_role_menu
-- ----------------------------

-- ----------------------------
-- Table structure for sys_user
-- ----------------------------
DROP TABLE IF EXISTS `sys_user`;
CREATE TABLE `sys_user`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `username` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '用户名',
  `password` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码',
  `nickname` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '昵称',
  `avatar` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '头像',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '手机号',
  `email` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '邮箱',
  `status` tinyint NULL DEFAULT 1 COMMENT '状态: 0禁用 1启用',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0 COMMENT '逻辑删除',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `username`(`username` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '系统用户' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of sys_user
-- ----------------------------
INSERT INTO `sys_user` VALUES (1, 'admin', '$2a$10$UHXV3zloA5oz9RjdbUZkduyGdfICztDeEv7e/uMgshDdFa25WbOLW', '系统管理员', NULL, NULL, NULL, 1, '2026-05-02 13:17:12', '2026-05-14 20:37:05', 0);

-- ----------------------------
-- Table structure for sys_user_role
-- ----------------------------
DROP TABLE IF EXISTS `sys_user_role`;
CREATE TABLE `sys_user_role`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `role_id` bigint NOT NULL,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `fk_user_role_user`(`user_id` ASC) USING BTREE,
  INDEX `fk_user_role_role`(`role_id` ASC) USING BTREE,
  CONSTRAINT `fk_user_role_role` FOREIGN KEY (`role_id`) REFERENCES `sys_role` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
  CONSTRAINT `fk_user_role_user` FOREIGN KEY (`user_id`) REFERENCES `sys_user` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '用户角色关联' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of sys_user_role
-- ----------------------------

-- ----------------------------
-- Table structure for user_coupon
-- ----------------------------
DROP TABLE IF EXISTS `user_coupon`;
CREATE TABLE `user_coupon`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `coupon_id` bigint NOT NULL COMMENT '优惠券ID',
  `use_status` tinyint NULL DEFAULT 0 COMMENT '状态: 0未使用 1已使用 2已过期',
  `use_time` datetime NULL DEFAULT NULL COMMENT '使用时间',
  `order_id` bigint NULL DEFAULT NULL COMMENT '关联订单ID',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '用户优惠券' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_coupon
-- ----------------------------

-- ----------------------------
-- Table structure for user_message
-- ----------------------------
DROP TABLE IF EXISTS `user_message`;
CREATE TABLE `user_message`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '鎺ユ敹鐢ㄦ埛ID',
  `title` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '娑堟伅鏍囬?',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '娑堟伅鍐呭?',
  `msg_type` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'system' COMMENT '娑堟伅绫诲瀷: system/interaction/activity',
  `related_id` bigint NULL DEFAULT NULL COMMENT '鍏宠仈涓氬姟ID',
  `is_read` tinyint NULL DEFAULT 0 COMMENT '鏄?惁宸茶?: 0鏈?? 1宸茶?',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_user_read`(`user_id` ASC, `is_read` ASC, `create_time` DESC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '鐢ㄦ埛娑堟伅' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_message
-- ----------------------------

-- ----------------------------
-- Table structure for user_name_card
-- ----------------------------
DROP TABLE IF EXISTS `user_name_card`;
CREATE TABLE `user_name_card`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '褰撳墠鐢ㄦ埛ID',
  `contact_user_id` bigint NOT NULL COMMENT '鑱旂郴浜虹敤鎴稩D',
  `contact_name` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '鑱旂郴浜哄?鍚',
  `contact_avatar` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '鑱旂郴浜哄ご鍍',
  `contact_company` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '鑱旂郴浜哄崟浣',
  `contact_position` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '鑱旂郴浜鸿亴浣',
  `contact_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '鑱旂郴浜虹數璇',
  `contact_college` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '鑱旂郴浜哄?闄',
  `contact_enrollment_year` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '鑱旂郴浜哄叆瀛﹀勾',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_contact_user_id`(`contact_user_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '鍚嶇墖澶?鍚嶇墖浜ゆ崲' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_name_card
-- ----------------------------
INSERT INTO `user_name_card` VALUES (1, 33, 34, '张明远', '/uploads/avatar/avatar_34_1778414799643.png', '学校', NULL, '17698993380', NULL, NULL, '2026-05-10 20:51:38', '2026-05-10 20:51:38', 0);
INSERT INTO `user_name_card` VALUES (2, 34, 33, '刘昊煜', '/uploads/avatar/avatar_33_1778414668593.jpeg', '学校', NULL, '17760713610', NULL, NULL, '2026-05-10 20:51:38', '2026-05-10 20:51:38', 0);

-- ----------------------------
-- Table structure for visit_booking
-- ----------------------------
DROP TABLE IF EXISTS `visit_booking`;
CREATE TABLE `visit_booking`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL COMMENT '预约人',
  `visit_type` varchar(32) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '类型: personal-个人 group-团体',
  `visit_date` date NOT NULL COMMENT '预约日期',
  `visitor_count` int NULL DEFAULT 1 COMMENT '到访人数',
  `companions` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '陪同人员信息(JSON)',
  `visit_purpose` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '来访目的',
  `form_data` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '表单数据(JSON)',
  `status` tinyint NULL DEFAULT 0 COMMENT '状态: 0待审核 1已通过 2已拒绝',
  `audit_user_id` bigint NULL DEFAULT NULL COMMENT '审核人',
  `audit_remark` varchar(256) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '审核备注',
  `create_time` datetime NULL DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deleted` tinyint NULL DEFAULT 0,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '返校预约' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of visit_booking
-- ----------------------------
INSERT INTO `visit_booking` VALUES (1, 2, 'personal', '2026-05-04', 1, NULL, '参观', '{visitType=personal, visitDate=2026-05-04, visitorCount=1, visitPurpose=参观}', 2, NULL, '审核未通过', '2026-05-04 16:33:45', '2026-05-04 16:34:08', 0);
INSERT INTO `visit_booking` VALUES (2, 2, 'personal', '2026-05-04', 1, NULL, '参观', '{visitType=personal, visitDate=2026-05-04, visitorCount=1, visitPurpose=参观}', 1, NULL, '', '2026-05-04 16:34:15', '2026-05-04 16:34:36', 0);
INSERT INTO `visit_booking` VALUES (3, 2, 'personal', '2026-05-04', 1, NULL, '参观', '{visitType=personal, visitDate=2026-05-04, visitorCount=1, visitPurpose=参观}', 1, NULL, '', '2026-05-04 16:34:43', '2026-05-07 11:01:13', 0);

SET FOREIGN_KEY_CHECKS = 1;
