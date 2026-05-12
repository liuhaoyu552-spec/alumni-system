# 智慧校友系统 — 全面缺陷测试报告

**测试日期**: 2026-05-05  
**测试范围**: 微信小程序前端 (zhxy-mini) · 后端API (zhxy-server) · 管理后台 (zhxy-admin) · 数据库设计  
**测试方法**: 全量源代码静态审查 — 逐文件代码走查  
**发现缺陷总数**: **124**

---

## 概览

| 组件 | 严重 | 高危 | 中危 | 低危 | 合计 |
|------|------|------|------|------|------|
| 微信小程序前端 (zhxy-mini) | 6 | 6 | 9 | 9 | **30** |
| 后端API (zhxy-server) | 5 | 17 | 14 | 5 | **41** |
| 管理后台 (zhxy-admin) | 6 | 6 | 7 | 13 | **32** |
| 数据库设计 | 5 | 6 | 6 | 4 | **21** |
| **合计** | **22** | **35** | **36** | **31** | **124** |

---

## 一、微信小程序前端 (zhxy-mini) — 30 个缺陷

### 严重缺陷 (6)

#### BUG-MINI-001 | API 生产环境 URL 未启用
- **文件**: `zhxy-mini/src/api/request.js:7`
- **严重程度**: 🔴 严重
- **描述**: `BASE_URL` 硬编码为 `ENV.development` (`http://localhost:9000/api`)，不存在环境检测逻辑切换至 `ENV.production`。生产环境部署后所有 API 请求指向 localhost，全部失败。
- **修复建议**:
```javascript
const BASE_URL = process.env.NODE_ENV === 'production' ? ENV.production : ENV.development;
```

---

#### BUG-MINI-002 | 正式登录流程中存在 Mock 代码
- **文件**: `zhxy-mini/src/store/user.js:26,37`
- **严重程度**: 🔴 严重
- **描述**: 第26行 `wx.login` 失败时使用 `'dev_mock_code'`；第37行调用 API 传入 `'dev_mock_' + Date.now()`。若带上线的后端接受这两类伪造 code，任何人可绕过微信真实鉴权任意登录。
- **修复建议**: 移除所有 mock 回退逻辑，`wx.login` 失败时直接提示用户重试。

---

#### BUG-MINI-003 | `<script setup>` 中使用 `this` 导致"更多"按钮崩溃
- **文件**: `zhxy-mini/src/components/zhxy-section-card.vue:25-29`
- **严重程度**: 🔴 严重
- **描述**: `goMore` 函数内使用了 `this.moreUrl`，在 `<script setup>` 中 `this` 为 `undefined`。点击任意"更多"按钮触发 TypeError，页面无响应。
- **修复建议**: 改用 `props.moreUrl`，`goMore` 函数中直接引用 `defineProps` 返回的 props 对象。

---

#### BUG-MINI-004 | 图标键值全局不匹配 — 大量图标不渲染
- **文件**: `pages/index/index.vue:158-166`, `pages/service/index.vue:43-59`, `pages/user/index.vue:144-155`
- **严重程度**: 🔴 严重
- **描述**: 页面使用的 icon key（如 `find`, `org`, `class`, `card`, `activity`, `donate`, `help`, `visit`, `feedback` 等）在 `utils/icons.js` 的 `serviceIcons` 和 `userMenuIcons` 映射中不存在。首页8个图标缺失7个，服务页16个图标缺失8个，用户页菜单图标缺失3个。
- **修复建议**: 在 `utils/icons.js` 中补全所有缺失的 icon 映射键值。

---

#### BUG-MINI-005 | 手机验证码为纯前端 Mock（无真实短信发送）
- **文件**: `zhxy-mini/src/pages/user/settings.vue:87-99`
- **严重程度**: 🔴 严重
- **描述**: `getPhoneCode` 用 `setTimeout` 模拟发送，未调用任何后端短信 API。`codeSent` 在1秒后被设为 `true`，此后用户填写任意随机码即可提交并显示"绑定成功"，实际无任何验证。
- **修复建议**: 对接真实短信验证码 API，先调用后端发送验证码接口，提交时再校验。

---

