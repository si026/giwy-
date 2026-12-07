/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 数据库测试控制器：用前端提交的用户名/密码尝试连接 MySQL

const si_mysql = require('mysql2/promise');

// POST /api/db/test  { si_user, si_password }
async function si_testDb(si_req, si_res) {
  const si_user = String(si_req.body?.si_user || '').trim();
  const si_password = String(si_req.body?.si_password ?? '');

  if (!si_user) {
    return si_res.json({ code: 1, msg: '请输入数据库用户名', data: null });
  }

  let si_conn = null;
  try {
    si_conn = await si_mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      user: si_user,
      password: si_password,
      database: process.env.DB_NAME,
      connectTimeout: 5000,
      allowPublicKeyRetrieval: true,
    });

    const [si_rows] = await si_conn.query('SELECT VERSION() AS si_version');
    const [si_tables] = await si_conn.query(
      'SELECT COUNT(*) AS si_total FROM information_schema.tables WHERE table_schema = ?',
      [process.env.DB_NAME],
    );

    si_res.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        si_user,
        si_database: process.env.DB_NAME,
        si_host: process.env.DB_HOST,
        si_version: si_rows[0].si_version,
        si_table_count: si_tables[0].si_total,
      },
    });
  } catch (si_err) {
    console.error('[数据库测试]', si_err.message);
    let si_tip = si_err.message;
    if (si_err.code === 'ER_ACCESS_DENIED_ERROR') si_tip = '用户名或密码错误，拒绝访问';
    if (si_err.code === 'ECONNREFUSED') si_tip = '无法连接数据库服务，请确认 MySQL 已启动';
    if (si_err.code === 'ER_BAD_DB_ERROR') si_tip = '数据库不存在：' + process.env.DB_NAME;
    si_res.json({ code: 1, msg: '数据库连接失败：' + si_tip, data: null });
  } finally {
    if (si_conn) await si_conn.end().catch(() => {});
  }
}

module.exports = { si_testDb };
