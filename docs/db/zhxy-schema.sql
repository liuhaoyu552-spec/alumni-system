-- ============================================================
-- 商丘师范学院智慧校友系统 - 数据库初始化脚本
-- Database: MySQL 8.0+
-- ============================================================

CREATE DATABASE IF NOT EXISTS zhxy DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- NOTE: MySQL 8.0+ 建议使用 utf8mb4_0900_ai_ci 以获得更好的中文排序支持
--       敏感字段(如 username, config_key)可在列级使用 utf8mb4_bin 实现大小写敏感
USE zhxy;

-- ============================================================
-- 一、系统管理模块
-- ============================================================

-- 系统用户
CREATE TABLE sys_user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(64) NOT NULL UNIQUE COMMENT '用户名',
    password VARCHAR(128) NOT NULL COMMENT '密码',
    nickname VARCHAR(64) COMMENT '昵称',
    avatar VARCHAR(256) COMMENT '头像',
    phone VARCHAR(20) COMMENT '手机号',
    email VARCHAR(128) COMMENT '邮箱',
    status TINYINT DEFAULT 1 COMMENT '状态: 0禁用 1启用',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0 COMMENT '逻辑删除'
) COMMENT '系统用户';

-- 系统角色
CREATE TABLE sys_role (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    role_name VARCHAR(64) NOT NULL COMMENT '角色名称',
    role_code VARCHAR(64) NOT NULL UNIQUE COMMENT '角色编码',
    role_sort INT DEFAULT 0 COMMENT '排序',
    status TINYINT DEFAULT 1 COMMENT '状态',
    remark VARCHAR(256) COMMENT '备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0
) COMMENT '系统角色';

-- 系统菜单
CREATE TABLE sys_menu (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    parent_id BIGINT DEFAULT 0 COMMENT '父菜单ID',
    menu_name VARCHAR(64) NOT NULL COMMENT '菜单名称',
    menu_type CHAR(1) DEFAULT 'M' COMMENT '类型: M目录 C菜单 F按钮',
    path VARCHAR(256) COMMENT '路由地址',
    component VARCHAR(256) COMMENT '组件路径',
    perms VARCHAR(128) COMMENT '权限标识',
    icon VARCHAR(64) COMMENT '图标',
    sort INT DEFAULT 0 COMMENT '排序',
    visible TINYINT DEFAULT 1 COMMENT '是否可见',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0
) COMMENT '系统菜单';

-- 用户角色关联
CREATE TABLE sys_user_role (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL
) COMMENT '用户角色关联';

-- 角色菜单关联
CREATE TABLE sys_role_menu (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    role_id BIGINT NOT NULL,
    menu_id BIGINT NOT NULL
) COMMENT '角色菜单关联';

-- 系统配置
CREATE TABLE sys_config (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    config_key VARCHAR(128) NOT NULL UNIQUE COMMENT '配置键',
    config_value TEXT COMMENT '配置值',
    config_type VARCHAR(32) DEFAULT 'string' COMMENT '配置类型',
    remark VARCHAR(256) COMMENT '备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0
) COMMENT '系统配置';

-- 通知公告
CREATE TABLE sys_notice (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(256) NOT NULL COMMENT '标题',
    content TEXT COMMENT '内容',
    notice_type VARCHAR(32) COMMENT '类型',
    cover_img VARCHAR(256) COMMENT '封面图',
    status TINYINT DEFAULT 0 COMMENT '状态: 0草稿 1发布',
    publish_time DATETIME COMMENT '发布时间',
    create_by BIGINT COMMENT '创建人',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0
) COMMENT '通知公告';

-- 操作日志
CREATE TABLE sys_oper_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT COMMENT '操作用户',
    module VARCHAR(64) COMMENT '操作模块',
    operation VARCHAR(64) COMMENT '操作类型',
    method VARCHAR(256) COMMENT '请求方法',
    request_url VARCHAR(256) COMMENT '请求URL',
    request_ip VARCHAR(64) COMMENT '请求IP',
    request_params TEXT COMMENT '请求参数',
    response_result TEXT COMMENT '响应结果',
    cost_time BIGINT COMMENT '耗时(ms)',
    status TINYINT DEFAULT 1 COMMENT '操作状态',
    error_msg TEXT COMMENT '错误信息',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0
) COMMENT '操作日志';

-- ============================================================
-- 二、校友数据库模块
-- ============================================================

-- 校友用户主库
CREATE TABLE alumni_user (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    openid VARCHAR(64) COMMENT '微信openid',
    unionid VARCHAR(64) COMMENT '微信unionid',
    username VARCHAR(64) COMMENT '用户名',
    nickname VARCHAR(64) COMMENT '昵称',
    real_name VARCHAR(64) COMMENT '真实姓名',
    gender VARCHAR(8) COMMENT '性别',
    id_card VARCHAR(20) COMMENT '身份证号',
    student_no VARCHAR(32) COMMENT '学号',
    teacher_no VARCHAR(32) COMMENT '工号',
    avatar VARCHAR(256) COMMENT '头像',
    phone VARCHAR(20) COMMENT '手机号',
    email VARCHAR(128) COMMENT '邮箱',
    wechat VARCHAR(32) COMMENT '微信号',
    qq VARCHAR(20) COMMENT 'QQ号',
    birthday DATE COMMENT '出生日期',
    nation VARCHAR(32) COMMENT '民族',
    native_place VARCHAR(64) COMMENT '籍贯',
    political_status VARCHAR(32) COMMENT '政治面貌',
    current_city VARCHAR(64) COMMENT '所在城市',
    current_district VARCHAR(64) COMMENT '所在区县',
    current_address VARCHAR(256) COMMENT '详细地址',
    company VARCHAR(128) COMMENT '工作单位',
    position VARCHAR(64) COMMENT '职务',
    industry VARCHAR(64) COMMENT '行业',
    education VARCHAR(32) COMMENT '最高学历',
    alma_mater VARCHAR(128) COMMENT '毕业院校',
    introduction TEXT COMMENT '自我介绍',
    alumni_type VARCHAR(32) COMMENT '校友类型: student-在校生 teacher-教职工 graduate-毕业生',
    real_auth_status TINYINT DEFAULT 0 COMMENT '实名认证: 0未认证 1已认证 2认证失败',
    identity_auth_status TINYINT DEFAULT 0 COMMENT '身份认证: 0未认证 1已认证 2认证失败',
    info_completeness INT DEFAULT 0 COMMENT '信息完整度百分比',
    is_famous TINYINT DEFAULT 0 COMMENT '是否知名校友',
    enrollment_year INT COMMENT '入学年份',
    graduation_year INT COMMENT '毕业年份',
    major VARCHAR(128) COMMENT '专业',
    college VARCHAR(128) COMMENT '学院',
    counselor VARCHAR(64) COMMENT '辅导员',
    education_level VARCHAR(32) COMMENT '学历层次',
    password VARCHAR(128) COMMENT '密码(BCrypt哈希)',
    status TINYINT DEFAULT 1 COMMENT '状态',
    register_time DATETIME COMMENT '注册时间',
    last_login_time DATETIME COMMENT '最后登录时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0,
    INDEX idx_openid (openid),
    INDEX idx_phone (phone),
    INDEX idx_name (real_name),
    INDEX idx_college (education),
    INDEX idx_industry (industry),
    INDEX idx_city (current_city)
) COMMENT '校友用户主库';