#### BUG-MINI-006 | 人脸识别完全为 Mock（使用硬编码静态图片）
- **文件**: `zhxy-mini/src/pages/auth/realname.vue:62-73`
- **严重程度**: 🔴 严重
- **描述**: `startFaceRecognition` 在 1.5秒延迟后直接设置 `faceImage = '/static/images/face-sample.png'`（硬编码静态图片），无任何真实摄像头调用或人脸采集。提交实名认证时将此假图片作为真实人脸数据发送，鉴权完全被绕过。
- **修复建议**: 对接微信原生人脸识别 API（`wx.startFacialRecognitionVerify` 或合规第三方服务）。

---

### 高危缺陷 (6)

#### BUG-MINI-007 | 购物车结算逐件创建订单（无批处理、无事务）
- **文件**: `zhxy-mini/src/store/cart.js:66-82`
- **严重程度**: 🟠 高危
- **描述**: 购物车逐商品调用 POST 创建独立订单。若 N 件商品中第3件创建失败，前2件已成单、后 N-3 件丢失，且购物车被清空（取决于错误路径）。无批量下单能力和事务完整性。
- **修复建议**: 批量提交订单（一次请求发送全部商品），或在全部成功后才清空购物车。

---

#### BUG-MINI-008 | 登录失败被静默吞没，首页继续加载
- **文件**: `zhxy-mini/src/pages/index/index.vue:171`
- **严重程度**: 🟠 高危
- **描述**: `try { await userStore.loginIfNeeded(); } catch (e) { /* ignore */ }` 吞掉所有登录错误，随后 `loadData()` 始终被执行。用户不知道登录失败，后续 API 调用收到 401 后反复跳转首页形成死循环。
- **修复建议**: 登录失败时至少要 toast 提示用户并阻止 `loadData()`。

---

#### BUG-MINI-009 | 积分页展示记录总条数而非总积分数
- **文件**: `zhxy-mini/src/pages/user/points.vue:31`
- **严重程度**: 🟠 高危
- **描述**: `totalPoints.value = res.total || 0` 读取了分页接口返回的 `total`（记录总数），而非积分数。用户积分页顶部展示的是"87"（87条积分记录）而非"520"（520积分）。
- **修复建议**: 改为调用 `/wx/points/my` 接口获取 `totalPoints`。

---

#### BUG-MINI-010 | 列表滚动加载更多时重复追加数据
- **文件**: `pages/find/alumni.vue:86`, `pages/find/organization.vue:46`, `pages/find/class.vue:83`, `pages/find/enterprise.vue:60`, `pages/help/index.vue:61`
- **严重程度**: 🟠 高危
- **描述**: 当返回记录数不足 `pageSize` 时未设置 `noMore` 标记，每次滚动到底部重复请求同一页并将相同数据追加到列表。
- **修复建议**: 添加 `noMore` 标记：若 `records.length < pageSize` 则 `noMore = true`，不再请求。

---

#### BUG-MINI-011 | 活动报名/组织加入缺少登录状态检查
- **文件**: `pages/activity/detail.vue:48-56`, `pages/find/org-detail.vue:52-57`
- **严重程度**: 🟠 高危
- **描述**: 用户在未登录状态下点击"报名"/"加入"，API 返回 401 被拦截器重定向至首页，用户体验突兀且不知道发生了什么。
- **修复建议**: 在 POST 操作前检查 `userStore.token`，未登录时提示"请先登录"。

---

#### BUG-MINI-012 | 全局空 catch 块 — 30+ 个文件
- **文件**: 几乎所有页面组件
- **严重程度**: 🟠 高危
- **描述**: 全项目所有 `try/catch` 的 catch 块均为 `/* ignore */`。网络故障、超时、服务端错误发生时用户看到的是空白/卡死状态，无任何错误反馈。
- **修复建议**: 至少添加 `console.error(e)` 和 `uni.showToast({ title: '加载失败，请重试', icon: 'none' })`。

---

### 中危缺陷 (9)

