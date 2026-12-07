# 瓜子二手车（模仿） · 课程综合网页开发项目

**24001011026 司雅博**

高级网页设计 I · 三级项目（自选 · 模仿类，模仿瓜子二手车官网）

## 项目简介

前后端分离的二手车交易平台（模仿站）：

- 前端：原生 HTML / CSS / JavaScript（零框架），`frontend/` 目录，首页含 Canvas 粒子背景动画
- 后端：Node.js + Express，RESTful + MVC 风格，所有接口以 `/api/` 为前缀，端口固定 **1026**，并以 `express.static` 托管 `frontend/`
- 数据库：Supabase（PostgreSQL），车源表 `si_car`（表名与字段均以 `si_` 开头），内置 12 条真实业务含义的车源数据；后端通过 `@supabase/supabase-js` 访问

## 目录结构

```
AGENTS.md                 开发规范
readme.md                 项目说明（本文件）
li_prompt.md              提示词记录（只追加）
start.bat                 一键启动后端服务
frontend/                 前端页面
  index.html              首页（模仿瓜子二手车官网：搜索、我要买车/我要卖车双卡片、Canvas 动画）
  cars.html               车源列表（品牌筛选 / 搜索 / 排序）
  car-detail.html         车源详情（detail 页，不列入首页导航）
  database.html           数据库连接测试
  chat.html               AI 智能助手（附加功能）
  css/ js/ images/ fonts/ 样式、脚本与静态资源
backend/                  后端
  app.js                  Express 入口
  routes/                 路由（/api）
  controllers/            控制器
  models/                 数据模型与连接池
  .env                    Supabase 与端口配置（已加入 .gitignore）
  li_interface.md         接口记录（只追加）
  li_database.md          数据库记录（只追加，可完整重建）
```

## 运行方式

1. 在 `backend/.env` 中填写 Supabase 项目的 `SUPABASE_URL` 与 `SUPABASE_KEY`
2. 双击根目录 `start.bat`，或手动执行：

```bash
cd backend
cnpm i          # 或 npm i
node app.js
```

3. 浏览器访问 <http://localhost:1026>

## 页面

| 页面 | 地址 | 说明 |
|---|---|---|
| 首页 | /index.html | 姓名、学号、项目信息、页面导航、Canvas 粒子动画 |
| 车源列表 | /cars.html | 品牌筛选、关键词搜索、价格/里程排序 |
| 车源详情 | /car-detail.html?si_id=1 | 单车源完整信息 |
| 数据库连接测试 | /database.html | 验证 Supabase 连接并提示成功/失败 |

> `frontend/news.html`、`frontend/chat.html` 为前期练习遗留页面，不属于本项目导航。

## 接口

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | /api/health | 健康检查 |
| GET | /api/cars | 车源列表（支持 si_brand、si_keyword、si_sort） |
| GET | /api/cars/brands | 品牌统计 |
| GET | /api/cars/:si_id | 车源详情 |
| POST | /api/db/test | 数据库连接测试 |

统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 表示成功。
