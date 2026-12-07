/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 路由：所有接口以 /api 开头

const si_express = require('express');
const si_router = si_express.Router();
const { si_listCars, si_listBrands, si_carDetail } = require('../controllers/si_car_controller');
const { si_testDb } = require('../controllers/si_db_controller');

// 健康检查
si_router.get('/health', (si_req, si_res) => {
  si_res.json({ code: 0, msg: '服务正常', data: { si_port: process.env.PORT, si_time: new Date().toISOString() } });
});

// 二手车车源
si_router.get('/cars', si_listCars);
si_router.get('/cars/brands', si_listBrands);
si_router.get('/cars/:si_id', si_carDetail);

// 数据库连接测试
si_router.post('/db/test', si_testDb);

module.exports = si_router;
