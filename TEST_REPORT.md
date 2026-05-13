# 智慧校友系统 - 测试报告

> 测试日期：2026-05-13  
> 测试范围：后端 API、管理后台前端、微信小程序、数据库设计  
> 测试方法：静态代码审查 + 业务逻辑分析  

---

## 一、问题总览

| 级别 | 数量 | 关键领域 |
|------|------|----------|
| 🔴 Critical | 16 | 密钥泄露、安全漏洞、数据丢失风险、核心功能缺失、死链 |
| 🟠 High | 28 | 业务逻辑缺陷、表单验证缺失、分页缺失、导出失败 |
| 🟡 Medium | 40 | 代码质量、异常处理、N+1查询、UI一致性 |
| 🟢 Low | 19 | 命名规范、优化建议 |

---

## 二、Critical 级问题

### C-1. Gateway CORS 配置存在安全漏洞

**文件**: `zhxy-server/zhxy-gateway/src/main/resources/application.yml:26`  
**描述**: `allowedOriginPatterns: "*"` 与 `allowCredentials: true` 同时使用。CORS 规范禁止通配符源与凭证一起使用，这允许任意网站发起携带凭证的请求。  
**修复**: 将 `allowedOriginPatterns` 改为具体域名列表。

### C-2. JWT 认证失败返回 403 而非 401

**文件**: `zhxy-server/zhxy-common/src/main/java/com/zhxy/common/security/JwtAuthFilter.java:47-49`  
**描述**: `JwtAuthFilter.doFilterInternal()` 中 catch 块仅 `log.debug()` 记录异常，不设置 401 响应。导致过期/无效 token 请求通过过滤器链后由 Spring Security 返回 403（无 JSON 体），API 调用方无法区分"未认证"与"无权限"。  
**修复**: 在 catch 块中设置 response status 401 并写入 JSON 错误体后 return。

### C-3. 微信 AppSecret 硬编码在源码中

**文件**: `zhxy-server/zhxy-modules/zhxy-system/src/main/resources/application.yml:63`  
**描述**: `secret: ${WX_SECRET:173397b6c1f52016ba9b148815ff6256}` — 默认值看起来是生产环境的真实微信小程序 AppSecret。任何能访问源码的人均可使用此密钥冒充小程序调用微信 API，获取用户敏感信息。  
**修复**: ① 立即在微信公众平台重置 AppSecret；② 删除默认值，仅从环境变量读取；③ 检查 git 历史，若已推送需清理。

### C-4. JWT 签名密钥硬编码默认值

**文件**: `zhxy-server/zhxy-modules/zhxy-system/src/main/resources/application.yml:46`  
**描述**: `secret: ${JWT_SECRET:zhxy-dev-jwt-secret-key-2026}` — 若生产环境未设置 `JWT_SECRET`，所有 Token 使用公开的弱密钥签名，任何人可伪造合法 JWT。  
**修复**: 删除默认值，未配置时启动报错退出；生产环境必须使用 256 位以上强随机密钥。

### C-5. 数据库密码弱默认值

**文件**: `zhxy-server/zhxy-modules/zhxy-system/src/main/resources/application.yml:10`  
**描述**: `password: ${DB_PASSWORD:123456}` — 默认数据库密码为最常见的弱密码。  
**修复**: 删除默认值，强制通过环境变量配置。

### C-6. 短信验证码明文记录到日志

**文件**: `zhxy-server/zhxy-modules/zhxy-system/src/main/java/com/zhxy/system/controller/WxAuthController.java:262`  
**描述**: `log.info("验证码已发送: phone={}, code={}", phone, code)` — 6 位短信验证码明文写入 INFO 级别日志。生产日志通常长期保留且多人可查阅，严重违反数据安全规范。  
**修复**: 移除 `code={}` 参数，仅记录 `phone`（也建议脱敏为 `phone={}***` 格式）。

### C-7. API 返回完整用户实体泄露敏感字段