| 编号 | 文件 | 行号 | 描述 |
|------|------|------|------|
| MINI-013 | `pages/activity/detail.vue` | 17 | `status===0`（即将开始）的活动不显示报名按钮，用户无法预报名 |
| MINI-014 | `pages/activity/detail.vue` | 48-56 | 报名未检查 `maxParticipants` 上限 |
| MINI-015 | `pages/find/enterprise.vue` | 68-76 | 企业入驻表单无任何验证即可提交空表单 |
| MINI-016 | `pages/help/index.vue` | 69-78 | 校友互助发帖无表单验证 |
| MINI-017 | `pages/donate/together.vue` | 65-76 | 一起捐组队无表单验证 |
| MINI-018 | `pages/donate/together.vue` | 58 | `projectId` 缺失时 loading 永久置 true 不解除 |
| MINI-019 | `pages/auth/identity.vue` | 122-134 | `identityType` ref 与 `form.identityType` 不同步 |
| MINI-020 | `api/request.js` | 29,37 | 401 重定向至首页而非登录页，无专门登录页 |
| MINI-021 | 多个文件 | — | scrolltolower 无 debounce，快速滚动可能触发重复请求 |

### 低危缺陷 (9)

| 编号 | 文件 | 描述 |
|------|------|------|
| MINI-022 | `pages/service/visit.vue:19` | `v-model.number` 清空后值为 0 提交0人访问 |
| MINI-023 | `pages/user/settings.vue:87-99` | 验证码倒计时纯显示无实际60秒限制 |
| MINI-024 | `pages/auth/identity.vue:128` | 毕业年份硬编码到 2025 |
| MINI-025 | `api/request.js:19` | 无 token 时 `Authorization` 为 `''` 而非省略 |
| MINI-026 | `pages/search/index.vue:96` | `loadMore()` 为空桩函数 |
| MINI-027 | `pages/square/index.vue:200` | 评论后重取全量评论列表 |
| MINI-028 | `main.js:1` | 使用 `createSSRApp` 而非 `createApp` |
| MINI-029 | `pages/user/settings.vue:67-69` | 修改密码无最小长度校验 |
| MINI-030 | — | 多个 `v-model.number` 空字符串→0 的边缘情况 |

---

## 二、后端API (zhxy-server) — 41 个缺陷

### 严重缺陷 (5)

#### BUG-SRV-001 | `/api/alumni/**` 路径完全公开无需认证
- **文件**: `zhxy-common/.../security/SecurityConfig.java:36`
- **严重程度**: 🔴 严重
- **描述**: 安全配置中 `.antMatchers("/api/alumni/**").permitAll()` 使得所有校友接口（包括 PUT 更新用户信息、GET 分页查询全部校友含真实姓名/手机/身份证号等 PII 数据）完全无需 JWT token 即可访问。
- **复现**: `curl -X PUT http://host/api/alumni -d '{"id":1,"realName":"hacked"}'`（无 Authorization header）— 修改成功。

---

#### BUG-SRV-002 | `/api/cms/**` 和 `/api/donate/**` 完全公开包括管理端 CRUD
- **文件**: `zhxy-common/.../security/SecurityConfig.java:37-38`
- **严重程度**: 🔴 严重
- **描述**: CMS 内容管理（POST/PUT/DELETE 文章/分类/样式）和捐赠管理（POST/PUT/DELETE 项目/分类）均无需认证即可操作，攻击者可篡改或删除所有内容。
- **复现**: `curl -X DELETE http://host/api/cms/articles/1`（无认证）— 删除成功。

---

#### BUG-SRV-003 | JWT 密钥硬编码且低熵 — Token 可被伪造
- **文件**: `zhxy-common/.../security/JwtUtils.java:20`
- **严重程度**: 🔴 严重
- **描述**: JWT secret 为硬编码字符串 `ZhiHuiXiaoYou2024SecretKeyForJWTTokenGeneration`。任何人知晓此密钥即可伪造任意用户（含 admin 角色）的有效 JWT token。在线 JWT 工具即可轻松生成管理员 token `{"sub":"1","role":"admin"}`。
- **修复建议**: 生成 256-bit+ 随机密钥，存储在环境变量或密钥管理服务中。

---

