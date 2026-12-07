/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// JWT 签发与校验

require('dotenv').config();
const si_jwt = require('jsonwebtoken');

const SI_SECRET = process.env.JWT_SECRET || 'si_course_project_secret_24001011026';
const SI_EXPIRES = '7d';

function si_signToken(si_payload) {
  return si_jwt.sign(si_payload, SI_SECRET, { expiresIn: SI_EXPIRES });
}

function si_verifyToken(si_token) {
  return si_jwt.verify(si_token, SI_SECRET);
}

module.exports = { si_signToken, si_verifyToken };
