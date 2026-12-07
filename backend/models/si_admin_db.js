/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 管理端 Supabase 客户端（使用 service_role 密钥，可绕过 RLS 执行增删改）

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const si_url = process.env.SUPABASE_URL || '';
const si_service_key = process.env.SUPABASE_SERVICE_KEY || '';

if (!si_service_key) {
  console.warn('[Supabase] 未配置 SUPABASE_SERVICE_KEY，后台增删改与登录功能将不可用');
}

const si_admin_supabase = createClient(si_url || 'http://localhost', si_service_key || 'missing-key', {
  auth: { persistSession: false },
});

module.exports = si_admin_supabase;