**文件**: `AlumniUserController.java:43-46`、`AlumniDataController.java:83-86`  
**描述**: `GET /api/alumni/{id}` 和 `GET /api/admin/alumni/users/{id}` 返回完整 `AlumniUser` 实体，包含 `password`（bcrypt hash）、`idCard`（身份证号）、`openid`、`unionid`、`phone`。任何已认证用户可获得他人全部敏感信息。  
**修复**: 返回前清除 password/idCard/openid/unionid 字段，或使用 DTO 投影；管理端也应脱敏身份证号。

### C-8. 捐赠金额在支付前就已计入已筹金额

**文件**: `zhxy-server/zhxy-modules/zhxy-donate/src/main/java/com/zhxy/donate/controller/DonateController.java:146-149`  
**描述**: `donate()` 方法创建记录时 `payStatus=0`（待支付），但立即更新 `raised_amount`。用户创建捐赠记录但未支付也会增加已筹金额，导致统计数据不实。  
**修复**: 将 raised_amount 的更新移到支付确认回调中。

### C-9. 校友数据库查询参数映射错误

**文件**: `zhxy-server/zhxy-modules/zhxy-alumni/src/main/java/com/zhxy/alumni/controller/AlumniUserController.java:34`  
**描述**: `if (college != null) wrapper.eq(AlumniUser::getEducation, college);` — 参数名为 `college` 但查询的是 `education` 字段。用户选择学院筛选时，实际按学历筛选，结果完全错误。  
**修复**: 改为 `wrapper.eq(AlumniUser::getCollege, college)`。

### C-10. 统计数据标签映射错误

**文件**: `zhxy-server/zhxy-modules/zhxy-alumni/src/main/java/com/zhxy/alumni/controller/AlumniDataController.java:476-479`  
**描述**: `statByCollege()` SQL 按 `education` 分组，但接口名和返回字段都暗示是"学院统计"。  
**修复**: 将 SQL 中 `education` 改为 `college`，或重命名接口为 `statByEducation`。

### C-11. 数据库索引建错列

**文件**: `docs/db/zhxy-schema.sql`（alumni_user 表）  
**描述**: `INDEX idx_college (education)` — 索引名为 college 却建在 education 列上。按学院查询时无法使用此索引，全表扫描。  
**修复**: 删除错误索引，在 college 列重建 idx_college，在 education 列新建 idx_education。

### C-12. 微信小程序 BASE_URL 硬编码为 localhost

**文件**: `zhxy-mini/src/api/request.js:7`  
**描述**: `export const BASE_URL = ENV.development;` — 生产环境构建的代码仍然请求 localhost:9000，所有 API 调用均失败。  
**修复**: 使用 `process.env.NODE_ENV === 'production' ? ENV.production : ENV.development`。

### C-13. 小程序首页 4 个导航链接指向不存在的页面

**文件**: `zhxy-mini/src/pages/index/index.vue:322,334,340,346`  
**描述**: 首页导航到 `/pages/famous/list`、`/pages/famous/detail`、`/subpages/service/album-detail`、`/pages/find/enterprise-detail`，这些页面均未在 `pages.json` 注册，点击后白屏。  
**修复**: 在 pages.json 中注册对应页面，或改为已有页面路径。

### C-14. 管理员创建校友时不验证手机号唯一性

**文件**: `zhxy-server/zhxy-modules/zhxy-alumni/src/main/java/com/zhxy/alumni/controller/AlumniDataController.java:37-55`  
**描述**: `createUser()` 直接保存用户，未检查手机号是否已存在。管理员可创建重复手机号的校友记录。  
**修复**: 保存前查询手机号是否已存在，若存在则返回错误或提示合并。

### C-15. 用户合并功能不完整 —— 遗留关联数据

