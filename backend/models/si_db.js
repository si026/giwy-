/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// Supabase 客户端（读取 backend/.env 中的 SUPABASE_URL、SUPABASE_KEY）

require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const si_url = process.env.SUPABASE_URL || '';
const si_key = process.env.SUPABASE_KEY || '';

if (!si_url || !si_key) {
  console.warn('[Supabase] 未配置 SUPABASE_URL / SUPABASE_KEY，请在 backend/.env 中填写');
}

const si_supabase = createClient(si_url || 'http://localhost', si_key || 'missing-key', {
  auth: { persistSession: false },
});

module.exports = si_supabase;
