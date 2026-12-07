/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 后台公共逻辑：登录态校验、接口请求、提示、分页渲染

(function si_initAdminCommon() {
  const si_token = localStorage.getItem('si_token') || '';
  let si_user = null;
  try {
    si_user = JSON.parse(localStorage.getItem('si_user') || 'null');
  } catch (si_e) {
    si_user = null;
  }

  // 未登录 → 登录页；非管理员 → 个人中心
  if (!si_token) {
    location.href = './login.html?redirect=' + encodeURIComponent(location.pathname.split('/').pop());
    return;
  }
  if (!si_user || si_user.si_role !== 'admin') {
    location.href = './profile.html';
    return;
  }

  const si_nameEl = document.getElementById('si_admin_user');
  if (si_nameEl) si_nameEl.textContent = si_user.si_nickname || si_user.si_username;

  const si_logoutBtn = document.getElementById('si_admin_logout');
  if (si_logoutBtn) {
    si_logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('si_token');
      localStorage.removeItem('si_user');
      location.href = './login.html';
    });
  }

  // 统一请求（带 token，401 自动跳登录）
  window.si_admin_request = async function (si_path, si_options = {}) {
    const si_res = await fetch('/api' + si_path, {
      ...si_options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + si_token,
        ...(si_options.headers || {}),
      },
    });
    const si_json = await si_res.json();
    console.log('[后台接口]', si_options.method || 'GET', si_path, si_json);
    if (si_json.code === 401) {
      localStorage.removeItem('si_token');
      localStorage.removeItem('si_user');
      location.href = './login.html?redirect=' + encodeURIComponent(location.pathname.split('/').pop());
      throw new Error('未登录');
    }
    return si_json;
  };

  // 轻提示
  let si_toastTimer = null;
  window.si_admin_toast = function (si_text) {
    let si_el = document.getElementById('si_admin_toast');
    if (!si_el) {
      si_el = document.createElement('div');
      si_el.id = 'si_admin_toast';
      si_el.className = 'si_admin_toast';
      document.body.appendChild(si_el);
    }
    si_el.textContent = si_text;
    clearTimeout(si_toastTimer);
    si_toastTimer = setTimeout(() => { si_el.remove(); }, 2400);
  };

  // 分页条
  window.si_renderPager = function (si_container, si_page, si_pageSize, si_total, si_onChange) {
    const si_pages = Math.max(1, Math.ceil(si_total / si_pageSize));
    si_container.innerHTML = `
      <span>共 ${si_total} 条，第 ${si_page} / ${si_pages} 页</span>
      <div class="si_pager_btns">
        <button ${si_page <= 1 ? 'disabled' : ''} data-page="${si_page - 1}">上一页</button>
        <button ${si_page >= si_pages ? 'disabled' : ''} data-page="${si_page + 1}">下一页</button>
      </div>`;
    si_container.querySelectorAll('button[data-page]').forEach((si_btn) => {
      si_btn.addEventListener('click', () => si_onChange(Number(si_btn.dataset.page)));
    });
  };
})();