**文件**: `zhxy-server/zhxy-modules/zhxy-alumni/src/main/java/com/zhxy/alumni/controller/AlumniDataController.java:101-118`  
**描述**: `mergeUsers()` 仅迁移 tag、card、org_member、class_member 四张表，遗漏了 activity_signup、donate_record、points_record、square_post、square_comment、square_like、user_message、user_name_card、user_coupon、auth_record、archive_correction、visit_booking 等至少 12 张关联表。被合并用户的这些数据将成为孤立记录。  
**修复**: 补充所有关联表的数据迁移语句。

### C-16. 校友广场（square）页面无法从 TabBar 触达

**文件**: `zhxy-mini/src/pages.json`  
**描述**: `pages/square/index` 已在主包注册但不在 5 个 tabBar 项中，首页也无入口卡片，用户无法找到此页面。  
**修复**: 在首页添加"校友广场"入口卡片，或将其集成到现有导航中。

### C-17. 数据库存在两套重复功能的表

**文件**: `docs/db/zhxy-schema.sql`  
**描述**: `sys_notice` 和 `cms_notice` 都是"通知公告"表；`visit_booking` 和 `school_booking` 都是"返校预约"表。数据分散在两张表中，审计、统计、维护均困难。  
**修复**: 选择保留一套表，废弃另一套并进行数据迁移。

---

## 三、High 级问题

### 后端 (Backend)

#### H-1. 管理后台 15+ 个表单无验证规则
**文件**: `zhxy-admin/src/views/alumni/database.vue`, `tags.vue`, `famous.vue`, `social/org-manage.vue`, `social/class-manage.vue`, `donate/index.vue`, `config/index.vue`, `config/message.vue`, `config/coupon.vue`, `config/lottery.vue`, `config/album.vue`, `content/index.vue`  
**描述**: 以上所有表单均未绑定 `:rules` 属性，用户可以提交空白或无效数据。  
**修复**: 每个 `<el-form>` 添加 `:rules` 绑定，至少包含必填字段验证。

#### H-2. 路由守卫无角色权限控制
**文件**: `zhxy-admin/src/router/index.js:199-212`  
**描述**: `beforeEach` 仅检查 token 存在性，不检查用户角色。任何已登录用户可访问所有管理页面。  
**修复**: 在路由 meta 中添加 roles 字段，守卫中比对用户角色。

#### H-3. 13 个列表页无分页功能
**文件**: `tags.vue`, `history-dept.vue`, `org-manage.vue`, `class-manage.vue`, `config/index.vue`（角色和用户）, `config/message.vue`, `config/coupon.vue`, `config/lottery.vue`, `config/album.vue`, `donate/index.vue`, `audit/*.vue`  
**描述**: 这些页面一次性加载全部数据，无分页控件。数据量增大后将导致页面卡顿甚至浏览器崩溃。  
**修复**: 添加 `el-pagination` 组件并接入后端分页 API。

#### H-4. 校友活动管理页无创建/编辑功能
**文件**: `zhxy-admin/src/views/activity/index.vue`  
**描述**: 活动管理页仅有列表展示和"发布/取消"操作，无法创建或编辑活动。  
**修复**: 添加活动创建/编辑弹窗，包含标题、类型、时间、地点、人数等字段。

#### H-5. 教职工档案导出使用 window.open 无法携带 Token
**文件**: `zhxy-admin/src/views/alumni/teacher-archive.vue:307-308`  
**描述**: `window.open('/api/admin/alumni/teacher-archive/export')` 不发送 Authorization 头，请求会返回 401。  
**修复**: 使用 axios 请求（`responseType: 'blob'`）后触发浏览器下载。

#### H-6. 历史院系导出 API 调用参数错误
**文件**: `zhxy-admin/src/views/alumni/history-dept.vue:159`  
**描述**: `get('/admin/alumni/history-dept/export', {}, { responseType: 'blob' })` — 封装的 `get` 函数只接受 2 个参数 (url, params)，第三个参数被忽略，响应按 JSON 处理导致导出失败。  
**修复**: 使用 `service.get(url, { params, responseType: 'blob' })`。

