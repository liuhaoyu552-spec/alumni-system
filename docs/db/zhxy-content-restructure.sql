-- ============================================================
-- 内容管理重构：拆分为独立表
-- 通知公告 → cms_notice
-- 新闻资讯 → cms_news
-- 校友风采 → cms_alumni_style (已有)
-- 校友企业 → alumni_enterprise (已有)
-- ============================================================

-- 通知公告表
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

-- 新闻资讯表
CREATE TABLE cms_news (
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
) COMMENT '新闻资讯';

-- 数据迁移（可选）：将 cms_article 中的数据迁移到新表
-- 通知公告迁移
INSERT INTO cms_notice (title, cover_img, summary, content, view_count, is_top, status, publish_time, create_by, create_time, update_time, deleted)
SELECT a.title, a.cover_img, a.summary, a.content, a.view_count, a.is_top, a.status, a.publish_time, a.create_by, a.create_time, a.update_time, a.deleted
FROM cms_article a
INNER JOIN cms_category c ON a.category_id = c.id
WHERE c.category_code = 'notice' AND a.deleted = 0;

-- 新闻资讯迁移
INSERT INTO cms_news (title, cover_img, summary, content, view_count, is_top, status, publish_time, create_by, create_time, update_time, deleted)
SELECT a.title, a.cover_img, a.summary, a.content, a.view_count, a.is_top, a.status, a.publish_time, a.create_by, a.create_time, a.update_time, a.deleted
FROM cms_article a
INNER JOIN cms_category c ON a.category_id = c.id
WHERE c.category_code = 'news' AND a.deleted = 0;
