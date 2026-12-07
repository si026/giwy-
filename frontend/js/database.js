/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 数据库连接测试页逻辑：POST /api/db/test（连接信息由后端 .env 提供）

(function si_initDbPage() {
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

  si_btn.addEventListener('click', async () => {
    si_btn.disabled = true;
    si_btn.textContent = '测试中…';
    si_status.hidden = true;

    try {
      const si_res = await fetch('/api/db/test', { method: 'POST' });
      const si_json = await si_res.json();
      console.log('[数据库测试] 接口返回：', si_json);

      if (si_json.code === 0 && si_json.data) {
        const si_d = si_json.data;
        si_showStatus(
          true,
          '✅ ' + si_json.msg +
            '\n数据库类型：' + si_d.si_provider +
            '\n连接地址：' + si_d.si_url +
            '\n数据表：' + si_d.si_table +
            '\n车源条数：' + si_d.si_row_count,
        );
      } else {
        si_showStatus(false, '❌ ' + (si_json.msg || '连接失败'));
      }
    } catch (si_err) {
      si_showStatus(false, '❌ 请求失败，请确认后端服务已在 1026 端口启动（' + si_err.message + '）');
    } finally {
      si_btn.disabled = false;
      si_btn.textContent = '测试数据库连接';
    }
  });
})();