#### H-7. 重置密码时明文显示在 Toast
**文件**: `zhxy-admin/src/views/config/index.vue:408-411`  
**描述**: `ElMessage.success(\`密码已重置为 ${newPassword}\`)` — 生成的密码明文显示在通知中，任何看到屏幕的人均可获取。  
**修复**: 使用弹窗展示密码并提示用户保存，或发送短信通知用户。

#### H-8. Social 管理页多 Tab 共用分页状态
**文件**: `zhxy-admin/src/views/social/index.vue:84-88`  
**描述**: 4 个 Tab（组织/班级/帖子/企业）共用一个 `<el-pagination>` 和一套 `total`/`page` 变量，切换 Tab 时分页状态错乱。  
**修复**: 每个 Tab 维护独立的分页状态。

#### H-9. 全局异常处理器缺少关键异常类型
**文件**: `zhxy-server/zhxy-common/src/main/java/com/zhxy/common/exception/GlobalExceptionHandler.java`  
**描述**: 缺少以下异常处理器：
- `MethodArgumentNotValidException`（@Valid 校验失败，当前仅处理 `BindException`）
- `HttpMessageNotReadableException`（请求 JSON 格式错误）
- `AuthenticationException`（Spring Security 认证失败，目前无拦截 → 500）
- `MaxUploadSizeExceededException`（文件超大）
- `HttpRequestMethodNotSupportedException`（请求方法错误）
- `NoHandlerFoundException`（404）

**修复**: 添加对应的 `@ExceptionHandler` 方法。

#### H-10. 活动报名无重复报名检查
**文件**: `zhxy-server/zhxy-modules/zhxy-alumni/src/main/java/com/zhxy/alumni/controller/SocialController.java:300-312`  
**描述**: `signupActivity()` 不检查用户是否已报名、活动是否已满员、报名是否已截止。用户可以无限次重复报名。  
**修复**: 添加：① 唯一性检查 ② 人数上限检查 ③ 报名截止时间检查。

#### H-11. 创建班级无重名检查
**文件**: `zhxy-server/zhxy-modules/zhxy-alumni/src/main/java/com/zhxy/alumni/controller/SocialController.java:244-261`  
**描述**: `createClass()` 不检查同名+同入学年+同学院是否已存在，可创建重复班级。  
**修复**: 创建前查询重名班级。

#### H-12. 微信注册产生孤儿用户记录
**文件**: `zhxy-server/zhxy-modules/zhxy-system/src/main/java/com/zhxy/system/controller/WxAuthController.java:342-360`  
**描述**: 重新绑定手机号注册时，代码创建全新 `AlumniUser` 记录（newUser），原用户记录不被删除，成为孤立数据。  
**修复**: 复用现有用户记录，通过 updateById 更新字段；或明确标记旧记录为废弃。

#### H-13. 抽奖功能存在竞态条件

**文件**: `zhxy-server/zhxy-modules/zhxy-alumni/src/main/java/com/zhxy/alumni/controller/AlumniServiceController.java:153-170`  
**描述**: `draw()` 方法使用 `SELECT ... FOR UPDATE` 获取奖品行锁，但 `Math.random()` 概率计算在 Java 内存中进行，与后续 `remain_count` 递减不在同一事务原子操作中。高并发时可能导致超发或多扣。此外概率之和可能不为 1.0，导致有库存却无人中奖。  
**修复**: 将抽奖逻辑移到独立 Service 方法，使用 `@Transactional(propagation = REQUIRES_NEW)`；概率归一化处理；使用 `SecureRandom`。

#### H-14. 捐赠不校验项目状态和时间窗口

**文件**: `zhxy-server/zhxy-modules/zhxy-donate/src/main/java/com/zhxy/donate/controller/DonateController.java:129`  
**描述**: `donate()` 仅判断 `project == null`，不检查 `status == 1`（进行中）或 `endTime`（已过期）。用户可向已暂停/已结束的项目捐款。  
**修复**: 添加 status 和 endTime 校验。

