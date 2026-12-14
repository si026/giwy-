# 瓜子二手车（模仿） · 课程综合网页开发项目

**24001011026 司雅博**

高级网页设计 I · 三级项目（自选 · 模仿类，模仿瓜子二手车官网）

**发布地址（GitHub 公开仓库）**：https://github.com/si026/giwy- （分支 master）

**本地访问地址**：http://localhost:1026/index.html

## 项目简介

前后端分离的二手车交易平台（模仿站）：

- 前端：原生 HTML / CSS / JavaScript（零框架），`frontend/` 目录，首页含 Canvas 粒子动画 + 自动轮播
- 后端：Node.js + Express，RESTful + MVC 风格，所有接口以 `/api/` 为前缀，端口固定 **1026**，并以 `express.static` 托管 `frontend/`
- 数据库：Supabase（PostgreSQL），三张表 `si_car`（36 条车源）、`si_user`（8 个账号）、`si_order`（10 条订单）；后端通过 `@supabase/supabase-js` 访问
- 登录鉴权：scrypt 密码加密 + JWT（7 天有效），token 存 localStorage，未登录访问后台自动跳转登录页

## 测试账号

| 用户名 | 密码 | 角色 |
|---|---|---|
| admin | 123456 | 管理员（可进入后台） |
| zhangsan / lisi / wangwu 等 | 123456 | 普通用户 |

## 目录结构

```
AGENTS.md                 开发规范
readme.md                 项目说明（本文件）
si_prompt.md              提示词记录（只追加，30 条）
si_interface.md           接口文档（根目录交付版）
si_database.md            数据库文档（根目录交付版，可完整重建）
start.bat                 一键启动后端服务
frontend/                 前端页面
  index.html              首页（搜索、绿色标语、买车/卖车双卡片、轮播、Canvas 动画）
  cars.html               买车（车源列表：品牌筛选 / 搜索 / 排序 / 历史）
  direct.html             直卖场（个人车源直卖）
  sell.html               高价卖车（卖车流程 + 预约表单）
  faq.html                常见问题
  about.html              关于我们
  login.html              登录（图形验证码）
  register.html           注册（正则校验 + 图形验证码）
  profile.html            个人中心（我的资料 / 我的订单 / 修改密码）
  favorites.html          我的收藏（本地存储收藏的车源，可取消收藏）
  admin.html              后台仪表盘（ECharts 图表）
  admin-cars.html         后台-车源管理
  admin-users.html        后台-用户管理
  admin-orders.html       后台-订单管理
  car-detail.html         车源详情（实拍图 + 档案 / 检测 / 流程 / 同品牌推荐，detail 页，不列入首页导航）
  desktop.html            添加到桌面（安装指引）
  global.html             Global（海外版介绍）
  mini.html               小程序（扫码入口）
  app.html                下载 APP
  ai.html                 AI 选车助手（大模型对话）
  css/ js/ images/ fonts/ 样式、脚本与静态资源
  images/cars/            36 台车源实拍 / 示意图（5 张本人拍摄实车照片 + 30 张 AI 生成示意图，全部本地文件）
  fonts/                  iconfont 图标字体（本人 iconfont 项目「司雅博1026」，28 个图标含 8 个品牌车标，本地文件）
  js/vendor/echarts.min.js  本地 ECharts（非 CDN 引用）
backend/                  后端
  app.js                  Express 入口
  routes/                 路由（/api）
  controllers/            控制器
  middleware/             登录与管理权限校验
  models/                 数据访问（公开 / 管理端 Supabase 客户端）
  utils/                  密码加密、JWT
  .env                    Supabase、JWT 配置（已加入 .gitignore）
  si_interface.md         接口记录（只追加）
  si_database.md          数据库记录（只追加，可完整重建）
```

## 运行方式

1. 在 `backend/.env` 中填写 `SUPABASE_URL`、`SUPABASE_KEY`、`SUPABASE_SERVICE_KEY`、`JWT_SECRET`
2. 双击根目录 `start.bat`，或手动执行：

```bash
cd backend
cnpm i          # 或 npm i
node app.js
```

3. 浏览器访问 <http://localhost:1026>

