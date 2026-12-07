/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 后台用户管理：列表、搜索、分页、新增、编辑、删除

(function si_initAdminUsers() {
  const si_tbody = document.getElementById('si_tbody');
  const si_pager = document.getElementById('si_pager');
  const si_modal = document.getElementById('si_modal');
  const si_me = JSON.parse(localStorage.getItem('si_user') || '{}');
  let si_page = 1;
  let si_keyword = '';
  let si_editing = null;

  const si_f = {
    username: document.getElementById('si_f_username'),
    nickname: document.getElementById('si_f_nickname'),
    phone: document.getElementById('si_f_phone'),
    email: document.getElementById('si_f_email'),
    role: document.getElementById('si_f_role'),
    password: document.getElementById('si_f_password'),
  };

  async function si_load() {
    si_tbody.innerHTML = '<tr><td colspan="7">加载中…</td></tr>';
    const si_json = await window.si_admin_request(`/admin/users?page=${si_page}&pageSize=10&si_keyword=${encodeURIComponent(si_keyword)}`);
    if (si_json.code !== 0) {
      si_tbody.innerHTML = `<tr><td colspan="7">${si_json.msg}</td></tr>`;
      return;
    }

    const { list, total, page, pageSize } = si_json.data;
    si_tbody.innerHTML = list.length ? list.map((si_u) => `
      <tr>
        <td>${si_u.si_username}</td>
        <td>${si_u.si_nickname || '-'}</td>
        <td>${si_u.si_phone || '-'}</td>
        <td>${si_u.si_email || '-'}</td>
        <td><span class="si_status_tag ${si_u.si_role === 'admin' ? '' : 'si_cancel'}">${si_u.si_role === 'admin' ? '管理员' : '普通用户'}</span></td>
        <td>${String(si_u.si_created_at).slice(0, 10)}</td>
        <td>
          <div class="si_ops">
            <button data-edit="${si_u.si_id}">编辑</button>
            <button class="si_del" data-del="${si_u.si_id}">删除</button>
          </div>
        </td>
      </tr>`).join('') : '<tr><td colspan="7">没有符合条件的用户</td></tr>';

    si_tbody.querySelectorAll('[data-edit]').forEach((si_btn) => {
      si_btn.addEventListener('click', () => si_openModal(list.find((si_u) => si_u.si_id === si_btn.dataset.edit)));
    });
    si_tbody.querySelectorAll('[data-del]').forEach((si_btn) => {
      si_btn.addEventListener('click', () => si_remove(si_btn.dataset.del));
    });

    window.si_renderPager(si_pager, page, pageSize, total, (si_p) => {
      si_page = si_p;
      si_load();
    });
  }

  function si_openModal(si_row) {
    si_editing = si_row || null;
    document.getElementById('si_modal_title').textContent = si_row ? '编辑用户' : '新增用户';
    si_f.username.value = si_row ? si_row.si_username : '';
    si_f.username.disabled = Boolean(si_row);
    si_f.nickname.value = si_row ? si_row.si_nickname : '';
    si_f.phone.value = si_row ? si_row.si_phone : '';
    si_f.email.value = si_row ? si_row.si_email : '';
    si_f.role.value = si_row ? si_row.si_role : 'user';
    si_f.password.value = '';
    si_modal.classList.add('si_open');
  }

  async function si_save() {
    if (!si_editing) {
      if (!/^[a-zA-Z0-9_]{4,16}$/.test(si_f.username.value.trim())) return window.si_admin_toast('用户名需为 4-16 位字母、数字或下划线');
      if (si_f.password.value.length < 6) return window.si_admin_toast('密码至少 6 位');
    }

    const si_body = {
      si_nickname: si_f.nickname.value.trim(),
      si_phone: si_f.phone.value.trim(),
      si_email: si_f.email.value.trim(),
      si_role: si_f.role.value,
    };
    if (si_f.password.value) si_body.si_password = si_f.password.value;

    let si_json;
    if (si_editing) {
      si_json = await window.si_admin_request('/admin/users/' + si_editing.si_id, { method: 'PUT', body: JSON.stringify(si_body) });
    } else {
      si_json = await window.si_admin_request('/admin/users', {
        method: 'POST',
        body: JSON.stringify({ ...si_body, si_username: si_f.username.value.trim(), si_password: si_f.password.value }),
      });
    }

    window.si_admin_toast(si_json.msg);
    if (si_json.code === 0) {
      si_modal.classList.remove('si_open');
      si_load();
    }
  }

  async function si_remove(si_id) {
    if (si_id === si_me.si_id) return window.si_admin_toast('不能删除当前登录账号');
    if (!confirm('确定删除该用户吗？')) return;
    const si_json = await window.si_admin_request('/admin/users/' + si_id, { method: 'DELETE' });
    window.si_admin_toast(si_json.msg);
    if (si_json.code === 0) si_load();
  }

  document.getElementById('si_search_btn').addEventListener('click', () => {
    si_keyword = document.getElementById('si_search').value.trim();
    si_page = 1;
    si_load();
  });
  document.getElementById('si_search').addEventListener('keydown', (si_e) => {
    if (si_e.key === 'Enter') document.getElementById('si_search_btn').click();
  });
  document.getElementById('si_add_btn').addEventListener('click', () => si_openModal(null));
  document.getElementById('si_cancel_btn').addEventListener('click', () => si_modal.classList.remove('si_open'));
  document.getElementById('si_save_btn').addEventListener('click', si_save);

  si_load();
})();