#### H-15. 多表写入缺少 @Transactional 保护

**文件**: `AlumniDataController.java:37-55`（createUser + createCard）、`:101-118`（mergeUsers）、`:304-325`（famousFromUser）  
**描述**: createUser 先保存用户再保存校友卡，若校友卡保存失败用户记录已持久化；mergeUsers 中 JDBC update 与 MyBatis removeBatchByIds 混用无事务保护。  
**修复**: 在涉及多表写操作的方法上添加 `@Transactional`。

### 数据库 (Database)

#### H-16. 缺少 42 个外键约束
**文件**: `docs/db/zhxy-schema.sql`  
**描述**: 核心关联表缺少外键：`alumni_user_tag`、`square_post.user_id`、`square_like.user_id`、`donate_record.user_id`、`points_record.user_id`、`shop_order.user_id`、`alumni_enterprise.user_id` 等均无 FK，可产生孤儿数据。  
**修复**: 逐步添加外键约束（先清理已有孤儿数据）。

#### H-17. school_booking 表使用 CHAR 存储日期
**文件**: `docs/db/zhxy-migration-fix.sql`（school_booking 表）  
**描述**: `booking_date CHAR(10)`、`in_time CHAR(10)`、`out_time CHAR(10)`、`graduation_year CHAR(4)` 使用字符串存储日期/时间，无法利用 MySQL 日期函数和索引。  
**修复**: 改为 `DATE`、`TIME`、`YEAR` 类型。

#### H-18. school_booking 表主键使用 INT 而非 BIGINT
**文件**: `docs/db/zhxy-migration-fix.sql`（school_booking / school_booking_companion 表）  
**描述**: 项目中所有其他表使用 `BIGINT` 主键，独此表使用 `INT`（最大值 21 亿），不一致且可能溢出。  
**修复**: 改为 `BIGINT AUTO_INCREMENT`。

#### H-19. 缺少 27 个关键索引
**文件**: `docs/db/zhxy-schema.sql`  
**描述**: 高频查询列未建索引，包括：`school_booking(status, booking_date)`、`donate_record(pay_status)`、`shop_order(order_status)`、`alumni_enterprise(status)`、`alumni_card(card_status)`、`activity_info(status, end_time)`、`feedback(status)`、`archive_correction(status)` 等。  
**修复**: 按查询模式添加对应索引。

### 小程序 (Mini Program)

#### H-20. 一起捐页面"加入"按钮无点击事件
**文件**: `zhxy-mini/src/pages/donate/together.vue:21`  
**描述**: `<button class="btn-join">加入</button>` 没有 `@click` 处理器，按钮完全无效。  
**修复**: 添加 `@click="joinTeam(team)"` 并实现逻辑。

#### H-21. 人脸识别前未验证姓名和身份证已填写
**文件**: `zhxy-mini/src/pages/auth/realname.vue:62-92`  
**描述**: `startFaceRecognition()` 可被随时触发（点击摄像头区域），未检查 realName 和 idCard 是否已填写，将空值传给微信 API。  
**修复**: 函数开头添加必填字段检查。

#### H-22. 校友卡申请不检查身份认证状态
**文件**: `zhxy-mini/src/pages/alumni-card/index.vue:187-203`  
**描述**: `applyCard()` 仅检查 `needRegister`，未检查 `identityAuthStatus`。页面说明"完成身份认证后可申请"，但代码未强制此规则。  
**修复**: 添加 `identityAuthStatus !== 1` 检查。

#### H-23. 预约详情页完整展示身份证号
**文件**: `zhxy-mini/src/pages/booking/form.vue:35`  
**描述**: `{{ detailData.idCard }}` 不脱敏展示 18 位身份证号，存在隐私泄露风险。  
**修复**: 前 6 后 4 中间用星号替代：`idCard.replace(/^(.{6}).+(.{4})$/, '$1****$2')`。