## 前台页面（17 页 + 后台 4 页）

| 页面 | 地址 | 说明 |
|---|---|---|
| 首页（一级） | /index.html | 搜索、绿色标语首屏、买车/卖车双卡片、热门轮播、Canvas 粒子动画 |
| 买车/列表（二级） | /cars.html | 车源列表：品牌筛选、关键词搜索、排序、搜索历史 |
| 车源详情（三级） | /car-detail.html?si_id=1 | URL 传参加载单车源 |
| 高价卖车 | /sell.html | 卖车流程、预约表单（手机号校验 + 验证码倒计时） |
| 直卖场 | /direct.html | 个人车源直卖，默认最新上架 |
| 常见问题 | /faq.html | 折叠式问答 |
| 关于我们 | /about.html | 姓名学号、技术栈、页面导航 |
| 登录 | /login.html | 图形验证码、表单校验、token 保持 |
| 注册 | /register.html | 用户名/手机号/邮箱正则校验 |
| 个人中心 | /profile.html | 我的资料、我的订单、修改密码 |
| 添加到桌面 | /desktop.html | 浏览器安装指引 |
| Global | /global.html | 海外版介绍（英文文案） |
| 小程序 | /mini.html | 小程序扫码入口与特点 |
| 下载APP | /app.html | APP 下载与功能说明 |
| AI 选车助手 | /ai.html | 基于站内车源的大模型选车对话 |
| 我的收藏 | /favorites.html | 读取本地收藏的车源快照，可一键取消收藏 |
| 离线提示 | /offline.html | PWA 断网兜底页，可重新加载或返回首页 |
| 后台仪表盘 | /admin.html | 统计卡 + 品牌柱状图 + 7 天趋势 + 状态环形图（ECharts） |
| 后台-车源管理 | /admin-cars.html | 增删改查 + 搜索 + 分页 |
| 后台-用户管理 | /admin-users.html | 增删改查 + 搜索 + 分页 |
| 后台-订单管理 | /admin-orders.html | 增删改查 + 搜索 + 分页 |

> 后台管理页面与前台共用同一套 Supabase 数据，未登录访问会自动跳转登录页。

## 接口

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | /api/health | 健康检查 |
| GET | /api/cars | 车源列表（si_brand、si_keyword、si_sort、si_fuel、si_price_min/max） |
| GET | /api/cars/brands | 品牌统计 |
| GET | /api/cars/price-ranges | 价格区间分布（首页图表） |
| POST | /api/cars/:si_id/view | 车源浏览量 +1（详情页访问统计） |
| GET | /api/cars/:si_id | 车源详情 |
| POST | /api/auth/register | 注册 |
| POST | /api/auth/login | 登录（返回 JWT） |
| GET | /api/auth/me | 当前用户信息（需登录） |
| PUT | /api/auth/profile | 修改资料 / 密码（需登录） |
| POST | /api/orders | 创建订单（需登录） |
| GET | /api/orders/my | 我的订单（需登录） |
| GET | /api/admin/stats | 仪表盘统计（需管理员） |
| GET/POST/PUT/DELETE | /api/admin/cars | 车源管理 CRUD（需管理员） |
| GET/POST/PUT/DELETE | /api/admin/users | 用户管理 CRUD（需管理员） |
| POST | /api/ai/chat | AI 选车助手对话（服务端调用大模型） |
| GET/POST/PUT/DELETE | /api/admin/orders | 订单管理 CRUD（需管理员） |

统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 表示成功；未登录返回 `code=401`。

## AI 选车助手（大模型调用）

- 目的：让用户用自然语言描述预算与用车需求，获得基于站内真实车源的推荐
- 方式：前端 `ai.html` 提交对话 → 后端 `/api/ai/chat` 读取 `si_car` 表生成车源上下文 → 服务端携带 `SILICONFLOW_API_KEY` 调用 SiliconFlow Chat Completions（`deepseek-ai/DeepSeek-V4-Flash`）→ 返回推荐结果；密钥只存在 `backend/.env`，不会下发浏览器
- 效果：输入「预算 10 万左右，家用代步」可返回 2–3 台匹配车源及价格、里程、能源类型等推荐理由；对话记录保存在 localStorage，可清空

