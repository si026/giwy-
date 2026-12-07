/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 车源列表页逻辑：加载品牌、按条件请求 /api/cars、渲染卡片

(function si_initCarsPage() {
  const si_grid = document.getElementById('si_cars_grid');
  const si_count = document.getElementById('si_cars_count');
  const si_empty = document.getElementById('si_cars_empty');
  const si_brandSelect = document.getElementById('si_filter_brand');
  const si_sortSelect = document.getElementById('si_filter_sort');
  const si_keywordInput = document.getElementById('si_filter_keyword');
  const si_filterBtn = document.getElementById('si_filter_btn');

  // 首页跳转带入的筛选条件（能源类型 / 价格区间 / 品牌）
  const si_urlParams = new URLSearchParams(location.search);
  const si_extraParams = {
    si_fuel: si_urlParams.get('si_fuel') || '',
    si_price_min: si_urlParams.get('si_price_min') || '',
    si_price_max: si_urlParams.get('si_price_max') || '',
  };
  const si_urlBrand = si_urlParams.get('si_brand') || '';

  function si_escape(si_text) {
    const si_div = document.createElement('div');
    si_div.textContent = si_text ?? '';
    return si_div.innerHTML;
  }

  // 骨架屏
  function si_showSkeleton() {
    si_grid.innerHTML = Array.from({ length: 6 }, () => '<div class="si_car_skeleton"></div>').join('');
    si_empty.hidden = true;
  }

  // 加载品牌下拉
  async function si_loadBrands() {
    try {
      const si_res = await fetch('/api/cars/brands');
      const si_json = await si_res.json();
      console.log('[品牌统计] 接口返回：', si_json);
      if (si_json.code === 0 && si_json.data) {
        si_json.data.list.forEach((si_item) => {
          const si_opt = document.createElement('option');
          si_opt.value = si_item.si_name;
          si_opt.textContent = `${si_item.si_name}（${si_item.si_total}）`;
          si_brandSelect.appendChild(si_opt);
        });
        if (si_urlBrand) si_brandSelect.value = si_urlBrand;
      }
    } catch (si_err) {
      console.error('[品牌统计] 请求失败：', si_err.message);
    }
  }

  // 加载车源列表
  async function si_loadCars() {
    si_showSkeleton();
    si_count.textContent = '正在加载车源…';

    const si_params = new URLSearchParams();
    if (si_brandSelect.value) si_params.set('si_brand', si_brandSelect.value);
    if (si_sortSelect.value) si_params.set('si_sort', si_sortSelect.value);
    Object.entries(si_extraParams).forEach(([si_k, si_v]) => {
      if (si_v) si_params.set(si_k, si_v);
    });
    const si_keyword = si_keywordInput.value.trim();
    if (si_keyword) si_params.set('si_keyword', si_keyword);

    try {
      const si_res = await fetch('/api/cars?' + si_params.toString());
      const si_json = await si_res.json();
      console.log('[车源列表] 接口返回：', si_json);

      if (si_json.code !== 0 || !si_json.data) {
        throw new Error(si_json.msg || '接口返回失败');
      }

      const si_list = si_json.data.list;
      si_count.innerHTML = `共找到 <b>${si_json.data.total}</b> 台在售车源`;

      if (!si_list.length) {
        si_grid.innerHTML = '';
        si_empty.hidden = false;
        return;
      }
      si_empty.hidden = true;
      si_grid.innerHTML = si_list
        .map((si_car) => {
          const si_altClass = ['', 'si_alt1', 'si_alt2', 'si_alt3'][si_car.si_id % 4];
          return `
            <a class="si_car_card" href="./car-detail.html?si_id=${si_car.si_id}">
              <div class="si_car_cover ${si_altClass}">${si_escape(si_car.si_brand)}</div>
              <div class="si_car_body">
                <div class="si_car_title">${si_escape(si_car.si_title)}</div>
                <div class="si_car_meta">
                  <span>${si_car.si_year} 年</span>
                  <span>${Number(si_car.si_mileage)} 万公里</span>
                  <span>${si_escape(si_car.si_transmission)}</span>
                  <span>${si_escape(si_car.si_fuel)}</span>
                </div>
                <div class="si_car_price_row">
                  <div class="si_car_price">${Number(si_car.si_price).toFixed(2)}<small>万</small></div>
                  <div class="si_car_city">${si_escape(si_car.si_city)}</div>
                </div>
              </div>
            </a>`;
        })
        .join('');
    } catch (si_err) {
      console.error('[车源列表] 请求失败：', si_err.message);
      si_grid.innerHTML = '';
      si_count.textContent = '车源加载失败';
      si_empty.hidden = false;
      si_empty.textContent = '车源加载失败：' + si_err.message + '（请确认后端已启动）';
    }
  }

  si_filterBtn.addEventListener('click', si_loadCars);
  si_keywordInput.addEventListener('keydown', (si_e) => {
    if (si_e.key === 'Enter') si_loadCars();
  });
  si_brandSelect.addEventListener('change', si_loadCars);
  si_sortSelect.addEventListener('change', si_loadCars);

  si_loadBrands();
  si_loadCars();
})();
