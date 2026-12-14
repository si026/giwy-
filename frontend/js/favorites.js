/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash */
// 我的收藏页：读取 localStorage 中 si_fav_<id> 的收藏快照并渲染车源卡片

(function si_initFavorites() {
  const si_grid = document.getElementById('si_fav_grid');
  const si_empty = document.getElementById('si_fav_empty');
  const si_total = document.getElementById('si_fav_total');
  const SI_PREFIX = 'si_fav_';

  function si_escape(si_text) {
    const si_div = document.createElement('div');
    si_div.textContent = si_text ?? '';
    return si_div.innerHTML;
  }

  function si_toast(si_msg) {
    const si_box = document.getElementById('si_toast');
    if (!si_box) return;
    si_box.textContent = si_msg;
    si_box.hidden = false;
    clearTimeout(si_box.si_timer);
    si_box.si_timer = setTimeout(() => { si_box.hidden = true; }, 2000);
  }

  // 收集所有收藏快照
  function si_readFavorites() {
    const si_list = [];
    for (let si_i = 0; si_i < localStorage.length; si_i += 1) {
      const si_key = localStorage.key(si_i);
      if (!si_key || si_key.indexOf(SI_PREFIX) !== 0) continue;
      try {
        const si_obj = JSON.parse(localStorage.getItem(si_key));
        if (si_obj && si_obj.si_id) {
          si_obj.si_key = si_key;
          si_list.push(si_obj);
        }
      } catch (si_err) {
        console.error('[我的收藏] 数据解析失败：' + si_key, si_err.message);
      }
    }
    return si_list.sort((si_a, si_b) => Number(si_b.si_time || 0) - Number(si_a.si_time || 0));
  }

  function si_cardHtml(si_car) {
    const si_img = (window.si_carImage && window.si_carImage(si_car)) || '';
    const si_icon = (window.si_brandIconClass && window.si_brandIconClass(si_car.si_brand)) || 'si_icon_che';
    const si_cover = si_img
      ? `<div class="si_car_cover si_has_photo"><img src="${si_img}" alt="${si_escape(si_car.si_title)}" loading="lazy" /></div>`
      : `<div class="si_car_cover"><i class="si_ifont ${si_icon} si_car_cover_logo"></i><span>${si_escape(si_car.si_brand)}</span></div>`;

    return `
      <div class="si_car_card si_fav_card">
        <button class="si_fav_remove" type="button" data-key="${si_car.si_key}" title="取消收藏">×</button>
        <a href="./car-detail.html?si_id=${si_car.si_id}">
          ${si_cover}
          <div class="si_car_body">
            <div class="si_car_title">${si_escape(si_car.si_title)}</div>
            <div class="si_car_meta">
              <span>${si_car.si_year} 年</span>
              <span>${Number(si_car.si_mileage)} 万公里</span>
              <span>${si_escape(si_car.si_fuel || '')}</span>
            </div>
            <div class="si_car_price_row">
              <div class="si_car_price">${Number(si_car.si_price).toFixed(2)}<small>万</small></div>
              <div class="si_car_city">${si_escape(si_car.si_city || '')}</div>
            </div>
          </div>
        </a>
      </div>`;
  }

  function si_render() {
    const si_list = si_readFavorites();
    if (si_total) si_total.textContent = si_list.length;

    if (!si_list.length) {
      si_grid.innerHTML = '';
      si_grid.hidden = true;
      si_empty.hidden = false;
      return;
    }

    si_grid.hidden = false;
    si_empty.hidden = true;
    si_grid.innerHTML = si_list.map(si_cardHtml).join('');

    si_grid.querySelectorAll('.si_fav_remove').forEach((si_btn) => {
      si_btn.addEventListener('click', () => {
        const si_key = si_btn.getAttribute('data-key');
        localStorage.removeItem(si_key);
        si_toast('已取消收藏');
        si_render();
      });
    });
  }

  si_render();
})();
