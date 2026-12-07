/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 数据库连接测试页逻辑：提交用户名/密码 -> POST /api/db/test

(function si_initDbPage() {
  const si_form = document.getElementById('si_db_form');
  const si_userInput = document.getElementById('si_db_user');
  const si_passwordInput = document.getElementById('si_db_password');
  const si_btn = document.getElementById('si_db_btn');
  const si_status = document.getElementById('si_db_status');

  function si_showStatus(si_ok, si_text) {
    si_status.hidden = false;
    si_status.classList.remove('si_ok', 'si_err');
    si_status.classList.add(si_ok ? 'si_ok' : 'si_err');
    si_status.textContent = si_text;
    if (si_ok) console.log('[数据库测试]', si_text);
    else console.error('[数据库测试]', si_text);
  }

  si_form.addEventListener('submit', async (si_e) => {
    si_e.preventDefault();

    const si_user = si_userInput.value.trim();
    const si_password = si_passwordInput.value;

    if (!si_user) {
      si_showStatus(false, '请输入数据库用户名');
      si_userInput.focus();
      return;
    }

    si_btn.disabled = true;
    si_btn.textContent = '连接中…';
    si_status.hidden = true;

    try {
      const si_res = await fetch('/api/db/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ si_user, si_password }),
      });
      const si_json = await si_res.json();
      console.log('[数据库测试] 接口返回：', si_json);

      if (si_json.code === 0 && si_json.data) {
        const si_d = si_json.data;
        si_showStatus(
          true,
          '✅ ' + si_json.msg +
            '\n用户名：' + si_d.si_user +
            '\n主机：' + si_d.si_host +
            '\n数据库：' + si_d.si_database +
            '\nMySQL 版本：' + si_d.si_version +
            '\n当前库表数量：' + si_d.si_table_count,
        );
      } else {
        si_showStatus(false, '❌ ' + (si_json.msg || '连接失败'));
      }
    } catch (si_err) {
      si_showStatus(false, '❌ 请求失败，请确认后端服务已在 1026 端口启动（' + si_err.message + '）');
    } finally {
      si_btn.disabled = false;
      si_btn.textContent = '连接数据库';
    }
  });
})();