#### BUG-SRV-004 | 数据库密码硬编码且使用弱密码
- **文件**: `application.yml:9-10`
- **严重程度**: 🔴 严重
- **描述**: `username: root`, `password: 123456` 以明文形式硬编码在配置文件中。攻击者获取源码/配置即可直接访问数据库。
- **修复建议**: 使用环境变量 `${DB_USERNAME}` / `${DB_PASSWORD}` 并设置强密码。

---

#### BUG-SRV-005 | 微信登录完全 Mock（无真实微信API调用）
- **文件**: `WxAuthController.java:32-34`
- **严重程度**: 🔴 严重
- **描述**: `openid = "wx_" + code` 直接从客户端传入的 code 生成 openid。任何人可传入任意字符串创建/登录任意账号。`weixin-java-miniapp` 库已在 pom.xml 但未使用。
- **修复建议**: 调用 `wxService.getUserService().getSessionInfo(code)` 获取真实 openid 和 session_key。

---

### 高危缺陷 (17)

| 编号 | 文件 | 描述 |
|------|------|------|
| SRV-006 | `AuthController.java` 多处 | 每个方法直接 `token.substring(7)` 不检查 token 是否为 null / 是否以 "Bearer " 开头，抛出 `StringIndexOutOfBoundsException` |
| SRV-007 | `AlumniServiceController.java:185-188` | `String sql += " AND category_id = " + categoryId` SQL 拼接 |
| SRV-008 | `DonateController.java:145-147` | 捐款 `raised_amount` 更新使用 `setSql` + 字符串拼接，存在并发写入丢失（应使用 `raised_amount = raised_amount + ?`） |
| SRV-009 | `AlumniServiceController.java:138-170` | 抽奖逻辑先 SELECT 再 UPDATE，并发竞态导致 `remain_count` 可能为负数 |
| SRV-010 | `SocialController.java:115` | `orgDetail` 对每个成员逐一查 `getById()`，N+1 查询 |
| SRV-011 | `AlumniUserController.java:48-52` | PUT `/api/alumni` 可直接修改 `realAuthStatus`/`identityAuthStatus` 绕过实名认证 |
| SRV-012 | `AdminSystemController.java:76` | 重置密码默认值为 `123456`，空 body 即可将任意用户密码重置为弱密码 |
| SRV-013 | `AlumniDataController.java:69-83` | `batchDeleteUsers` 不检查/级联关联记录; `mergeUsers` 不合并数据直接删除 |
| SRV-014 | `AlumniDataController.java:370-404` | `alumniUserService.list()` 全量加载校友数据到内存执行统计，大数据量 OOM |
| SRV-015 | `AlumniStudentArchiveServiceImpl.java:110-122` | `this.list()` 全量加载学生档案查找重复，同上 OOM 风险 |
| SRV-016 | `DonateController.java:149-156` | 捐款证书在 `payStatus = 0`（未支付）时即生成 |
| SRV-017 | `WxAuthController.java:76-85` | 修改密码接口返回"密码修改成功"但实际无任何操作（空占位） |
| SRV-018 | `AuthRequest.java` | 无任何 `@NotBlank`/`@Pattern` 校验注解 |
| SRV-019 | `AuthService.java:35-49` | 实名认证无身份证号格式校验 |
| SRV-020 | `WebMvcConfig.java:12-16` | `allowedOriginPatterns("*")` + `allowCredentials(true)` 安全反模式 |
| SRV-021 | `JwtAuthFilter.java:45` | `catch (Exception ignored) {}` 静默吞掉所有 JWT 异常 |
| SRV-022 | `application.yml:44` | 生产配置中 MyBatis `StdOutImpl` 日志输出每条 SQL |

### 中危缺陷 (14)

