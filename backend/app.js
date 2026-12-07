/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 应用入口：Express 服务，端口 1026，托管 frontend 静态目录，提供 /api 接口

require('dotenv').config();

const si_express = require('express');
const si_cors = require('cors');
const si_path = require('path');
const si_api_router = require('./routes/si_api');

const si_app = si_express();
const si_port = Number(process.env.PORT) || 1026;

// 允许所有跨域访问
si_app.use(si_cors());
si_app.use(si_express.json());
si_app.use(si_express.urlencoded({ extended: true }));

// 所有接口统一以 /api 为前缀
si_app.use('/api', si_api_router);

// 以 express.static 托管前端目录
si_app.use(si_express.static(si_path.join(__dirname, '..', 'frontend')));

// 404 兜底
si_app.use((si_req, si_res) => {
  si_res.status(404).json({ code: 404, msg: '接口或资源不存在', data: null });
});

// 统一错误处理
si_app.use((si_err, si_req, si_res, si_next) => {
  console.error('[服务错误]', si_err.message);
  si_res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

si_app.listen(si_port, () => {
  console.log(`服务已启动: http://localhost:${si_port}`);
});