#### H-24. 401 响应时仅清除 token 不清除 userId
**文件**: `zhxy-mini/src/api/request.js:40-46,52-58`  
**描述**: 收到 401 时只调用 `uni.removeStorageSync('token')`，残留的 `userId` 仍在 localStorage 和 Pinia store 中，造成状态不一致。  
**修复**: 同时清除 userId 并重置 user store。

#### H-25. Admin 端 110 处静默异常吞噬
**文件**: 24 个 Admin Vue 文件  
**描述**: `catch (e) { /* ignore */ }` 模式大规模使用。虽然 axios 拦截器会弹错误提示，但页面的 loading 状态在 catch 中不重置，导致按钮永久转圈。  
**修复**: 统一在 catch 块中重置 loading 状态，或统一用 finally 处理。

#### H-26. 校友分类统计全量加载到内存
**文件**: `zhxy-server/zhxy-modules/zhxy-alumni/src/main/java/com/zhxy/alumni/controller/SocialController.java:75-86`  
**描述**: `alumniCategories()` 执行 `.list()` 加载所有已认证校友到内存再计算分组统计。10 万+校友时 OOM。  
**修复**: 使用 SQL GROUP BY 在数据库层面聚合。

#### H-27. 审核模块完全绕过 MyBatis Plus 用原始 JDBC
**文件**: `zhxy-server/zhxy-modules/zhxy-alumni/src/main/java/com/zhxy/alumni/controller/AdminAuditController.java`  
**描述**: 整个审核控制器用 `JdbcTemplate` + 硬编码表名/SQL 实现，无类型安全、无 Entity/Service 层。审核类型新增/修改需同时改 4 处 switch 语句（list/approve/reject/delete），极易出错。  
**修复**: 重构为使用对应的 Entity 和 Service 层。

#### H-28. 捐赠项目详情返回空消息列表
**文件**: `zhxy-server/zhxy-modules/zhxy-donate/src/main/java/com/zhxy/donate/controller/DonateController.java:109`  
**描述**: `wxGetProject()` 中 `List<DonateMessage> messages = new ArrayList<>()` 注释写"通过 jdbc 查询"但从未实现，始终返回空数组。  
**修复**: 实现消息查询逻辑或移除该字段。

---

## 四、Medium 级问题（摘要）

### 后端
- M-1. `AlumniDataController.batchClearMajors()` 使用 `majorService.remove(null)` 无保护地删除全表
- M-2. `WxAuthController` 无 logout 端点，JWT 无黑名单机制，token 签发后只能等过期
- M-3. `SocialController.myOrgs()` 和 `myManagedOrgs()` 循环内逐条查组织信息，N+1 查询
- M-4. `DonateController` 中 `honorRoll` 将原始密码（bcrypt hash）字段暴露在查询中
- M-5. `AuthController.archive-correction` 使用 raw JDBC 插入，表 `archive_correction` 未创建对应的 Entity/Mapper
- M-6. `WxAuthController.login` 开发模式使用 `Math.abs(code.hashCode())` 生成 openid，`Integer.MIN_VALUE` 取绝对值仍为负数（Java Bug）
- M-7. `SecurityConfig` 中 CSRF 禁用合理，但未添加 rate limiting 保护登录端点（仅部分端点有 @RateLimit）
- M-8. `SocialController.searchAlumni` 接受 `alumniType` 参数但查询中未使用
- M-9. Admin 端错误提示重复：axios 拦截器 + 视图层双重 Toast
- M-10. `ElMessageBox.confirm` 取消操作与真实 API 错误的 catch 无法区分