-- 学生档案库
CREATE TABLE alumni_student_archive (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_no VARCHAR(32) COMMENT '学号',
    real_name VARCHAR(64) NOT NULL COMMENT '姓名',
    gender VARCHAR(8) COMMENT '性别',
    id_card VARCHAR(20) COMMENT '身份证号',
    enrollment_year INT COMMENT '入学年',
    graduation_year INT COMMENT '毕业年',
    college VARCHAR(128) COMMENT '学院',
    major VARCHAR(128) COMMENT '专业',
    class_name VARCHAR(128) COMMENT '班级',
    education_level VARCHAR(32) COMMENT '学历层次',
    counselor VARCHAR(64) COMMENT '辅导员',
    phone VARCHAR(20) COMMENT '联系电话',
    photo_url VARCHAR(256) COMMENT '照片URL',
    status VARCHAR(32) COMMENT '学籍状态',
    user_id BIGINT COMMENT '关联校友用户ID',
    import_batch VARCHAR(64) COMMENT '导入批次',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0,
    INDEX idx_student_no (student_no),
    INDEX idx_name (real_name),
    INDEX idx_graduation_year (graduation_year),
    INDEX idx_college (college),
    INDEX idx_user_id (user_id)
) COMMENT '学生档案库';

-- 教职工档案库
CREATE TABLE alumni_teacher_archive (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    teacher_no VARCHAR(32) COMMENT '工号',
    real_name VARCHAR(64) NOT NULL COMMENT '姓名',
    gender VARCHAR(8) COMMENT '性别',
    id_card VARCHAR(20) COMMENT '身份证号',
    department VARCHAR(128) COMMENT '部门/院系',
    position_title VARCHAR(64) COMMENT '职称',
    phone VARCHAR(20) COMMENT '联系电话',
    entry_date DATE COMMENT '入职日期',
    leave_date DATE COMMENT '离职日期',
    status VARCHAR(32) COMMENT '状态: 在职/离职',
    user_id BIGINT COMMENT '关联校友用户ID',
    import_batch VARCHAR(64) COMMENT '导入批次',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0,
    INDEX idx_teacher_no (teacher_no),
    INDEX idx_name (real_name),
    INDEX idx_user_id (user_id)
) COMMENT '教职工档案库';