## 参考还原说明

- 还原路径（二选一中的「还原已有实现」）：模仿瓜子二手车官网桌面端首页
- 参考截图：[docs/reference-guazi-home.png](docs/reference-guazi-home.png)、[docs/reference-guazi-nav.png](docs/reference-guazi-nav.png)
- 还原范围：顶部工具栏、主导航、首屏绿色标语、买车/卖车双卡片、页脚信息
- 原创部分：车源列表、详情页、卖车流程页、常见问题、关于我们、登录/注册/个人中心、后台管理系统与仪表盘

## JavaScript 效果清单（11 个，覆盖 8 种）

| 效果 | 触发方式 | 用途 |
|---|---|---|
| 轮播图 | 自动每 4 秒 + 圆点点击 | 首页热门推荐 |
| 搜索过滤 | 输入回车 / 点击搜索 / 选择筛选 | 车源列表按关键词、品牌、价格、能源筛选 |
| 本地存储 | 搜索提交 / 点击收藏后写入 localStorage | 保存最近 5 条搜索历史，点击可复用；车源详情页可收藏车源；最近浏览最多 8 条，在首页「最近浏览」展示 |
| 表单校验 | 表单提交时正则校验 | 登录、注册、卖车预约 |
| 图形验证码 | 页面加载绘制，点击刷新 | 登录 / 注册防机器人 |
| 验证码倒计时 | 点击「获取验证码」 | 卖车表单 60 秒倒计时 |
| 滚动监听 | window scroll + IntersectionObserver | 返回顶部按钮显隐、卡片渐显 |
| 分页 / 弹窗 | 点击页码、新增、编辑 | 后台三实体列表管理 |
| PWA 安装引导 | beforeinstallprompt + 一键安装按钮 | 添加到桌面 / 独立窗口启动 |
| IndexedDB 足迹 | 详情页访问后写入 si_recent 仓库 | 最近浏览优先读 IndexedDB，自动只留 20 条 |

## 扩展技术：PWA 离线缓存（课外技术）

| 技术点 | 实现文件 | 说明 |
|---|---|---|
| Web App Manifest | `manifest.webmanifest` | 应用名、图标（192/512）、主题色、独立窗口、快捷方式（车源/收藏/AI） |
| Service Worker | `sw.js` | 安装时预缓存 22 个核心资源；页面导航走「网络优先 + 离线回退」；静态资源走 stale-while-revalidate；`/api/` 请求不缓存 |
| 离线兜底页 | `offline.html` | 断网且无缓存时展示，可一键重试 |
| 安装引导 | `js/si_pwa.js` | 注册 SW、监听 `beforeinstallprompt`、绑定一键安装按钮、检测 standalone 运行模式 |
| IndexedDB | `js/si_idb.js` | 数据库 `si_guazi_db`，对象仓库 `si_recent`，供最近浏览足迹使用，自动清理仅留 20 条 |

自测方式：Chrome 打开 http://localhost:1026/desktop.html 点「一键安装到桌面」；或 DevTools → Application → Service Workers 勾选 Offline 后刷新，应看到离线页或缓存页面。

## 动画清单（3 处，覆盖 3 种）

| 动画 | 位置 | 触发条件 / 参数 |
|---|---|---|
| Canvas 粒子 | 首页首屏背景 | 页面常驻，requestAnimationFrame，粒子随鼠标轻微吸附 |
| CSS transition | 车源卡片悬停、轮播切换、按钮 | hover 0.18s ease；轮播透明度 0.55s ease |
| CSS keyframes | 车源卡片进场、骨架屏微光 | 卡片加载后 0.4s ease 上浮淡入 |

## 交互与动画

- JavaScript 效果：轮播图（自动播放 + 圆点切换）、搜索过滤、搜索历史（localStorage）、表单校验、图形验证码、验证码倒计时、滚动监听（卡片渐显 / 返回顶部）、后台分页与弹窗
- 动画：Canvas 粒子动画、CSS transition（卡片悬停 / 轮播渐隐）、keyframes（卡片进场 / 骨架屏微光）