### 数据库
- M-11. `alumni_user.real_name` 允许 NULL——核心身份字段无 NOT NULL 约束
- M-12. `alumni_student_archive.student_no` 和 `alumni_teacher_archive.teacher_no` 允许 NULL
- M-13. `sys_user_role`、`sys_role_menu` 缺少 create_time/update_time 审计字段
- M-14. `school_booking_companion` 完全无 create_time/update_time
- M-15. 8 张表缺少 default 值（deleted, update_time）
- M-16. `user_name_card.contact_enrollment_year` 为 VARCHAR 而非 INT/YEAR
- M-17. 部分表缺少 `deleted` 软删除字段（school_booking, lottery_prize, feedback, online_form 等）
- M-18. `visit_booking` 和 `school_booking` 命名冲突、字段结构不同

### 小程序
- M-19. `uni.request` 未配置 timeout，弱网下请求可能无限挂起
- M-20. 所有页面无错误状态 UI（加载失败无重试按钮）
- M-21. 活动/组织页面无下拉刷新（已列表页有，不一致）
- M-22. 注册/登录后跳转逻辑不统一（注册跳我的、登录跳我的、token 过期跳首页）
- M-23. App.vue 强制所有未登录用户跳转欢迎页，公开内容不可见
- M-24. 校友卡页初始加载无 loading 状态，闪烁"无校友卡"提示
- M-25. Token 状态多处直接访问 storage 而非通过 Pinia store

### Admin 前端
- M-26. `config/index.vue` 密码重置用 `Math.random()`（非密码学安全）
- M-27. `audit/index.vue` 表有 checkbox 选择列但无批量审批功能
- M-28. `registered-users.vue` 仅有查看和删除，无编辑功能
- M-29. `student-archive.vue` 导出按钮调用 stub 函数
- M-30. `localStorage` JSON 解析无 try-catch 保护，数据损坏时应用崩溃

---

## 五、Low 级问题（摘要）

- L-1. `school_booking` 字段 name 长度 30 不够（中文 utf8mb4 每字最多 12 字节）
- L-2. 表前缀不一致：`alumni_*` vs `user_*` vs `org_`/`class_` 无前缀
- L-3. `donate_*`（动词）建议改为 `donation_*`（名词）
- L-4. `sys_notice` 与 `cms_notice` 命名冲突
- L-5. `CmsController.deleteCategory()` 硬删除，未检查关联文章
- L-6. Admin `content/index.vue` 使用 `ElMessageBox` 但未 import `ElMessage`
- L-7. Admin `donate/index.vue` 同上
- L-8. Admin 部分页面 `fetchData()` 在 `<script setup>` 顶层调用而非 `onMounted`
- L-9. 小程序 `zhxy-icon` 在 user/index.vue 中 import 但未使用
- L-10. 小程序预约表单毕业年份可输入 1800 等非法值
- L-11. 数据库字符序建议使用 `utf8mb4_0900_ai_ci`（MySQL 8.0+）替代 `utf8mb4_unicode_ci`
- L-12. `shop_order.order_status` 使用 VARCHAR(32) 存 8 种状态，建议改为 TINYINT
- L-13. Admin 部分分页缺少 `sizes` 选项（page size 选择器）
- L-14. Admin sidebarCollapsed 状态在 store 中定义但未在任何地方消费
- L-15. Admin content/index.vue placeholder 提示支持 HTML，若以后用 v-html 需配 DOMPurify
- L-16. 小程序所有页面空状态组件不统一（有的用 zhxy-empty-state，有的用 view.empty）
- L-17. 小程序的 `needRegister` 从 phone 字段派生而非使用后端返回值
- L-18. 部分表缺少 `ENGINE=InnoDB DEFAULT CHARSET=utf8mb4` 显式声明

---

## 六、业务逻辑未实现清单

对照需求文档 `zhxy-requirements.txt`，以下功能需求尚未实现：