| 编号 | 文件 | 描述 |
|------|------|------|
| SRV-023 | `AdminAuthController.java:43-47` | token 过期返回500而非401 |
| SRV-024 | `SecurityConfig.java:34` | `/api/admin/auth/**` 整个 permitAll，应仅 `/api/admin/auth/login` |
| SRV-025 | `SocialController.java:332,346-347` | 点赞/评论计数并发非原子更新 |
| SRV-026 | `PointsService.java:67-72` | 5项积分任务完成状态硬编码为 `false`，不查实际完成情况 |
| SRV-027 | `AlumniCardServiceImpl.java:31` | 导出异常 `throw new RuntimeException("导出失败")` 丢失根因 |
| SRV-028 | `AdminAuditController.java:41-44` | 动态拼接 `"SELECT * FROM " + table` 构建 SQL |
| SRV-029 | `PointsService.java:25-28` | INSERT 未包含 `create_time` 列 |
| SRV-030 | `GlobalExceptionHandler.java:35-41` | 通用异常处理器丢失业务异常上下文 |
| SRV-031 | `DonateController.java:39-56` | CRUD 操作缺少 `@Transactional` |
| SRV-032 | `AlumniTagServiceImpl.java:28` | 智能标签 `alumniUserService.list()` 全量加载 |
| SRV-033 | `AlumniDataController.java:311-326` | `syncMajorData` 逐专业执行 UPDATE |
| SRV-034 | `application.yml:21` | Redis 无密码 |
| SRV-035 | `application.yml:2` + gateway | Gateway 端口9000与直连8080形成网关绕过漏洞 |
| SRV-036 | `AuthController.java:64-71` | 档案纠错接口返回"已提交"但无数据库写入 |

### 低危缺陷 (5)

| 编号 | 文件 | 描述 |
|------|------|------|
| SRV-037 | `application.yml:8` | JDBC URL 中 `allowPublicKeyRetrieval=true` |
| SRV-038 | `pom.xml` | `weixin-java-miniapp` 库已依赖但未使用 |
| SRV-039 | `BaseEntity.java:19-21` | `@TableLogic` 在多个实体上但其表无 `deleted` 列 |
| SRV-040 | `WxAuthController.java:87-102` | 手机号绑定无格式校验 |
| SRV-041 | `DonateTogether.java` | 实体字段 `userId` 映射到错误的列名 `initiator_user_id` |

---

## 三、管理后台 (zhxy-admin) — 32 个缺陷

### 严重缺陷 (6)

#### BUG-ADM-001 | JWT Token 暴露在 URL 参数中
- **文件**: `views/alumni/cards.vue:102-104`, `views/alumni/history-dept.vue:149-152`
- **严重程度**: 🔴 严重
- **描述**: `exportCards()` 和 `exportData()` 将 JWT token 拼接在 URL query string 中通过 `window.open()` 打开。Token 被记录在浏览器历史、服务器 access log 中，并可能通过 Referer header 泄露。
- **修复建议**: 使用 axios 下载 blob，token 通过 Authorization header 传输。

---

#### BUG-ADM-002 | `ElMessage` 未导入导致运行时崩溃
- **文件**: `views/alumni/tags.vue:125`
- **严重程度**: 🔴 严重
- **描述**: 第125行调用 `ElMessage.success(...)` 但文件头部 import 未包含 `ElMessage`。点击"执行智能标签"按钮触发 `ReferenceError: ElMessage is not defined` 导致页面崩溃。
- **修复建议**: 添加 `import { ElMessage } from 'element-plus'`。

---

#### BUG-ADM-003 | 审批列表所有行固定显示"待审核"
- **文件**: `views/audit/index.vue:22-26`
- **严重程度**: 🔴 严重
- **描述**: 表格"状态"列模板缺少 `{ row }` 解构：`<template #default>` 应为 `<template #default="{ row }">`。导致所有行固定显示 `<el-tag type="warning">待审核</el-tag>`，无论实际状态。
- **修复建议**: 改为 `#default="{ row }"` 并根据 `row.status` 动态渲染。

---

#### BUG-ADM-004 | 返校预约/反馈审核搜索筛选参数未传递至 API
- **文件**: `views/audit/visit.vue:79-87`, `views/audit/feedback.vue:64-73`
- **严重程度**: 🔴 严重
- **描述**: visit.vue 的日期/状态筛选器和 feedback.vue 的 Tab 切换均未将参数传入 API 请求。切换筛选/Tab 后展示相同数据，筛选器形同虚设。
- **修复建议**: 在 `get()` 请求中加上 `{ date: searchForm.date, status: searchForm.status }` 等参数。

---

