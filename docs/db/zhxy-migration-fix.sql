-- ============================================================
-- 智慧校友系统 - 数据库修复迁移脚本
-- 修复日期: 2026-05-05 / 2026-05-07
-- 兼容: MySQL 5.7+ / MariaDB (使用存储过程替代 IF NOT EXISTS)
-- ============================================================

USE zhxy;
SET NAMES utf8mb4;

-- ============================================================
-- 辅助存储过程：安全添加列（列不存在时才添加）
-- ============================================================
DROP PROCEDURE IF EXISTS add_col;
DELIMITER //
CREATE PROCEDURE add_col(IN tbl VARCHAR(128), IN col VARCHAR(128), IN colDef VARCHAR(256))
BEGIN
  SET @cnt = (SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = 'zhxy' AND TABLE_NAME = tbl AND COLUMN_NAME = col);
  IF @cnt = 0 THEN
    SET @stmt = CONCAT('ALTER TABLE ', tbl, ' ADD COLUMN ', col, ' ', colDef);
    PREPARE stmt FROM @stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;
  END IF;
END//
DELIMITER ;

-- ============================================================
-- 辅助存储过程：安全添加索引（索引不存在时才添加）
-- ============================================================
DROP PROCEDURE IF EXISTS add_idx;
DELIMITER //
CREATE PROCEDURE add_idx(IN tbl VARCHAR(128), IN idxName VARCHAR(128), IN idxDef VARCHAR(512))
BEGIN
  SET @cnt = (SELECT COUNT(*) FROM information_schema.STATISTICS
    WHERE TABLE_SCHEMA = 'zhxy' AND TABLE_NAME = tbl AND INDEX_NAME = idxName);
  IF @cnt = 0 THEN
    SET @stmt = CONCAT('ALTER TABLE ', tbl, ' ADD ', idxDef);
    PREPARE stmt FROM @stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;
  END IF;
END//
DELIMITER ;

-- ============================================================
-- 辅助存储过程：安全添加外键
-- ============================================================
DROP PROCEDURE IF EXISTS add_fk;
DELIMITER //
CREATE PROCEDURE add_fk(IN tbl VARCHAR(128), IN fkName VARCHAR(128), IN fkDef VARCHAR(512))
BEGIN
  SET @cnt = (SELECT COUNT(*) FROM information_schema.TABLE_CONSTRAINTS
    WHERE CONSTRAINT_SCHEMA = 'zhxy' AND TABLE_NAME = tbl AND CONSTRAINT_NAME = fkName);
  IF @cnt = 0 THEN
    SET @stmt = CONCAT('ALTER TABLE ', tbl, ' ADD CONSTRAINT ', fkName, ' ', fkDef);
    PREPARE stmt FROM @stmt; EXECUTE stmt; DEALLOCATE PREPARE stmt;
  END IF;
END//
DELIMITER ;

-- ============================================================
-- 零、添加 username / nickname 字段（用户注册用）
-- ============================================================
CALL add_col('alumni_user', 'username', 'VARCHAR(64) COMMENT ''用户名''');
CALL add_col('alumni_user', 'nickname', 'VARCHAR(64) COMMENT ''昵称''');

-- ============================================================
-- 一、添加 deleted 逻辑删除字段
-- ============================================================

