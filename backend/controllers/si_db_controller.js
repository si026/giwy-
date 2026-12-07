/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 数据库测试控制器：验证 Supabase 连接与 si_car 表可读

const si_supabase = require('../models/si_db');

// POST /api/db/test  （无需参数，连接信息来自 backend/.env）
async function si_testDb(si_req, si_res) {
  const si_url = process.env.SUPABASE_URL || '';
  const si_key = process.env.SUPABASE_KEY || '';

  if (!si_url || !si_key) {
    return si_res.json({
      code: 1,
      msg: '数据库连接失败：未配置 SUPABASE_URL / SUPABASE_KEY，请在 backend/.env 中填写',
      data: null,
    });
  }

  try {
    const { count, error } = await si_supabase
      .from('si_car')
      .select('si_id', { count: 'exact', head: true });

    if (error) throw new Error(error.message);

    si_res.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        si_provider: 'Supabase (PostgreSQL)',
        si_url,
        si_table: 'si_car',
        si_row_count: count ?? 0,
        si_time: new Date().toISOString(),
      },
    });
  } catch (si_err) {
    console.error('[数据库测试]', si_err.message);
    si_res.json({ code: 1, msg: '数据库连接失败：' + si_err.message, data: null });
  }
}

module.exports = { si_testDb };