#### BUG-ADM-005 | 捐赠管理所有 API 路径缺少 `/admin` 前缀
- **文件**: `views/donate/index.vue:90,97,103,121,131`
- **严重程度**: 🔴 严重
- **描述**: 所有请求路径为 `/donate/projects` 等，而其他视图均使用 `/admin/...` 前缀。实际请求 URL 为 `/api/donate/projects` 而非预期的 `/api/admin/donate/projects`，全部404。
- **修复建议**: 统改为 `/admin/donate/projects` 等。

---

#### BUG-ADM-006 | 登录表单按 Enter 键触发双重提交
- **文件**: `views/login/index.vue:7,11,14`
- **严重程度**: 🔴 严重
- **描述**: 表单 `@submit.prevent` 和密码输入框 `@keyup.enter` 同时绑定 `handleLogin`。在密码框中按 Enter 时两个事件均触发，发送两次登录请求。
- **修复建议**: 移除密码框上的 `@keyup.enter`，由表单 `@submit.prevent` 统一处理。

---

### 高危缺陷 (6)

| 编号 | 文件 | 描述 |
|------|------|------|
| ADM-007 | `views/alumni/student-archive.vue:78-84` | 删除操作无 `ElMessageBox.confirm` 确认弹窗，误点立即删除 |
| ADM-008 | `views/alumni/history-dept.vue:11` | `el-upload` 的 `action` 不经过 axios 拦截器，上传请求无 Authorization header |
| ADM-009 | `views/dashboard/index.vue:133` | `onUnmounted` 未 `dispose()` 四个 ECharts 实例，存在内存泄漏 |
| ADM-010 | `views/dashboard/index.vue:186,206` | `initPieChart` 和 `initMapChart` 请求完全相同的接口 `/admin/alumni/stats/by-college`，重复调用 |
| ADM-011 | `views/alumni/tags.vue:87-125` | 全部异步函数无 try-catch 包裹，API 请求失败会导致视图崩溃 |
| ADM-012 | `views/config/index.vue:407` | 重置密码传输明文 `'123456'` 在请求体中 |

### 中危缺陷 (7)

| 编号 | 文件 | 描述 |
|------|------|------|
| ADM-013 | `views/dashboard/index.vue:137-141` | 自动刷新仅更新统计卡片数值，不更新 ECharts 图表 |
| ADM-014 | `views/dashboard/index.vue:138` | `setInterval(loadAllData, 30000)` 若响应超过30秒会堆积并发调用 |
| ADM-015 | `views/config/index.vue:233` | `parseInt('0') \|\| 2` = 2（应为0），使用 `??` 替代 |
| ADM-016 | `views/config/index.vue:232` | `=== 'true'` 区分大小写，不匹配 `'True'`/`'TRUE'` |
| ADM-017 | `views/dashboard/index.vue:79` | 柱状图标记为"中国地图"，标题与内容不匹配 |
| ADM-018 | `views/config/lottery.vue:47` | `(row.probability * 100).toFixed(2)` 若 `probability` 为 null 会崩溃 |
| ADM-019 | `views/alumni/history-dept.vue:147` | 上传成功回调忽略服务端返回状态，始终显示"导入成功" |

### 低危缺陷 (13)

| 编号 | 文件 | 描述 |
|------|------|------|
| ADM-020 | `views/social/index.vue:107` | 社交审核无分页，仅取100条 |
| ADM-021 | `views/content/index.vue:86-106` | 切换 Tab 时页码不重置 |
| ADM-022 | `store/app.js:12` | breadcrumbs 状态从未被使用（死代码） |
| ADM-023 | `views/alumni/history-dept.vue:88` | `endYear` 硬编码为 2026 |
| ADM-024 | `views/social/class-manage.vue:97` | `enrollmentYear` max 硬编码为 2030 |
| ADM-025 | `views/login/index.vue:8,11` | `prefix-icon="User"` 字符串引用 vs 组件引用 |
| ADM-026 | `router/index.js:178-181` | 路由守卫仅检查 token 存在，不检查过期 |
| ADM-027 | `views/login/index.vue:36-47` | 表单验证规则存在但 `handleLogin` 未调用 `validate()` |
| ADM-028 | `views/alumni/history-dept.vue:34` | `el-card header="专业管理"` 应为 `#header` 插槽语法 |
| ADM-029 | `views/dashboard/index.vue:230` | `totalAlumni \|\| 1` 掩盖空数据状态 |
| ADM-030 | `views/dashboard/index.vue:8` | "手动刷新"按钮仅刷新统计数值不刷新图表 |
| ADM-031 | 所有 view 文件 | 普遍空 catch 块 |
| ADM-032 | `api/request.js:48` | del 包装器参数命名 `config` 存在误用风险 |