CALL add_col('sys_config', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('sys_notice', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('sys_oper_log', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('alumni_user', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('alumni_user', 'password', 'VARCHAR(128) COMMENT ''密码(BCrypt)''');
CALL add_col('alumni_student_archive', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('alumni_teacher_archive', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('alumni_history_department', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('alumni_major', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('alumni_tag', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('alumni_user_tag', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('alumni_card', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('alumni_card', 'photo', 'VARCHAR(512) COMMENT ''校友卡照片URL''');
CALL add_col('alumni_famous', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('alumni_organization', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('org_member', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('alumni_class', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('class_member', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('class_notice', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('activity_info', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('activity_signup', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('album_info', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('album_photo', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('square_post', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('square_comment', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('square_like', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('mutual_help', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('alumni_enterprise', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('donate_category', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('donate_project', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('donate_record', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('donate_together', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('donate_seat', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('donate_certificate', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('donate_message', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('auth_record', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('archive_correction', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('visit_booking', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('alumni_home', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('alumni_magazine', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('points_record', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('shop_category', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('shop_product', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('shop_order', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('coupon_info', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('user_coupon', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');
CALL add_col('lottery_activity', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');

-- ============================================================
-- 二、添加缺失索引
-- ============================================================

CALL add_idx('activity_signup', 'idx_user_id', 'INDEX idx_user_id (user_id)');
CALL add_idx('alumni_organization', 'idx_org_type', 'INDEX idx_org_type (org_type)');
CALL add_idx('alumni_organization', 'idx_region', 'INDEX idx_region (region)');
CALL add_idx('square_comment', 'idx_user_id', 'INDEX idx_user_id (user_id)');
CALL add_idx('alumni_class', 'idx_college_year', 'INDEX idx_college_year (college, enrollment_year)');
CALL add_idx('donate_record', 'idx_project_pay', 'INDEX idx_project_pay (project_id, pay_status)');
CALL add_idx('square_post', 'idx_status_create', 'INDEX idx_status_create (status, create_time)');
CALL add_idx('alumni_card', 'uk_user_id', 'UNIQUE INDEX uk_user_id (user_id)');
CALL add_idx('alumni_user', 'idx_identity_auth', 'INDEX idx_identity_auth (identity_auth_status)');

-- ============================================================
-- 三、添加外键约束
-- ============================================================

CALL add_fk('sys_user_role', 'fk_user_role_user', 'FOREIGN KEY (user_id) REFERENCES sys_user(id) ON DELETE CASCADE');
CALL add_fk('sys_user_role', 'fk_user_role_role', 'FOREIGN KEY (role_id) REFERENCES sys_role(id) ON DELETE CASCADE');
CALL add_fk('sys_role_menu', 'fk_role_menu_role', 'FOREIGN KEY (role_id) REFERENCES sys_role(id) ON DELETE CASCADE');
CALL add_fk('sys_role_menu', 'fk_role_menu_menu', 'FOREIGN KEY (menu_id) REFERENCES sys_menu(id) ON DELETE CASCADE');
CALL add_fk('org_member', 'fk_org_member_org', 'FOREIGN KEY (org_id) REFERENCES alumni_organization(id) ON DELETE CASCADE');
CALL add_fk('class_member', 'fk_class_member_class', 'FOREIGN KEY (class_id) REFERENCES alumni_class(id) ON DELETE CASCADE');
CALL add_fk('activity_signup', 'fk_signup_activity', 'FOREIGN KEY (activity_id) REFERENCES activity_info(id) ON DELETE CASCADE');
CALL add_fk('album_photo', 'fk_photo_album', 'FOREIGN KEY (album_id) REFERENCES album_info(id) ON DELETE CASCADE');
CALL add_fk('square_comment', 'fk_comment_post', 'FOREIGN KEY (post_id) REFERENCES square_post(id) ON DELETE CASCADE');
-- SET NULL 要求列允许 NULL，先修改列定义
ALTER TABLE donate_record MODIFY COLUMN project_id BIGINT NULL COMMENT '捐赠项目ID';
CALL add_fk('donate_record', 'fk_record_project', 'FOREIGN KEY (project_id) REFERENCES donate_project(id) ON DELETE SET NULL');

-- ============================================================
-- 四、性别字段类型修改（VARCHAR 支持"男"/"女"文本）
-- ============================================================
ALTER TABLE alumni_student_archive MODIFY COLUMN gender VARCHAR(8) COMMENT '性别';
ALTER TABLE alumni_teacher_archive MODIFY COLUMN gender VARCHAR(8) COMMENT '性别';
ALTER TABLE alumni_user MODIFY COLUMN gender VARCHAR(8) COMMENT '性别';

-- ============================================================
-- 五、校友认证补充字段（2026-05-07）
-- ============================================================
CALL add_col('alumni_user', 'enrollment_year', 'INT COMMENT ''入学年份''');
CALL add_col('alumni_user', 'graduation_year', 'INT COMMENT ''毕业年份''');
CALL add_col('alumni_user', 'major', 'VARCHAR(128) COMMENT ''专业''');
CALL add_col('alumni_user', 'college', 'VARCHAR(128) COMMENT ''学院''');
CALL add_col('alumni_user', 'counselor', 'VARCHAR(64) COMMENT ''辅导员''');
CALL add_col('alumni_user', 'education_level', 'VARCHAR(32) COMMENT ''学历层次''');
CALL add_col('alumni_student_archive', 'counselor', 'VARCHAR(64) COMMENT ''辅导员''');
CALL add_col('alumni_student_archive', 'education_level', 'VARCHAR(32) COMMENT ''学历层次''');

-- ============================================================
-- 六、返校预约功能（2026-05-09）
-- ============================================================
CREATE TABLE IF NOT EXISTS school_booking (
  id INT NOT NULL AUTO_INCREMENT,
  user_id BIGINT NOT NULL COMMENT '校友ID',
  booking_date CHAR(10) NOT NULL COMMENT '返校日期',
  name VARCHAR(30) NOT NULL COMMENT '姓名',
  phone CHAR(11) NOT NULL COMMENT '手机号',
  id_card CHAR(18) NOT NULL COMMENT '身份证号',
  in_time CHAR(10) NOT NULL COMMENT '入校时间',
  out_time CHAR(10) NOT NULL COMMENT '离校时间',
  college VARCHAR(50) DEFAULT NULL COMMENT '学院',
  graduation_year CHAR(4) DEFAULT NULL COMMENT '毕业年份',
  in_type VARCHAR(20) DEFAULT NULL COMMENT '进校方式',
  remark VARCHAR(255) DEFAULT NULL COMMENT '备注',
  status TINYINT DEFAULT 1 COMMENT '状态 1待审核 2通过 3驳回',
  create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='返校预约表';

CREATE TABLE IF NOT EXISTS school_booking_companion (
  id INT NOT NULL AUTO_INCREMENT,
  booking_id INT NOT NULL COMMENT '预约ID',
  name VARCHAR(30) NOT NULL COMMENT '姓名',
  id_card CHAR(18) NOT NULL COMMENT '身份证号',
  relation VARCHAR(20) NOT NULL COMMENT '与校友关系',
  PRIMARY KEY (id),
  INDEX idx_booking_id (booking_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='随行人员表';

-- 为 school_booking_companion 添加逻辑删除字段
CALL add_col('school_booking_companion', 'deleted', 'TINYINT DEFAULT 0 COMMENT ''逻辑删除''');

-- ============================================================
-- 清理存储过程
-- ============================================================
DROP PROCEDURE IF EXISTS add_col;
DROP PROCEDURE IF EXISTS add_idx;
DROP PROCEDURE IF EXISTS add_fk;
