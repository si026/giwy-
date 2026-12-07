# 提示词记录（只追加，禁止覆盖）

| 时间 | 提示词 | 大模型 |
|---|---|---|
| 2026-12-07 | 不要测试数据库页面，首页的高价卖车、买车等组件，点击就要跳转不同页面 都是同色系绿色（删除 database.html 及入口，新增 sell.html / direct.html / faq.html / about.html 独立页面，全站统一绿色系样式 css/subpage.css） | DeepSeek-V4.1-Flash |
| 2026-12-07 | 照这页的形式做 / 首页一模一样（参照瓜子二手车官网首页截图重做 frontend/index.html：顶部搜索栏与导航、绿色标语首屏、我要买车/我要卖车双卡片、品牌/价格/能源筛选联动 /api/cars、卖车表单校验、页脚保留姓名学号与页面入口） | DeepSeek-V4.1-Flash |
| 2026-12-07 | 不用mysql用supbase（数据库改为 Supabase：后端改用 @supabase/supabase-js，接口 /api/cars 等保持不变，database.html 改为 Supabase 连接测试，文档同步更新） | DeepSeek-V4.1-Flash |
| 2026-12-07 | 我这是新项目 我的项目是瓜子二手车（据此将项目主题调整为瓜子二手车模仿站：首页项目信息、车源列表/详情页、后端 si_car 车源表与 /api/cars 接口、数据库与接口文档同步调整） | DeepSeek-V4.1-Flash |
| 2026-12-07 | 在当前项目根目录创建 AGENTS.md，写入以下规则：项目结构与技术栈（前端 frontend/ 原生 HTML/CSS/JS，禁止第三方库/框架/CDN，supabase 和 echarts 可用；后端 backend/ Node.js + Express，RESTful+MVC，接口以 /api/ 为前缀，端口固定 1026，express.static 托管 frontend/，支持所有跨域；依赖安装优先 cnpm i 失败则 npm i；数据库 MySQL root/root，凭据写入 backend/.env 的 DB_USER、DB_PASSWORD、DB_HOST、DB_NAME，不得出现在代码或 AGENTS.md 中，.env 加入 .gitignore；每张表插入至少 8 条有真实业务意义的测试数据）；命名与注释（CSS 类名、JS 变量名、JS 函数名、数据库表名及字段一律 si_ 开头；每个文件头部注释：姓名：司雅博 \| 学号：24001011026 \| 时间 \| 大模型）；记录文件（li_prompt.md、backend/li_interface.md、backend/li_database.md 一律追加写入；统一 JSON 响应 { code, msg, data }）；前端约定（数据与错误输出到控制台；新建页面在 frontend/index.html 追加超链接入口，detail 页面除外）。初始化项目：1、git init + .gitignore（排除 node_modules、.env）+ 首次提交；2、按 AGENTS.md 创建前后端目录骨架、安装依赖；3、创建前端首页 index.html（姓名司雅博、学号 24001011026、项目名称、项目类别（自选、模仿）、所有完成 html 页面的超链接，Canvas 背景动画，主体为页面链接导航，页面美观）；4、创建根目录 readme.md（包含 24001011026 司雅博）；运行和查看项目：根目录创建运行后台的 bat 文件；测试数据库链接：创建 database.html 页面，输入用户名、密码链接数据库，成功和错误都有提示。 | DeepSeek-V4.1-Flash |
