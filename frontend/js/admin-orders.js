/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 后台订单管理：列表、搜索、分页、新增、编辑、删除

(function si_initAdminOrders() {
  const si_tbody = document.getElementById('si_tbody');
  const si_pager = document.getElementById('si_pager');
  const si_modal = document.getElementById('si_modal');
  let si_page = 1;
  let si_keyword = '';
  let si_editing = null;
  let si_cars = [];
  let si_users = [];

  const si_f = {
    car: document.getElementById('si_f_car'),
    user: document.getElementById('si_f_user'),
    price: document.getElementById('si_f_price'),
    status: document.getElementById('si_f_status'),
    contact: document.getElementById('si_f_contact'),
  };

  async function si_loadOptions() {
    const [si_carRes, si_userRes] = await Promise.all([
      window.si_admin_request('/admin/cars?page=1&pageSize=50'),
      window.si_admin_request('/admin/users?page=1&pageSize=50'),
    ]);
    si_cars = si_carRes.code === 0 ? si_carRes.data.list : [];
    si_users = si_userRes.code === 0 ? si_userRes.data.list : [];

    si_f.car.innerHTML = si_cars
      .map((si_c) => `<option value="${si_c.si_id}" data-price="${si_c.si_price}">#${si_c.si_id} ${si_c.si_title}（${si_c.si_price} 万）</option>`)
      .join('');
    si_f.user.innerHTML = si_users
      .map((si_u) => `<option value="${si_u.si_id}">${si_u.si_nickname || si_u.si_username}（${si_u.si_username}）</option>`)
      .join('');
  }

  async function si_load() {
    si_tbody.innerHTML = '<tr><td colspan="8">加载中…</td></tr>';
    const si_json = await window.si_admin_request(`/admin/orders?page=${si_page}&pageSize=10&si_keyword=${encodeURIComponent(si_keyword)}`);
    if (si_json.code !== 0) {
      si_tbody.innerHTML = `<tr><td colspan="8">${si_json.msg}</td></tr>`;
      return;
    }

    const { list, total, page, pageSize } = si_json.data;
    si_tbody.innerHTML = list.length ? list.map((si_o) => `
      <tr>
        <td>${si_o.si_id}</td>
        <td>${si_o.si_car ? si_o.si_car.si_title : '车源已删除'}</td>
        <td>${si_o.si_user ? (si_o.si_user.si_nickname || si_o.si_user.si_username) : '-'}</td>
        <td class="si_num">${Number(si_o.si_price).toFixed(2)}</td>
        <td><span class="si_status_tag ${si_o.si_status === '待支付' ? 'si_wait' : si_o.si_status === '已取消' ? 'si_cancel' : ''}">${si_o.si_status}</span></td>
        <td>${si_o.si_contact || '-'}</td>
        <td>${String(si_o.si_created_at).slice(0, 16).replace('T', ' ')}</td>
        <td>
          <div class="si_ops">
            <button data-edit="${si_o.si_id}">编辑</button>
            <button class="si_del" data-del="${si_o.si_id}">删除</button>
          </div>
        </td>
      </tr>`).join('') : '<tr><td colspan="8">没有符合条件的订单</td></tr>';

    si_tbody.querySelectorAll('[data-edit]').forEach((si_btn) => {
      si_btn.addEventListener('click', () => si_openModal(list.find((si_o) => String(si_o.si_id) === si_btn.dataset.edit)));
    });
    si_tbody.querySelectorAll('[data-del]').forEach((si_btn) => {
      si_btn.addEventListener('click', () => si_remove(si_btn.dataset.del));
    });

    window.si_renderPager(si_pager, page, pageSize, total, (si_p) => {
      si_page = si_p;
      si_load();
    });
  }

  async function si_openModal(si_row) {
    si_editing = si_row || null;
    document.getElementById('si_modal_title').textContent = si_row ? '编辑订单' : '新增订单';
    if (!si_cars.length || !si_users.length) await si_loadOptions();

    si_f.car.value = si_row ? String(si_row.si_car_id) : (si_cars[0] ? String(si_cars[0].si_id) : '');
    si_f.user.value = si_row ? String(si_row.si_user_id) : (si_users[0] ? String(si_users[0].si_id) : '');
    si_f.price.value = si_row ? si_row.si_price : (si_cars[0] ? si_cars[0].si_price : '');
    si_f.status.value = si_row ? si_row.si_status : '待支付';
    si_f.contact.value = si_row ? si_row.si_contact : '';
    si_modal.classList.add('si_open');
  }

  async function si_save() {
    const si_body = {
      si_car_id: Number(si_f.car.value),
      si_user_id: si_f.user.value || null,
      si_price: Number(si_f.price.value) || 0,
      si_status: si_f.status.value,
      si_contact: si_f.contact.value.trim(),
    };
    if (!si_body.si_car_id || !si_body.si_price) return window.si_admin_toast('请选择车源并填写成交价');

    const si_json = si_editing
      ? await window.si_admin_request('/admin/orders/' + si_editing.si_id, { method: 'PUT', body: JSON.stringify(si_body) })
      : await window.si_admin_request('/admin/orders', { method: 'POST', body: JSON.stringify(si_body) });

    window.si_admin_toast(si_json.msg);
    if (si_json.code === 0) {
      si_modal.classList.remove('si_open');
      si_load();
    }
  }

  async function si_remove(si_id) {
    if (!confirm('确定删除该订单吗？')) return;
    const si_json = await window.si_admin_request('/admin/orders/' + si_id, { method: 'DELETE' });
    window.si_admin_toast(si_json.msg);
    if (si_json.code === 0) si_load();
  }

  // 切换车源时自动带出价格
  si_f.car.addEventListener('change', () => {
    const si_opt = si_f.car.selectedOptions[0];
    if (si_opt && si_opt.dataset.price && !si_editing) si_f.price.value = si_opt.dataset.price;
  });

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
