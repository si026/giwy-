/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 后台车源管理：列表、搜索、分页、新增、编辑、删除

(function si_initAdminCars() {
  const si_tbody = document.getElementById('si_tbody');
  const si_pager = document.getElementById('si_pager');
  const si_modal = document.getElementById('si_modal');
  let si_page = 1;
  let si_keyword = '';
  let si_editing = null;

  const si_f = {
    title: document.getElementById('si_f_title'),
    brand: document.getElementById('si_f_brand'),
    model: document.getElementById('si_f_model'),
    year: document.getElementById('si_f_year'),
    price: document.getElementById('si_f_price'),
    mileage: document.getElementById('si_f_mileage'),
    city: document.getElementById('si_f_city'),
    transmission: document.getElementById('si_f_transmission'),
    fuel: document.getElementById('si_f_fuel'),
    desc: document.getElementById('si_f_desc'),
  };

  async function si_load() {
    si_tbody.innerHTML = '<tr><td colspan="8">加载中…</td></tr>';
    const si_json = await window.si_admin_request(`/admin/cars?page=${si_page}&pageSize=10&si_keyword=${encodeURIComponent(si_keyword)}`);
    if (si_json.code !== 0) {
      si_tbody.innerHTML = `<tr><td colspan="8">${si_json.msg}</td></tr>`;
      return;
    }

    const { list, total, page, pageSize } = si_json.data;
    if (!list.length) {
      si_tbody.innerHTML = '<tr><td colspan="8">没有符合条件的车源</td></tr>';
    } else {
      si_tbody.innerHTML = list.map((si_c) => `
        <tr>
          <td>${si_c.si_id}</td>
          <td>${si_c.si_title}</td>
          <td>${si_c.si_brand}</td>
          <td>${si_c.si_year}</td>
          <td class="si_num">${Number(si_c.si_price).toFixed(2)}</td>
          <td>${Number(si_c.si_mileage).toFixed(2)} 万公里</td>
          <td>${si_c.si_city}</td>
          <td>
            <div class="si_ops">
              <button data-edit="${si_c.si_id}">编辑</button>
              <button class="si_del" data-del="${si_c.si_id}">删除</button>
            </div>
          </td>
        </tr>`).join('');
    }

    si_tbody.querySelectorAll('[data-edit]').forEach((si_btn) => {
      si_btn.addEventListener('click', () => si_openModal(list.find((si_c) => String(si_c.si_id) === si_btn.dataset.edit)));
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
    document.getElementById('si_modal_title').textContent = si_row ? '编辑车源' : '新增车源';
    si_f.title.value = si_row ? si_row.si_title : '';
    si_f.brand.value = si_row ? si_row.si_brand : '';
    si_f.model.value = si_row ? si_row.si_model : '';
    si_f.year.value = si_row ? si_row.si_year : '';
    si_f.price.value = si_row ? si_row.si_price : '';
    si_f.mileage.value = si_row ? si_row.si_mileage : '';
    si_f.city.value = si_row ? si_row.si_city : '';
    si_f.transmission.value = si_row ? si_row.si_transmission : '自动';
    si_f.fuel.value = si_row ? si_row.si_fuel : '汽油';
    si_f.desc.value = si_row ? si_row.si_desc : '';
    si_modal.classList.add('si_open');
  }

  async function si_save() {
    const si_body = {
      si_title: si_f.title.value.trim(),
      si_brand: si_f.brand.value.trim(),
      si_model: si_f.model.value.trim() || si_f.title.value.trim(),
      si_year: Number(si_f.year.value) || null,
      si_price: Number(si_f.price.value) || 0,
      si_mileage: Number(si_f.mileage.value) || 0,
      si_city: si_f.city.value.trim() || '未填写',
      si_transmission: si_f.transmission.value,
      si_fuel: si_f.fuel.value,
      si_desc: si_f.desc.value.trim(),
    };
    if (!si_body.si_title || !si_body.si_brand) return window.si_admin_toast('标题与品牌为必填项');

    const si_json = si_editing
      ? await window.si_admin_request('/admin/cars/' + si_editing.si_id, { method: 'PUT', body: JSON.stringify(si_body) })
      : await window.si_admin_request('/admin/cars', { method: 'POST', body: JSON.stringify(si_body) });

    if (si_json.code === 0) {
      window.si_admin_toast(si_json.msg);
      si_modal.classList.remove('si_open');
      si_load();
    } else {
      window.si_admin_toast(si_json.msg);
    }
  }

  async function si_remove(si_id) {
    if (!confirm('确定删除这条车源吗？')) return;
    const si_json = await window.si_admin_request('/admin/cars/' + si_id, { method: 'DELETE' });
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