### 6.1 校友数据库管理
- [ ] 保存查询模板功能（需求 1.3）
- [ ] 树形结构快速过滤（学院→年级→学历）（需求 1.4）
- [ ] 校友卡片直接转为知名校友（需求 1.7）
- [ ] 智能标签自动添加（需求 1.8）（`AlumniDataController.executeSmartTags` 有入口但 `tagService.applySmartTag` 需确认实现）
- [ ] 批量发送短信/邮件（需求 1.5, 1.12）
- [ ] 校友数据按多维度统计（需求 1.11）——目前仅实现按学历/毕业年统计
- [ ] 认证数据按时间趋势统计（需求 1.11）

### 6.2 校友服务（管理端）
- [ ] 微信公众号文章快速导入（需求 2.1.6/7）
- [ ] 活动草稿功能（需求 2.1.15）
- [ ] 活动自定义报名表单字段（需求 2.1.15）
- [ ] 活动扫码签到/扫码枪签到（需求 2.1.15）
- [ ] 刊物 PDF 上传自动转换移动端格式（需求 2.1.19）
- [ ] 校友之家预约记录管理（需求 2.1.22）
- [ ] 会长/秘书长/联络员管理（需求 2.1.23）
- [ ] 认证流程/类型/字段/规则配置（需求 2.1.27）
- [ ] 校友卡显示/审核/权益配置（需求 2.1.28）
- [ ] 积分值配置（需求 2.1.32）
- [ ] 在线表单收集工具（需求 2.1.21）
- [ ] 大屏展示配置（需求 2.1.24）

### 6.3 校友服务（小程序端）
- [ ] 人脸识别活体检测（需求 2.2.4）——微信原生人脸 API 是否已接入需验证
- [ ] 九宫格同学姓名验证（需求 2.2.7）——`AuthController.classmateVerify` 有入口，需确认完整实现
- [ ] 自动弹窗引导完善信息（需求 2.2.3/8）
- [ ] 服务大厅轮播图/项目配置（需求 2.2.11）
- [ ] 班级排名/凝聚值计算（需求 2.2.13）
- [ ] 座位选座捐赠（需求 2.2.20）
- [ ] 荣誉勋章自动发放（需求 2.2.22）
- [ ] 捐赠证书自动生成下载（需求 2.2.22）

### 6.4 系统集成
- [ ] 统一身份认证对接（需求 3.1）
- [ ] 数据中心数据对接（需求 3.2）
- [ ] 访客系统集成（需求 3.3）
- [ ] 操作日志审计（需求 1.7）
- [ ] 等保二级安全设计（需求 4）

---

## 七、修复建议优先级

### 立即修复（阻塞上线）
1. C-3/C-4/C-5（配置文件中的硬编码密钥 — 立即重置微信密钥并清理 git 历史）
2. C-6（短信验证码明文日志）
3. C-7（API 泄露密码 hash / 身份证号）
4. C-12（小程序 BASE_URL 硬编码为 localhost）
5. C-13（小程序 4 个死链）
6. C-1（CORS 安全漏洞）
7. C-8（捐赠金额提前计入 — 财务数据准确性）
8. C-9（校友查询参数映射错误 — 用户可见错误结果）

### 本迭代修复
9. H-1 ~ H-3（Admin 表单验证 / 路由权限 / 分页）
10. H-9（异常处理器补全）
11. H-10 ~ H-12（活动/班级/注册逻辑缺陷）
12. H-13（抽奖竞态条件）
13. H-14（捐赠项目状态校验）
14. H-15（多表写入事务保护）
15. H-16 ~ H-19（数据库索引和外键）
16. H-20 ~ H-24（小程序关键 Bug）
17. C-11（数据库索引错列）
18. C-14 ~ C-17（数据完整性问题）

### 下迭代修复
12. H-4 ~ H-8, H-11 ~ H-12（功能补全）
13. 所有 Medium 级问题
14. 6.1 ~ 6.4 中勾选的功能需求

---

> 测试报告结束。以上问题均基于代码静态审查和需求文档对照分析，建议结合集成测试验证。