-- 历史院系库
CREATE TABLE alumni_history_department (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    department_name VARCHAR(128) NOT NULL COMMENT '院系名称',
    parent_id BIGINT DEFAULT 0 COMMENT '上级院系ID',
    start_year INT COMMENT '起始年',
    end_year INT COMMENT '结束年',
    majors TEXT COMMENT '包含专业(JSON数组)',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '历史院系库';

-- 专业库
CREATE TABLE alumni_major (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    major_name VARCHAR(128) NOT NULL COMMENT '专业名称',
    major_code VARCHAR(64) COMMENT '专业代码',
    department_id BIGINT COMMENT '所属院系ID',
    education_level VARCHAR(32) COMMENT '学历层次',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '专业库';

-- 标签管理
CREATE TABLE alumni_tag (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tag_name VARCHAR(64) NOT NULL COMMENT '标签名称',
    tag_color VARCHAR(16) DEFAULT '#409EFF' COMMENT '标签颜色',
    tag_type TINYINT DEFAULT 1 COMMENT '类型: 1普通 2智能',
    conditions TEXT COMMENT '智能标签条件(JSON)',
    sort INT DEFAULT 0 COMMENT '排序',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '标签管理';

-- 校友标签关联
CREATE TABLE alumni_user_tag (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    tag_id BIGINT NOT NULL,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_tag (user_id, tag_id)
) COMMENT '校友标签关联';

-- 校友卡
CREATE TABLE alumni_card (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '校友ID',
    card_no VARCHAR(32) NOT NULL UNIQUE COMMENT '校友卡号',
    card_status TINYINT DEFAULT 0 COMMENT '状态: 0待审核 1已通过 2已拒绝',
    card_design TEXT COMMENT '卡面设计配置(JSON)',
    photo VARCHAR(512) COMMENT '校友卡照片URL',
    apply_time DATETIME COMMENT '申请时间',
    approve_time DATETIME COMMENT '审核时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id)
) COMMENT '校友卡';

-- 知名校友
CREATE TABLE alumni_famous (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '校友ID',
    real_name VARCHAR(64) NOT NULL COMMENT '姓名',
    avatar VARCHAR(256) COMMENT '照片',
    title VARCHAR(128) COMMENT '头衔/称号',
    category VARCHAR(64) COMMENT '分类: 学术/政界/商界/文艺等',
    description TEXT COMMENT '简介',
    achievements TEXT COMMENT '主要成就',
    sort INT DEFAULT 0 COMMENT '排序',
    is_show TINYINT DEFAULT 1 COMMENT '是否展示',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id)
) COMMENT '知名校友';

-- ============================================================
-- 三、组织与班级模块
-- ============================================================

-- 校友组织
CREATE TABLE alumni_organization (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    org_name VARCHAR(128) NOT NULL COMMENT '组织名称',
    org_type VARCHAR(64) COMMENT '组织类型: 地方分会/院系分会/行业分会/兴趣社团',
    parent_id BIGINT DEFAULT 0 COMMENT '上级组织ID',
    logo VARCHAR(256) COMMENT '组织logo',
    cover_img VARCHAR(256) COMMENT '封面图',
    description TEXT COMMENT '组织介绍',
    region VARCHAR(128) COMMENT '所属地区',
    longitude DECIMAL(10,7) COMMENT '经度',
    latitude DECIMAL(10,7) COMMENT '纬度',
    member_count INT DEFAULT 0 COMMENT '成员数',
    qr_code VARCHAR(256) COMMENT '组织二维码',
    contact_name VARCHAR(64) COMMENT '联系人',
    contact_phone VARCHAR(20) COMMENT '联系电话',
    status TINYINT DEFAULT 1 COMMENT '状态',
    sort INT DEFAULT 0 COMMENT '排序',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0
) COMMENT '校友组织';

-- 组织成员
CREATE TABLE org_member (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    org_id BIGINT NOT NULL COMMENT '组织ID',
    user_id BIGINT NOT NULL COMMENT '校友ID',
    member_role VARCHAR(32) DEFAULT 'member' COMMENT '角色: admin-管理员 member-成员',
    join_status TINYINT DEFAULT 0 COMMENT '状态: 0待审核 1已通过 2已拒绝',
    join_reason VARCHAR(256) COMMENT '加入理由',
    join_time DATETIME COMMENT '加入时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_org_user (org_id, user_id)
) COMMENT '组织成员';

-- 班级空间
CREATE TABLE alumni_class (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    class_name VARCHAR(128) NOT NULL COMMENT '班级名称',
    enrollment_year INT COMMENT '入学年',
    college VARCHAR(128) COMMENT '学院',
    major VARCHAR(128) COMMENT '专业',
    graduation_photo VARCHAR(256) COMMENT '毕业照',
    class_description TEXT COMMENT '班级介绍',
    cohesion_score INT DEFAULT 0 COMMENT '凝聚力值',
    member_count INT DEFAULT 0 COMMENT '成员数',
    admin_user_id BIGINT COMMENT '班级管理员',
    status TINYINT DEFAULT 0 COMMENT '状态: 0待审核 1已通过',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0
) COMMENT '班级空间';

-- 班级成员
CREATE TABLE class_member (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    class_id BIGINT NOT NULL COMMENT '班级ID',
    user_id BIGINT NOT NULL COMMENT '校友ID',
    member_role VARCHAR(32) DEFAULT 'member' COMMENT '角色: admin-管理员 member-成员',
    join_status TINYINT DEFAULT 0 COMMENT '状态: 0待审核 1已通过 2已拒绝',
    join_time DATETIME COMMENT '加入时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_class_user (class_id, user_id)
) COMMENT '班级成员';

-- 班级公告
CREATE TABLE class_notice (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    class_id BIGINT NOT NULL COMMENT '班级ID',
    title VARCHAR(256) NOT NULL COMMENT '标题',
    content TEXT COMMENT '内容',
    create_by BIGINT COMMENT '发布人',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0
) COMMENT '班级公告';

-- ============================================================
-- 四、社交互动模块
-- ============================================================

-- 校友活动
CREATE TABLE activity_info (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(256) NOT NULL COMMENT '活动标题',
    activity_type VARCHAR(64) COMMENT '活动类型',
    cover_img VARCHAR(256) COMMENT '封面图',
    description TEXT COMMENT '活动介绍',
    start_time DATETIME COMMENT '开始时间',
    end_time DATETIME COMMENT '结束时间',
    signup_start_time DATETIME COMMENT '报名开始时间',
    signup_end_time DATETIME COMMENT '报名截止时间',
    address VARCHAR(256) COMMENT '活动地点',
    longitude DECIMAL(10,7) COMMENT '经度',
    latitude DECIMAL(10,7) COMMENT '纬度',
    max_participants INT COMMENT '最大报名人数',
    current_participants INT DEFAULT 0 COMMENT '当前报名人数',
    signup_need_audit TINYINT DEFAULT 0 COMMENT '报名是否需要审核',
    signup_fields TEXT COMMENT '自定义报名表单字段(JSON)',
    points INT DEFAULT 0 COMMENT '参与可获得积分',
    org_id BIGINT COMMENT '所属组织ID',
    qr_code VARCHAR(256) COMMENT '活动二维码',
    status TINYINT DEFAULT 0 COMMENT '状态: 0草稿 1发布 2取消',
    create_by BIGINT COMMENT '创建人',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0,
    INDEX idx_start_time (start_time),
    INDEX idx_org_id (org_id)
) COMMENT '校友活动';

-- 活动报名
CREATE TABLE activity_signup (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    activity_id BIGINT NOT NULL COMMENT '活动ID',
    user_id BIGINT NOT NULL COMMENT '校友ID',
    signup_data TEXT COMMENT '报名表单数据(JSON)',
    check_in_status TINYINT DEFAULT 0 COMMENT '签到状态: 0未签到 1已签到',
    check_in_time DATETIME COMMENT '签到时间',
    check_in_point VARCHAR(64) COMMENT '签到点',
    qr_code VARCHAR(256) COMMENT '签到二维码',
    signup_status TINYINT DEFAULT 0 COMMENT '状态: 0待审核 1已通过 2已拒绝',
    signup_time DATETIME COMMENT '报名时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_activity_user (activity_id, user_id)
) COMMENT '活动报名';

-- 相册
CREATE TABLE album_info (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    album_name VARCHAR(128) NOT NULL COMMENT '相册名称',
    cover_img VARCHAR(256) COMMENT '封面图',
    album_type VARCHAR(32) COMMENT '类型: org-组织 class-班级 activity-活动',
    relation_id BIGINT COMMENT '关联ID(组织/班级/活动)',
    photo_count INT DEFAULT 0 COMMENT '照片数',
    status TINYINT DEFAULT 0 COMMENT '状态: 0待审核 1已发布',
    create_by BIGINT COMMENT '创建人',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '相册';

-- 照片
CREATE TABLE album_photo (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    album_id BIGINT NOT NULL COMMENT '相册ID',
    photo_url VARCHAR(256) NOT NULL COMMENT '照片URL',
    thumbnail_url VARCHAR(256) COMMENT '缩略图URL',
    description VARCHAR(256) COMMENT '描述',
    status TINYINT DEFAULT 0 COMMENT '审核状态: 0待审核 1已通过 2已拒绝',
    create_by BIGINT COMMENT '上传人',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_album_id (album_id)
) COMMENT '照片';

-- 校友广场帖子
CREATE TABLE square_post (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '发布人',
    content TEXT COMMENT '内容',
    images TEXT COMMENT '图片列表(JSON)',
    location VARCHAR(256) COMMENT '位置信息',
    longitude DECIMAL(10,7) COMMENT '经度',
    latitude DECIMAL(10,7) COMMENT '纬度',
    post_category VARCHAR(64) COMMENT '分类',
    like_count INT DEFAULT 0 COMMENT '点赞数',
    comment_count INT DEFAULT 0 COMMENT '评论数',
    status TINYINT DEFAULT 0 COMMENT '状态: 0待审核 1已发布 2已拒绝',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0,
    INDEX idx_user_id (user_id),
    INDEX idx_create_time (create_time)
) COMMENT '校友广场帖子';

-- 帖子评论
CREATE TABLE square_comment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    post_id BIGINT NOT NULL COMMENT '帖子ID',
    user_id BIGINT NOT NULL COMMENT '评论人',
    parent_id BIGINT DEFAULT 0 COMMENT '父评论ID',
    reply_to_user_id BIGINT COMMENT '回复目标用户',
    content TEXT NOT NULL COMMENT '评论内容',
    status TINYINT DEFAULT 0 COMMENT '状态: 0待审核 1已发布 2已拒绝',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_post_id (post_id)
) COMMENT '帖子评论';

-- 帖子点赞
CREATE TABLE square_like (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    post_id BIGINT NOT NULL COMMENT '帖子ID',
    user_id BIGINT NOT NULL COMMENT '点赞人',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_post_user (post_id, user_id),
    INDEX idx_post_id (post_id)
) COMMENT '帖子点赞';

-- 校友互助
CREATE TABLE mutual_help (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '发布人',
    title VARCHAR(256) NOT NULL COMMENT '标题',
    content TEXT COMMENT '内容',
    help_type VARCHAR(64) COMMENT '互助类型',
    contact_phone VARCHAR(20) COMMENT '联系电话',
    status TINYINT DEFAULT 1 COMMENT '状态: 1进行中 2已解决 3已关闭',
    view_count INT DEFAULT 0 COMMENT '浏览次数',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0
) COMMENT '校友互助';

-- 校友企业
CREATE TABLE alumni_enterprise (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '校友ID',
    enterprise_name VARCHAR(128) NOT NULL COMMENT '企业名称',
    logo VARCHAR(256) COMMENT '企业logo',
    industry VARCHAR(64) COMMENT '所属行业',
    scale VARCHAR(32) COMMENT '企业规模',
    address VARCHAR(256) COMMENT '企业地址',
    description TEXT COMMENT '企业介绍',
    contact_name VARCHAR(64) COMMENT '联系人',
    contact_phone VARCHAR(20) COMMENT '联系电话',
    website VARCHAR(256) COMMENT '企业网址',
    status TINYINT DEFAULT 0 COMMENT '状态: 0待审核 1已通过 2已拒绝',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0,
    INDEX idx_user_id (user_id)
) COMMENT '校友企业';

-- ============================================================
-- 五、捐赠平台模块
-- ============================================================

-- 捐赠项目分类
CREATE TABLE donate_category (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(64) NOT NULL COMMENT '分类名称',
    parent_id BIGINT DEFAULT 0 COMMENT '上级分类',
    sort INT DEFAULT 0 COMMENT '排序',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT '捐赠项目分类';

-- 捐赠项目
CREATE TABLE donate_project (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_name VARCHAR(128) NOT NULL COMMENT '项目名称',
    category_id BIGINT COMMENT '分类ID',
    poster_url VARCHAR(256) COMMENT '海报图',
    target_amount DECIMAL(12,2) COMMENT '筹款目标金额',
    raised_amount DECIMAL(12,2) DEFAULT 0.00 COMMENT '已筹金额',
    donate_count INT DEFAULT 0 COMMENT '捐赠人次',
    start_time DATETIME COMMENT '开始时间',
    end_time DATETIME COMMENT '结束时间',
    can_invoice TINYINT DEFAULT 0 COMMENT '是否可开发票',
    can_together TINYINT DEFAULT 1 COMMENT '是否可一起捐',
    can_anonymous TINYINT DEFAULT 1 COMMENT '是否可匿名捐赠',
    min_amount DECIMAL(10,2) DEFAULT 1.00 COMMENT '最低捐赠金额',
    description TEXT COMMENT '项目简介',
    detail TEXT COMMENT '项目详情',
    story TEXT COMMENT '捐赠故事',
    faq TEXT COMMENT '常见问题(JSON)',
    donate_options TEXT COMMENT '分档捐赠金额(JSON)',
    form_fields TEXT COMMENT '捐赠表单字段配置(JSON)',
    status TINYINT DEFAULT 0 COMMENT '状态: 0草稿 1进行中 2已结束',
    sort INT DEFAULT 0 COMMENT '排序',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0
) COMMENT '捐赠项目';

-- 捐赠记录
CREATE TABLE donate_record (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL COMMENT '项目ID',
    user_id BIGINT COMMENT '捐赠人校友ID',
    donate_no VARCHAR(32) NOT NULL UNIQUE COMMENT '捐赠编号',
    amount DECIMAL(10,2) NOT NULL COMMENT '捐赠金额',
    real_name VARCHAR(64) COMMENT '捐赠人姓名',
    phone VARCHAR(20) COMMENT '联系电话',
    email VARCHAR(128) COMMENT '邮箱',
    is_anonymous TINYINT DEFAULT 0 COMMENT '是否匿名',
    form_data TEXT COMMENT '表单数据(JSON)',
    need_invoice TINYINT DEFAULT 0 COMMENT '是否需要发票',
    invoice_info TEXT COMMENT '发票信息(JSON)',
    together_id BIGINT COMMENT '一起捐ID',
    pay_method VARCHAR(32) COMMENT '支付方式',
    pay_no VARCHAR(64) COMMENT '支付单号',
    pay_status TINYINT DEFAULT 0 COMMENT '支付状态: 0待支付 1已支付 2已退款',
    pay_time DATETIME COMMENT '支付时间',
    message TEXT COMMENT '捐赠留言',
    certificate_id BIGINT COMMENT '关联证书ID',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_project_id (project_id),
    INDEX idx_user_id (user_id),
    INDEX idx_pay_time (pay_time)
) COMMENT '捐赠记录';

-- 一起捐
CREATE TABLE donate_together (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL COMMENT '项目ID',
    initiator_user_id BIGINT NOT NULL COMMENT '发起人',
    team_name VARCHAR(128) NOT NULL COMMENT '团队名称',
    team_description TEXT COMMENT '发起说明',
    target_amount DECIMAL(10,2) COMMENT '筹款目标',
    raised_amount DECIMAL(10,2) DEFAULT 0.00 COMMENT '已筹金额',
    per_limit DECIMAL(10,2) COMMENT '每人限额',
    donate_count INT DEFAULT 0 COMMENT '捐赠人次',
    poster_url VARCHAR(256) COMMENT '专题海报',
    status TINYINT DEFAULT 1 COMMENT '状态: 1进行中 2已结束',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_project_id (project_id)
) COMMENT '一起捐';

-- 冠名捐赠座位
CREATE TABLE donate_seat (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL COMMENT '项目ID',
    seat_no VARCHAR(32) COMMENT '座位号',
    seat_row VARCHAR(16) COMMENT '排',
    seat_col VARCHAR(16) COMMENT '列',
    status TINYINT DEFAULT 0 COMMENT '状态: 0可选 1已选 2已锁定',
    select_user_id BIGINT COMMENT '选择人',
    donate_record_id BIGINT COMMENT '关联捐赠记录',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_seat (project_id, seat_no)
) COMMENT '冠名捐赠座位';

-- 捐赠证书
CREATE TABLE donate_certificate (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    donate_record_id BIGINT NOT NULL COMMENT '捐赠记录ID',
    user_id BIGINT NOT NULL COMMENT '校友ID',
    certificate_no VARCHAR(32) NOT NULL UNIQUE COMMENT '证书编号',
    certificate_url VARCHAR(256) COMMENT '证书文件URL',
    design_config TEXT COMMENT '证书设计配置(JSON)',
    issue_time DATETIME COMMENT '颁发时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT '捐赠证书';

-- 捐赠留言
CREATE TABLE donate_message (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_id BIGINT NOT NULL COMMENT '项目ID',
    donate_record_id BIGINT COMMENT '捐赠记录ID',
    user_id BIGINT COMMENT '留言人',
    message TEXT NOT NULL COMMENT '留言内容',
    is_show TINYINT DEFAULT 1 COMMENT '是否公开显示',
    status TINYINT DEFAULT 0 COMMENT '审核状态: 0待审核 1已通过',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_project_id (project_id)
) COMMENT '捐赠留言';

-- ============================================================
-- 六、校友服务模块
-- ============================================================

-- 认证记录
CREATE TABLE auth_record (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '校友ID',
    auth_type VARCHAR(32) COMMENT '认证类型: real_name-实名 identity-身份',
    auth_method VARCHAR(32) COMMENT '认证方式: face-人脸 student-学籍 match teacher-教职工',
    auth_data TEXT COMMENT '认证提交数据(JSON)',
    match_archive_id BIGINT COMMENT '匹配到的档案ID',
    match_score DECIMAL(5,2) COMMENT '匹配分数',
    audit_status TINYINT DEFAULT 0 COMMENT '审核状态: 0待审核 1自动通过 2人工通过 3拒绝',
    audit_user_id BIGINT COMMENT '审核人',
    audit_remark VARCHAR(256) COMMENT '审核备注',
    audit_time DATETIME COMMENT '审核时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id)
) COMMENT '认证记录';

-- 学籍纠错申请
CREATE TABLE archive_correction (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '申请人',
    archive_type VARCHAR(32) COMMENT '档案类型: student/teacher',
    archive_id BIGINT COMMENT '档案ID',
    correction_data TEXT COMMENT '纠错数据(JSON)',
    attachment_urls TEXT COMMENT '证明材料(JSON数组)',
    status TINYINT DEFAULT 0 COMMENT '状态: 0待审核 1已通过 2已拒绝',
    audit_user_id BIGINT COMMENT '审核人',
    audit_remark VARCHAR(256) COMMENT '审核备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '学籍纠错申请';

-- 返校预约
CREATE TABLE visit_booking (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '预约人',
    visit_type VARCHAR(32) COMMENT '类型: personal-个人 group-团体',
    visit_date DATE NOT NULL COMMENT '预约日期',
    visitor_count INT DEFAULT 1 COMMENT '到访人数',
    companions TEXT COMMENT '陪同人员信息(JSON)',
    visit_purpose VARCHAR(256) COMMENT '来访目的',
    form_data TEXT COMMENT '表单数据(JSON)',
    status TINYINT DEFAULT 0 COMMENT '状态: 0待审核 1已通过 2已拒绝',
    audit_user_id BIGINT COMMENT '审核人',
    audit_remark VARCHAR(256) COMMENT '审核备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '返校预约';

-- 校友之家
CREATE TABLE alumni_home (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(128) NOT NULL COMMENT '名称',
    cover_img VARCHAR(256) COMMENT '封面图',
    description TEXT COMMENT '介绍',
    address VARCHAR(256) COMMENT '地址',
    longitude DECIMAL(10,7) COMMENT '经度',
    latitude DECIMAL(10,7) COMMENT '纬度',
    services TEXT COMMENT '服务项目(JSON)',
    status TINYINT DEFAULT 1 COMMENT '状态',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '校友之家';

-- 校友刊物
CREATE TABLE alumni_magazine (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(256) NOT NULL COMMENT '刊名',
    cover_img VARCHAR(256) COMMENT '封面图',
    category_id BIGINT COMMENT '分类ID',
    pdf_url VARCHAR(256) COMMENT 'PDF文件URL',
    read_url VARCHAR(256) COMMENT '在线浏览URL',
    description TEXT COMMENT '简介',
    publish_date DATE COMMENT '出版日期',
    view_count INT DEFAULT 0 COMMENT '阅读量',
    status TINYINT DEFAULT 1 COMMENT '状态',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '校友刊物';

-- ============================================================
-- 七、积分与商城模块
-- ============================================================

-- 积分记录
CREATE TABLE points_record (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '校友ID',
    points INT NOT NULL COMMENT '积分值(正为获得,负为消费)',
    action_type VARCHAR(64) COMMENT '行为类型: sign_in-签到 info_complete-完善信息 activity-参与活动 exchange-兑换',
    description VARCHAR(256) COMMENT '说明',
    relation_id BIGINT COMMENT '关联业务ID',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id)
) COMMENT '积分记录';

-- 商品分类
CREATE TABLE shop_category (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(64) NOT NULL COMMENT '分类名称',
    parent_id BIGINT DEFAULT 0 COMMENT '上级分类',
    icon VARCHAR(256) COMMENT '图标',
    sort INT DEFAULT 0 COMMENT '排序',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT '商品分类';

-- 纪念品商品
CREATE TABLE shop_product (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_name VARCHAR(128) NOT NULL COMMENT '商品名称',
    category_id BIGINT COMMENT '分类ID',
    cover_img VARCHAR(256) COMMENT '封面图',
    images TEXT COMMENT '商品图片(JSON)',
    price DECIMAL(10,2) NOT NULL COMMENT '价格',
    points_price INT DEFAULT 0 COMMENT '积分兑换所需积分',
    stock INT DEFAULT 0 COMMENT '库存',
    sales INT DEFAULT 0 COMMENT '销量',
    description TEXT COMMENT '商品描述',
    status TINYINT DEFAULT 1 COMMENT '状态: 1上架 0下架',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '纪念品商品';

-- 订单
CREATE TABLE shop_order (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_no VARCHAR(32) NOT NULL UNIQUE COMMENT '订单号',
    user_id BIGINT NOT NULL COMMENT '购买用户',
    product_id BIGINT NOT NULL COMMENT '商品ID',
    product_name VARCHAR(128) COMMENT '商品名称',
    quantity INT DEFAULT 1 COMMENT '数量',
    total_amount DECIMAL(10,2) COMMENT '总金额',
    points_used INT DEFAULT 0 COMMENT '使用积分',
    pay_method VARCHAR(32) COMMENT '支付方式',
    pay_no VARCHAR(64) COMMENT '支付单号',
    order_status VARCHAR(32) DEFAULT 'pending' COMMENT '订单状态: pending-待支付 paid-已支付 shipped-已发货 completed-已完成 cancelled-已取消 refunding-退款中 refunded-已退款',
    receiver_name VARCHAR(64) COMMENT '收货人',
    receiver_phone VARCHAR(20) COMMENT '收货电话',
    receiver_address VARCHAR(256) COMMENT '收货地址',
    express_company VARCHAR(64) COMMENT '快递公司',
    express_no VARCHAR(64) COMMENT '快递单号',
    pay_time DATETIME COMMENT '支付时间',
    ship_time DATETIME COMMENT '发货时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id)
) COMMENT '订单';

-- 优惠券
CREATE TABLE coupon_info (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    coupon_name VARCHAR(128) NOT NULL COMMENT '优惠券名称',
    coupon_type VARCHAR(32) COMMENT '类型: discount-折扣 amount-满减',
    face_value DECIMAL(10,2) COMMENT '面值',
    threshold DECIMAL(10,2) COMMENT '使用门槛',
    total_count INT COMMENT '发行总量',
    received_count INT DEFAULT 0 COMMENT '已领取数量',
    per_limit INT DEFAULT 1 COMMENT '每人限领',
    start_time DATETIME COMMENT '有效期开始',
    end_time DATETIME COMMENT '有效期结束',
    status TINYINT DEFAULT 1 COMMENT '状态',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT '优惠券';

-- 用户优惠券
CREATE TABLE user_coupon (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '用户ID',
    coupon_id BIGINT NOT NULL COMMENT '优惠券ID',
    use_status TINYINT DEFAULT 0 COMMENT '状态: 0未使用 1已使用 2已过期',
    use_time DATETIME COMMENT '使用时间',
    order_id BIGINT COMMENT '关联订单ID',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id)
) COMMENT '用户优惠券';

-- 抽奖活动
CREATE TABLE lottery_activity (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    activity_name VARCHAR(128) NOT NULL COMMENT '活动名称',
    start_time DATETIME COMMENT '开始时间',
    end_time DATETIME COMMENT '结束时间',
    per_day_limit INT DEFAULT 1 COMMENT '每人每天参与次数',
    description TEXT COMMENT '活动说明',
    status TINYINT DEFAULT 1 COMMENT '状态',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '抽奖活动';

-- 抽奖奖品
CREATE TABLE lottery_prize (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    activity_id BIGINT NOT NULL COMMENT '活动ID',
    prize_name VARCHAR(128) NOT NULL COMMENT '奖品名称',
    prize_image VARCHAR(256) COMMENT '奖品图片',
    prize_type VARCHAR(32) COMMENT '类型: coupon-优惠券 product-商品 points-积分',
    prize_value TEXT COMMENT '奖品值(JSON)',
    probability DECIMAL(5,4) COMMENT '中奖概率',
    total_count INT COMMENT '总数',
    remain_count INT COMMENT '剩余数量',
    sort INT DEFAULT 0 COMMENT '排序',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT '抽奖奖品';

-- 中奖记录
CREATE TABLE lottery_win_record (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    activity_id BIGINT NOT NULL COMMENT '活动ID',
    prize_id BIGINT NOT NULL COMMENT '奖品ID',
    user_id BIGINT NOT NULL COMMENT '中奖用户',
    verify_code VARCHAR(32) COMMENT '核销码',
    prize_status TINYINT DEFAULT 0 COMMENT '状态: 0待领取 1已领取 2已核销 3已过期',
    verify_time DATETIME COMMENT '核销时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id)
) COMMENT '中奖记录';

-- ============================================================
-- 八、内容管理模块
-- ============================================================

-- 内容分类
CREATE TABLE cms_category (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    category_name VARCHAR(64) NOT NULL COMMENT '分类名称',
    category_code VARCHAR(64) UNIQUE COMMENT '分类编码',
    parent_id BIGINT DEFAULT 0 COMMENT '上级分类',
    sort INT DEFAULT 0 COMMENT '排序',
    status TINYINT DEFAULT 1 COMMENT '状态',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT '内容分类';

-- 通知公告（内容管理独立表）
CREATE TABLE cms_notice (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(256) NOT NULL COMMENT '标题',
    cover_img VARCHAR(256) COMMENT '封面图',
    summary VARCHAR(512) COMMENT '摘要',
    content TEXT COMMENT '内容',
    view_count INT DEFAULT 0 COMMENT '浏览量',
    is_top TINYINT DEFAULT 0 COMMENT '是否置顶',
    status TINYINT DEFAULT 0 COMMENT '状态: 0草稿 1发布',
    publish_time DATETIME COMMENT '发布时间',
    create_by BIGINT COMMENT '创建人',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0
) COMMENT '通知公告';

-- 新闻资讯（内容管理独立表）
CREATE TABLE cms_news (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(256) NOT NULL COMMENT '标题',
    cover_img VARCHAR(256) COMMENT '封面图',
    summary VARCHAR(512) COMMENT '摘要',
    content TEXT COMMENT '内容',
    source_url VARCHAR(256) COMMENT '来源URL(外部链接)',
    news_type TINYINT DEFAULT 0 COMMENT '新闻类型: 0自建内容 1外部链接',
    view_count INT DEFAULT 0 COMMENT '浏览量',
    is_top TINYINT DEFAULT 0 COMMENT '是否置顶',
    status TINYINT DEFAULT 0 COMMENT '状态: 0草稿 1发布',
    publish_time DATETIME COMMENT '发布时间',
    create_by BIGINT COMMENT '创建人',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0
) COMMENT '新闻资讯';

-- 内容文章（旧表，保留用于内容分类关联的场景，逐步迁移）
CREATE TABLE cms_article (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(256) NOT NULL COMMENT '标题',
    category_id BIGINT COMMENT '分类ID',
    cover_img VARCHAR(256) COMMENT '封面图',
    summary VARCHAR(512) COMMENT '摘要',
    content TEXT COMMENT '内容',
    content_type VARCHAR(32) DEFAULT 'article' COMMENT '内容类型: article-图文 video-视频 audio-音频 link-链接 file-文件 ebook-电子书',
    media_url VARCHAR(256) COMMENT '媒体文件URL',
    source_url VARCHAR(256) COMMENT '来源URL(公众号文章等)',
    view_count INT DEFAULT 0 COMMENT '浏览量',
    is_top TINYINT DEFAULT 0 COMMENT '是否置顶',
    status TINYINT DEFAULT 0 COMMENT '状态: 0草稿 1发布',
    publish_time DATETIME COMMENT '发布时间',
    create_by BIGINT COMMENT '创建人',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0,
    INDEX idx_category_id (category_id)
) COMMENT '内容文章（旧表）';

-- 校友风采
CREATE TABLE cms_alumni_style (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT COMMENT '关联校友',
    title VARCHAR(256) NOT NULL COMMENT '标题',
    cover_img VARCHAR(256) COMMENT '封面图',
    summary VARCHAR(512) COMMENT '摘要',
    content TEXT COMMENT '内容',
    view_count INT DEFAULT 0 COMMENT '浏览量',
    is_top TINYINT DEFAULT 0 COMMENT '是否置顶',
    status TINYINT DEFAULT 1 COMMENT '状态',
    publish_time DATETIME COMMENT '发布时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0
) COMMENT '校友风采';

-- 意见反馈
CREATE TABLE feedback (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT COMMENT '反馈人',
    category_id BIGINT COMMENT '分类ID',
    content TEXT NOT NULL COMMENT '反馈内容',
    images TEXT COMMENT '图片(JSON)',
    reply_content TEXT COMMENT '回复内容',
    reply_user_id BIGINT COMMENT '回复人',
    reply_time DATETIME COMMENT '回复时间',
    status TINYINT DEFAULT 0 COMMENT '状态: 0待处理 1已回复 2已关闭',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '意见反馈';

-- 在线表单定义
CREATE TABLE online_form (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    form_name VARCHAR(128) NOT NULL COMMENT '表单名称',
    form_description TEXT COMMENT '表单说明',
    form_fields TEXT COMMENT '表单字段配置(JSON)',
    need_audit TINYINT DEFAULT 0 COMMENT '是否需要审核',
    status TINYINT DEFAULT 1 COMMENT '状态',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT '在线表单';

-- 在线表单数据
CREATE TABLE online_form_data (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    form_id BIGINT NOT NULL COMMENT '表单ID',
    user_id BIGINT COMMENT '提交人',
    form_data TEXT COMMENT '提交数据(JSON)',
    status TINYINT DEFAULT 0 COMMENT '状态: 0待审核 1已通过',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_form_id (form_id)
) COMMENT '在线表单数据';

-- ============================================================
-- 九、消息与通讯模块
-- ============================================================

-- 短信模板
CREATE TABLE msg_sms_template (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    template_name VARCHAR(64) NOT NULL COMMENT '模板名称',
    template_code VARCHAR(64) COMMENT '第三方模板编码',
    template_content TEXT COMMENT '模板内容',
    status TINYINT DEFAULT 1 COMMENT '状态',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT '短信模板';

-- 短信发送记录
CREATE TABLE msg_sms_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    template_id BIGINT COMMENT '模板ID',
    phone VARCHAR(20) NOT NULL COMMENT '接收手机号',
    content TEXT COMMENT '发送内容',
    send_status TINYINT DEFAULT 0 COMMENT '发送状态: 0待发送 1已发送 2发送失败',
    send_result TEXT COMMENT '发送结果',
    send_time DATETIME COMMENT '发送时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT '短信发送记录';

-- 邮件模板
CREATE TABLE msg_email_template (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    template_name VARCHAR(64) NOT NULL COMMENT '模板名称',
    subject VARCHAR(256) COMMENT '邮件主题',
    template_content TEXT COMMENT '模板内容(HTML)',
    status TINYINT DEFAULT 1 COMMENT '状态',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT '邮件模板';

-- 邮件发送记录
CREATE TABLE msg_email_log (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    template_id BIGINT COMMENT '模板ID',
    to_email VARCHAR(128) NOT NULL COMMENT '接收邮箱',
    subject VARCHAR(256) COMMENT '邮件主题',
    content TEXT COMMENT '邮件内容',
    send_status TINYINT DEFAULT 0 COMMENT '发送状态: 0待发送 1已发送 2发送失败',
    send_time DATETIME COMMENT '发送时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT '邮件发送记录';

-- 微信消息通知记录
CREATE TABLE msg_wx_notify (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '接收用户',
    openid VARCHAR(64) COMMENT '接收人openid',
    notify_type VARCHAR(32) COMMENT '通知类型',
    title VARCHAR(128) COMMENT '通知标题',
    content TEXT COMMENT '通知内容',
    jump_path VARCHAR(256) COMMENT '跳转小程序路径',
    read_status TINYINT DEFAULT 0 COMMENT '阅读状态: 0未读 1已读',
    send_time DATETIME COMMENT '发送时间',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id)
) COMMENT '微信消息通知';

CREATE TABLE user_name_card (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '当前用户ID',
    contact_user_id BIGINT NOT NULL COMMENT '联系人用户ID',
    contact_name VARCHAR(64) COMMENT '联系人姓名',
    contact_avatar VARCHAR(256) COMMENT '联系人头像',
    contact_company VARCHAR(128) COMMENT '联系人单位',
    contact_position VARCHAR(64) COMMENT '联系人职位',
    contact_phone VARCHAR(20) COMMENT '联系人电话',
    contact_college VARCHAR(64) COMMENT '联系人学院',
    contact_enrollment_year VARCHAR(10) COMMENT '联系人入学年',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0,
    INDEX idx_user_id (user_id),
    INDEX idx_contact_user_id (contact_user_id)
) COMMENT '名片夹/名片交换';

CREATE TABLE user_message (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL COMMENT '接收用户ID',
    title VARCHAR(128) COMMENT '消息标题',
    content TEXT COMMENT '消息内容',
    msg_type VARCHAR(32) DEFAULT 'system' COMMENT '消息类型: system/interaction/activity',
    related_id BIGINT COMMENT '关联业务ID',
    is_read TINYINT DEFAULT 0 COMMENT '是否已读: 0未读 1已读',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted TINYINT DEFAULT 0,
    INDEX idx_user_read (user_id, is_read, create_time DESC)
) COMMENT '用户消息';

-- ============================================================
-- 初始数据
-- ============================================================

INSERT INTO sys_user (username, password, nickname) VALUES ('admin', '$2a$10$NZ5o7r2E8xRQjBfVJHqE8OKn2h1r/oJ0J1Ka3WKQbYRXewpK4xBPC', '系统管理员');

INSERT INTO sys_role (role_name, role_code, role_sort) VALUES ('超级管理员', 'super_admin', 1), ('校友工作管理员', 'alumni_admin', 2), ('校友组织管理员', 'org_admin', 3), ('班级管理员', 'class_admin', 4);

INSERT INTO sys_menu (id, parent_id, menu_name, menu_type, path, component, icon, sort) VALUES
(1, 0, '校友管理', 'M', '/alumni', NULL, 'user', 1),
(2, 1, '校友数据库', 'C', 'database', 'alumni/database', '', 1),
(3, 1, '学生档案', 'C', 'student-archive', 'alumni/student-archive', '', 2),
(4, 1, '教职工档案', 'C', 'teacher-archive', 'alumni/teacher-archive', '', 3),
(5, 0, '审批中心', 'M', '/audit', NULL, 'check', 2),
(6, 0, '内容管理', 'M', '/content', NULL, 'document', 3),
(7, 0, '活动管理', 'M', '/activity', NULL, 'calendar', 4),
(8, 0, '捐赠管理', 'M', '/donation', NULL, 'money', 5),
(9, 0, '系统管理', 'M', '/system', NULL, 'setting', 6),
(10, 0, '数据大屏', 'M', '/dashboard', NULL, 'monitor', 7);

INSERT INTO sys_config (config_key, config_value, config_type, remark) VALUES
('system_name', '智慧校友系统', 'string', '系统名称'),
('system_logo', '', 'string', '系统Logo URL'),
('upload_max_size', '10', 'number', '上传文件最大大小(MB)'),
('upload_allow_types', 'jpg,jpeg,png,gif,pdf,doc,docx,xls,xlsx', 'string', '允许上传的文件类型'),
('points_sign_in', '5', 'number', '每日签到积分'),
('points_info_complete', '20', 'number', '完善信息奖励积分'),
('points_activity', '10', 'number', '参与活动基础积分'),
('sms_sign_name', '智慧校友', 'string', '短信签名'),
('sms_expire_minutes', '5', 'number', '短信验证码有效期(分钟)'),
('wx_app_name', '智慧校友', 'string', '小程序名称'),
('alumni_card_design', '{}', 'json', '校友卡默认卡面设计'),
('about_content', '<p>智慧校友系统为商丘师范学院校友服务平台</p>', 'html', '关于我们内容'),
('privacy_content', '<p>隐私政策内容待补充</p>', 'html', '隐私政策内容'),
('agreement_content', '<p>用户协议内容待补充</p>', 'html', '用户协议内容'),
('maintenance_mode', 'false', 'boolean', '是否维护模式');
