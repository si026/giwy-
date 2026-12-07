/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 数据库连接池（读取 backend/.env）

require('dotenv').config();
const si_mysql = require('mysql2/promise');

const si_pool = si_mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  // 本机 MySQL 8 使用 caching_sha2_password，允许获取 RSA 公钥（仅本地开发使用）
  allowPublicKeyRetrieval: true,
});

module.exports = si_pool;