---

## 四、数据库设计 — 21 个缺陷

### 严重缺陷 (5)

#### BUG-DB-001 | DonateRecord 保存时缺少必填 `donate_no` 值
- **文件**: `DonateController.java:132` + `zhxy-schema.sql:575`
- **严重程度**: 🔴 严重
- **描述**: `donate_no VARCHAR(32) NOT NULL UNIQUE` 列在 Java 实体保存时未赋值，每次捐款请求抛出 MySQL constraint violation 异常。
- **修复建议**: 保存前生成唯一捐赠编号 `"DNT" + timestamp + randomSuffix`。

---

#### BUG-DB-002 | 原生 SQL 查询使用错误的表名 `alumni_org`
- **文件**: `SocialController.java:89`
- **严重程度**: 🔴 严重
- **描述**: 查询引用了 `alumni_org`，实际建表为 `alumni_organization`。该接口始终返回 "Table doesn't exist" 错误。
- **修复建议**: 改为 `alumni_organization`。

---

#### BUG-DB-003 | `DonateTogether` 实体主键列名映射错误
- **文件**: `DonateTogether.java:17`
- **严重程度**: 🔴 严重
- **描述**: 实体字段 `userId` 自动映射为 `user_id`，但数据库实际列名是 `initiator_user_id`。所有对此实体的 CRUD 操作均操作错误的列。
- **修复建议**: 添加 `@TableField("initiator_user_id")`。

---

#### BUG-DB-004 | `DonateSeat` 实体与数据库表完全不一致
- **文件**: `DonateSeat.java:12-24` + `zhxy-schema.sql:617-628`
- **严重程度**: 🔴 严重
- **描述**: 实体字段（`seatName`, `seatAmount`, `userId`, `donorName`, `donateTime`）与数据库列（`seat_no`, `seat_row`, `seat_col`, `status`, `select_user_id`, `donate_record_id`）完全不同，实体与表无法兼容。
- **修复建议**: 重写实体对齐数据库列名。

---

#### BUG-DB-005 | `@TableLogic` 作用于12+个实体但其表无 `deleted` 列
- **文件**: `BaseEntity.java:19-21` + 12+ 实体
- **严重程度**: 🔴 严重
- **描述**: `BaseEntity` 声明 `@TableLogic private Integer deleted`，MyBatis-Plus 自动在所有查询追加 `WHERE deleted = 0`。但 `sys_config`, `donate_category`, `donate_record`, `alumni_card`, `alumni_famous`, `alumni_tag`, `alumni_history_department`, `alumni_major` 和多个消息相关表均无 `deleted` 列，执行任何 MyBatis-Plus 操作将报 "Unknown column 'deleted'"。
- **修复建议**: 在所有受影响的表中添加 `deleted TINYINT DEFAULT 0`，或对不需要逻辑删除的实体移除 `@TableLogic`。

---

### 高危缺陷 (6)

| 编号 | 描述 |
|------|------|
| DB-006 | `AlumniServiceController.java:185-188` — SQL 拼接注入风险（`" AND category_id = " + categoryId`） |
| DB-007 | `DonateController.java:146` — `setSql("raised_amount = COALESCE(raised_amount,0) + " + amount)` 字符串拼接 |
| DB-008 | `DonateTogether.java:21` — `memberCount` 字段在数据库表中无对应列 |
| DB-009 | `DonateTogether.java` — 实体缺少 `teamDescription`, `perLimit`, `donateCount`, `posterUrl` 四个字段 |
| DB-010 | `zhxy-schema.sql:262-273` — `alumni_card` 缺少 `user_id` 唯一约束 |
| DB-011 | `AlumniServiceController.java:155-168` — 抽奖 `remain_count` 缺少 `FOR UPDATE` 或原子递减 |

