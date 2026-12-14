/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 路由：所有接口以 /api 开头

const si_express = require('express');
const si_router = si_express.Router();
const { si_listCars, si_listBrands, si_carDetail, si_carView, si_priceRanges } = require('../controllers/si_car_controller');
const { si_testDb } = require('../controllers/si_db_controller');
const { si_register, si_login, si_me, si_updateProfile } = require('../controllers/si_auth_controller');
const { si_createOrder, si_myOrders } = require('../controllers/si_order_controller');
const {
  si_adminListCars, si_adminCreateCar, si_adminUpdateCar, si_adminDeleteCar,
  si_adminListUsers, si_adminCreateUser, si_adminUpdateUser, si_adminDeleteUser,
  si_adminListOrders, si_adminCreateOrder, si_adminUpdateOrder, si_adminDeleteOrder,
  si_adminStats,
} = require('../controllers/si_admin_controller');
const { si_requireAuth, si_requireAdmin } = require('../middleware/si_auth');
const { si_aiChat } = require('../controllers/si_ai_controller');

// 健康检查
si_router.get('/health', (si_req, si_res) => {
  si_res.json({ code: 0, msg: '服务正常', data: { si_port: process.env.PORT, si_time: new Date().toISOString() } });
});

// 二手车车源（公共）
si_router.get('/cars', si_listCars);
si_router.get('/cars/brands', si_listBrands);
si_router.get('/cars/price-ranges', si_priceRanges);
si_router.get('/cars/:si_id', si_carDetail);
si_router.post('/cars/:si_id/view', si_carView);

// 数据库连接测试（调试用）
si_router.post('/db/test', si_testDb);

// AI 选车助手（大模型调用在服务端完成）
si_router.post('/ai/chat', si_aiChat);

// 注册 / 登录 / 个人资料
si_router.post('/auth/register', si_register);
si_router.post('/auth/login', si_login);
si_router.get('/auth/me', si_requireAuth, si_me);
si_router.put('/auth/profile', si_requireAuth, si_updateProfile);

// 用户订单
si_router.post('/orders', si_requireAuth, si_createOrder);
si_router.get('/orders/my', si_requireAuth, si_myOrders);

// 后台管理（需管理员）
si_router.get('/admin/stats', si_requireAdmin, si_adminStats);

si_router.get('/admin/cars', si_requireAdmin, si_adminListCars);
si_router.post('/admin/cars', si_requireAdmin, si_adminCreateCar);
si_router.put('/admin/cars/:si_id', si_requireAdmin, si_adminUpdateCar);
si_router.delete('/admin/cars/:si_id', si_requireAdmin, si_adminDeleteCar);

si_router.get('/admin/users', si_requireAdmin, si_adminListUsers);
si_router.post('/admin/users', si_requireAdmin, si_adminCreateUser);
si_router.put('/admin/users/:si_id', si_requireAdmin, si_adminUpdateUser);
si_router.delete('/admin/users/:si_id', si_requireAdmin, si_adminDeleteUser);

si_router.get('/admin/orders', si_requireAdmin, si_adminListOrders);
si_router.post('/admin/orders', si_requireAdmin, si_adminCreateOrder);
si_router.put('/admin/orders/:si_id', si_requireAdmin, si_adminUpdateOrder);
si_router.delete('/admin/orders/:si_id', si_requireAdmin, si_adminDeleteOrder);

module.exports = si_router;
