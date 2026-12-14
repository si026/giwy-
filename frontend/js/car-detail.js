/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash */
// 车源详情页逻辑：读取 URL 中 si_id，请求 /api/cars/:si_id 渲染详情、检测项、购车流程与同品牌推荐

(function si_initCarDetail() {
  const si_container = document.getElementById('si_detail_container');
  const si_id = new URLSearchParams(location.search).get('si_id');

  // 259 项检测中的代表性项目（页面展示用摘要）
  const SI_CHECK_ITEMS = [
    '车身结构无切割无变形',
    '外观覆盖件原厂漆占比',
    '发动机舱无渗漏',
    '变速箱换挡平顺',
    '底盘悬挂无变形',
    '制动系统磨损检查',
    '电气系统功能正常',
    '内饰磨损程度评估',
    '轮胎与轮毂状态',
    '油液与三滤状态',
    '泡水火烧排查',
    '维保记录可查询',
  ];

  const SI_STEPS = [
    { si_title: '在线选车', si_desc: '浏览车源与检测报告，确认预算与车况' },
    { si_title: '预约看车', si_desc: '预约线下看车或视频验车，顾问全程陪同' },
    { si_title: '签约付款', si_desc: '签订合同、支付车款，平台资金监管' },
    { si_title: '过户提车', si_desc: '平台代办过户，最快当天完成交付' },
  ];

  function si_escape(si_text) {
    const si_div = document.createElement('div');
    si_div.textContent = si_text ?? '';
    return si_div.innerHTML;
  }

  function si_renderError(si_msg) {
    si_container.innerHTML = `<div class="si_detail_card"><div class="si_detail_error">${si_escape(si_msg)}</div></div>`;
  }

  function si_toast(si_msg) {
    let si_box = document.getElementById('si_toast');
    if (!si_box) {
      si_box = document.createElement('div');
      si_box.id = 'si_toast';
      si_box.className = 'si_toast';
      si_box.hidden = true;
      document.body.appendChild(si_box);
    }
    si_box.textContent = si_msg;
    si_box.hidden = false;
    clearTimeout(si_box.si_timer);
    si_box.si_timer = setTimeout(() => { si_box.hidden = true; }, 2200);
  }

  function si_brandIcon(si_brand) {
    return (window.si_brandIconClass && window.si_brandIconClass(si_brand)) || 'si_icon_che';
  }

  // 车源卡片（同品牌推荐复用列表页样式）
  function si_cardHtml(si_car) {
    const si_img = (window.si_carImage && window.si_carImage(si_car)) || '';
    const si_cover = si_img
      ? `<div class="si_car_cover si_has_photo"><img src="${si_img}" alt="${si_escape(si_car.si_title)}" loading="lazy" /></div>`
      : `<div class="si_car_cover"><i class="si_ifont ${si_brandIcon(si_car.si_brand)} si_car_cover_logo"></i><span>${si_escape(si_car.si_brand)}</span></div>`;
    return `
      <a class="si_car_card" href="./car-detail.html?si_id=${si_car.si_id}">
        ${si_cover}
        <div class="si_car_body">
          <div class="si_car_title">${si_escape(si_car.si_title)}</div>
          <div class="si_car_meta">
            <span>${si_car.si_year} 年</span>
            <span>${Number(si_car.si_mileage)} 万公里</span>
            <span>${si_escape(si_car.si_fuel)}</span>
          </div>
          <div class="si_car_price_row">
            <div class="si_car_price">${Number(si_car.si_price).toFixed(2)}<small>万</small></div>
            <div class="si_car_city">${si_escape(si_car.si_city)}</div>
          </div>
        </div>
      </a>`;
  }

  function si_renderDetail(si_car) {
    const si_img = (window.si_carImage && window.si_carImage(si_car)) || '';
    const si_price = Number(si_car.si_price);
    const si_downPay = (si_price * 0.3).toFixed(2);
    const si_monthPay = Math.round((si_price * 0.7 * 10000) / 36);

    const si_photo = si_img
      ? `<img src="${si_img}" alt="${si_escape(si_car.si_title)}" />`
      : `<i class="si_ifont ${si_brandIcon(si_car.si_brand)} si_detail_photo_ph"></i>`;

    si_container.innerHTML = `
      <article class="si_detail_card">
        <div class="si_detail_top">
          <div class="si_detail_photo">
            ${si_photo}
            <span class="si_detail_photo_tag">${si_escape(si_car.si_city)} · 在售</span>
            <span class="si_detail_photo_hint">${si_img ? '实拍图 · 仅供参考' : '暂无实拍图'}</span>
          </div>

          <div class="si_detail_buy">
            <h1>${si_escape(si_car.si_title)}</h1>
            <p class="si_detail_sub">${si_escape(si_car.si_brand)} · ${si_escape(si_car.si_model)} · ${si_car.si_year} 年上牌 · ${Number(si_car.si_mileage)} 万公里</p>

            <div class="si_detail_price_row">
              <div class="si_detail_price">${si_price.toFixed(2)}<small> 万</small></div>
              <span class="si_detail_oldprice">新车指导价 ${(si_price * 1.38).toFixed(2)} 万</span>
            </div>

            <div class="si_detail_finance">
              <span>首付 ${si_downPay} 万起</span>
              <span>36 期月供约 ${si_monthPay} 元</span>
              <span>0 服务费</span>
            </div>

            <div class="si_detail_actions">
              <button class="si_btn_green" type="button" id="si_detail_book">预约看车</button>
              <button class="si_btn_line" type="button" id="si_detail_fav">收藏车源</button>
            </div>

            <p class="si_detail_safe">平台保障：259 项专业检测 · 30 天可退 · 事故 / 泡水 / 火烧车终身回购 · 过户手续平台代办</p>
          </div>
        </div>

        <h2 class="si_detail_h2">车辆档案</h2>
        <div class="si_detail_grid">
          <div class="si_detail_item"><span>品牌</span><b>${si_escape(si_car.si_brand)}</b></div>
          <div class="si_detail_item"><span>车型</span><b>${si_escape(si_car.si_model)}</b></div>
          <div class="si_detail_item"><span>上牌年份</span><b>${si_car.si_year} 年</b></div>
          <div class="si_detail_item"><span>表显里程</span><b>${Number(si_car.si_mileage)} 万公里</b></div>
          <div class="si_detail_item"><span>变速箱</span><b>${si_escape(si_car.si_transmission)}</b></div>
          <div class="si_detail_item"><span>能源类型</span><b>${si_escape(si_car.si_fuel)}</b></div>
          <div class="si_detail_item"><span>所在城市</span><b>${si_escape(si_car.si_city)}</b></div>
          <div class="si_detail_item"><span>浏览热度</span><b id="si_detail_views">${si_car.si_views} 次</b></div>
          <div class="si_detail_item"><span>上架时间</span><b>${String(si_car.si_published_at).slice(0, 10)}</b></div>
        </div>

        <h2 class="si_detail_h2">车况描述</h2>
        <p class="si_detail_desc">${si_escape(si_car.si_desc)}</p>

        <h2 class="si_detail_h2">检测项目（节选）</h2>
        <ul class="si_detail_checks">
          ${SI_CHECK_ITEMS.map((si_item) => `<li class="si_detail_check"><i class="si_ifont si_icon_dui"></i>${si_item}</li>`).join('')}
        </ul>

        <h2 class="si_detail_h2">购车流程</h2>
        <ol class="si_detail_steps">
          ${SI_STEPS.map((si_step, si_index) => `
            <li class="si_detail_step">
              <b>${si_index + 1}</b>
              <strong>${si_step.si_title}</strong>
              <span>${si_step.si_desc}</span>
            </li>`).join('')}
        </ol>

        <div class="si_detail_tip">本页数据来自 Supabase 数据库 si_car 表，由 Express 接口 /api/cars/${si_car.si_id} 返回。</div>
      </article>

      <section class="si_detail_relate">
        <h2 class="si_detail_h2">同品牌车源推荐</h2>
        <div class="si_detail_relate_grid" id="si_relate_grid"><div class="si_car_skeleton"></div><div class="si_car_skeleton"></div><div class="si_car_skeleton"></div></div>
      </section>`;

    const si_book = document.getElementById('si_detail_book');
    if (si_book) {
      si_book.addEventListener('click', () => si_toast('预约已提交，看车顾问将在 30 分钟内与您联系'));
    }

    const si_fav = document.getElementById('si_detail_fav');
    if (si_fav) {
      const si_favKey = 'si_fav_' + si_car.si_id;
      // 收藏时保存车源快照，便于「我的收藏」页直接渲染
      const si_snapshot = {
        si_id: si_car.si_id,
        si_title: si_car.si_title,
        si_brand: si_car.si_brand,
        si_model: si_car.si_model,
        si_year: si_car.si_year,
        si_price: si_car.si_price,
        si_mileage: si_car.si_mileage,
        si_city: si_car.si_city,
        si_fuel: si_car.si_fuel,
        si_time: Date.now(),
      };

      si_fav.addEventListener('click', () => {
        const si_on = !!localStorage.getItem(si_favKey);
        if (si_on) {
          localStorage.removeItem(si_favKey);
        } else {
          localStorage.setItem(si_favKey, JSON.stringify(si_snapshot));
        }
        si_fav.textContent = si_on ? '收藏车源' : '已收藏';
        si_toast(si_on ? '已取消收藏' : '已收藏，可在「我的收藏」查看');
      });
      if (localStorage.getItem(si_favKey)) si_fav.textContent = '已收藏';
    }

    si_trackView(si_car);
    si_loadRelate(si_car);
  }

  // 浏览量 +1 并记录最近浏览（localStorage + IndexedDB 双写，IndexedDB 最多保留 20 条）
  async function si_trackView(si_car) {
    const si_record = {
      si_id: si_car.si_id,
      si_title: si_car.si_title,
      si_brand: si_car.si_brand,
      si_price: si_car.si_price,
      si_mileage: si_car.si_mileage,
      si_city: si_car.si_city,
      si_time: Date.now(),
    };

    try {
      const si_recent = JSON.parse(localStorage.getItem('si_recent') || '[]');
      const si_filtered = si_recent.filter((si_item) => Number(si_item.si_id) !== Number(si_car.si_id));
      si_filtered.unshift(si_record);
      localStorage.setItem('si_recent', JSON.stringify(si_filtered.slice(0, 8)));
    } catch (si_err) {
      console.error('[最近浏览] 写入失败：', si_err.message);
    }

    // IndexedDB 写入（容量更大，作为主要足迹存储）
    if (window.si_idb) {
      window.si_idb
        .si_put('si_recent', si_record)
        .then(() => window.si_idb.si_trim('si_recent', 20))
        .catch((si_err) => console.error('[最近浏览] IndexedDB 写入失败：', si_err.message));
    }

    try {
      const si_res = await fetch('/api/cars/' + si_car.si_id + '/view', { method: 'POST' });
      const si_json = await si_res.json();
      console.log('[浏览量统计] 接口返回：', si_json);
      if (si_json.code === 0 && si_json.data) {
        const si_views = document.getElementById('si_detail_views');
        if (si_views) si_views.textContent = si_json.data.si_views + ' 次';
      }
    } catch (si_err) {
      console.error('[浏览量统计] 请求失败：', si_err.message);
    }
  }

  // 同品牌推荐：优先同品牌，数量不足时用浏览热度补齐
  async function si_loadRelate(si_car) {
    const si_grid = document.getElementById('si_relate_grid');
    if (!si_grid) return;
    try {
      const si_res = await fetch('/api/cars?si_brand=' + encodeURIComponent(si_car.si_brand) + '&si_sort=views');
      const si_json = await si_res.json();
      console.log('[同品牌推荐] 接口返回：', si_json);
      let si_list = (si_json.data && si_json.data.list ? si_json.data.list : [])
        .filter((si_item) => Number(si_item.si_id) !== Number(si_car.si_id));

      if (si_list.length < 3) {
        const si_more = await fetch('/api/cars?si_sort=views');
        const si_moreJson = await si_more.json();
        const si_exist = new Set(si_list.map((si_item) => Number(si_item.si_id)));
        (si_moreJson.data && si_moreJson.data.list ? si_moreJson.data.list : []).forEach((si_item) => {
          if (si_list.length < 3 && Number(si_item.si_id) !== Number(si_car.si_id) && !si_exist.has(Number(si_item.si_id))) {
            si_list.push(si_item);
          }
        });
      }

      si_grid.innerHTML = si_list.slice(0, 3).map(si_cardHtml).join('') || '<p class="si_detail_desc">暂无同品牌车源</p>';
    } catch (si_err) {
      console.error('[同品牌推荐] 请求失败：', si_err.message);
      si_grid.innerHTML = '<p class="si_detail_desc">推荐车源加载失败</p>';
    }
  }

  async function si_load() {
    if (!si_id || !/^\d+$/.test(si_id)) {
      si_renderError('缺少有效的车源 id，请从车源列表进入');
      return;
    }
    try {
      const si_res = await fetch('/api/cars/' + si_id);
      const si_json = await si_res.json();
      console.log('[车源详情] 接口返回：', si_json);

      if (si_json.code !== 0 || !si_json.data) {
        si_renderError(si_json.msg || '车源加载失败');
        return;
      }

      document.title = si_json.data.si_title + ' · 瓜子二手车';
      si_renderDetail(si_json.data);
    } catch (si_err) {
      console.error('[车源详情] 请求失败：', si_err.message);
      si_renderError('车源加载失败：' + si_err.message + '（请确认后端已启动）');
    }
  }

  si_load();
})();