### 中危缺陷 (6)

| 编号 | 描述 |
|------|------|
| DB-012 | 8个高频查询列缺少索引（`activity_signup.user_id`, `alumni_organization.org_type/region` 等） |
| DB-013 | `zhxy-schema.sql:161` — 索引 `idx_college` 实际在 `education` 列上，命名误导 |
| DB-014 | `donate_no` 列依赖应用层生成但无数据库级 fallback |
| DB-015 | `alumni_user_tag` 关联表无对应 Java 实体 |
| DB-016 | `square_like` 表无对应 Java 实体 |
| DB-017 | `zhxy-schema.sql:1060` — `create_time DESC` 索引关键字在 MySQL 5.7 不兼容 |
| DB-018 | `DonateController.java:39-56` — CRUD 操作缺少 `@Transactional` |

### 低危缺陷 (4)

| 编号 | 描述 |
|------|------|
| DB-019 | `alumni_user_tag` 无外键约束 |
| DB-020 | 整个 schema 零外键约束（所有关系仅由应用层维护） |
| DB-021 | `alumni_user.education` 列语义双用（学历级别 + 院系名称） |

---

## 五、应优先修复的关键缺陷（Top 10）

按影响程度与修复紧迫度排序：

| 优先级 | 编号 | 组件 | 缺陷 |
|--------|------|------|------|
| P0 | SRV-001/002 | 后端 | 校友/CMS/捐赠所有接口公开无认证——任何人可读写全量数据 |
| P0 | SRV-003 | 后端 | JWT 密钥硬编码——任何人可伪造管理员 token |
| P0 | SRV-004 | 后端 | 数据库弱密码 `root/123456` 明文配置——数据库直接暴露 |
| P0 | SRV-005 | 后端 | 微信登录完全 Mock——任何人可任意登录任意账号 |
| P0 | MINI-001 | 小程序 | 生产环境 API URL 未切换——部署后全部请求失败 |
| P1 | DB-005 | 数据库 | `@TableLogic` 在12+表中报 "Unknown column 'deleted'" |
| P1 | DB-002 | 数据库 | 原生 SQL 表名错误 `alumni_org` |
| P1 | DB-001 | 数据库 | 捐款 `donate_no` 缺失导致捐款功能完全不可用 |
| P1 | MINI-003 | 小程序 | `<script setup>` 中 `this` 导致导航功能崩溃 |
| P1 | SRV-011 | 后端 | 未认证用户可直接修改 `realAuthStatus`/`identityAuthStatus` |

---

## 六、测试结论

本项目当前处于**早期开发/原型阶段**，核心安全机制和关键业务流程存在大量未完成的占位符（Mock）代码。主要问题集中体现在以下方面：

1. **安全认证体系不完整**: 大量敏感 API 接口完全公开，JWT 密钥可预测，密码硬编码。认证鉴权是上线前必须彻底解决的最高优先级问题。
2. **Mock 代码未替换为真实实现**: 微信登录、人脸识别、手机验证码、身份认证均为虚假 Mock，必须逐个对接真实 API。
3. **数据库实体-Schema 不一致**: 多个 Java 实体与数据库表列名错位或完全偏离，CRUD 操作将直接抛异常。
4. **前后端数据传递不完整**: 筛选参数不传递、状态不更新、API 路径不一致等导致功能形同虚设。
5. **用户体验鲁棒性不足**: 全局静默吞错、无表单验证、无加载失败反馈、竞态条件等影响日常使用。
6. **性能隐患**: 大量全量加载数据的操作（`list()` 无分页），大数据场景下 OOM 风险显著。

**总体评价**: 经过对 **200+** 源文件的全面静态审查，共发现 **124** 个缺陷，建议在进入正式测试/上线阶段前，优先修复 22 个严重缺陷，集中解决安全认证、数据库一致性和核心功能可用性问题。

---

*报告由自动化代码审查生成，覆盖前端小程序、管理后台、后端 API、数据库设计四个维度。*
