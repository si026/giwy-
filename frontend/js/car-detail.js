/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 车源详情页逻辑：读取 URL 中 si_id，请求 /api/cars/:si_id 渲染

(function si_initCarDetail() {
  const si_container = document.getElementById('si_detail_container');
  const si_id = new URLSearchParams(location.search).get('si_id');

  function si_escape(si_text) {
    const si_div = document.createElement('div');
    si_div.textContent = si_text ?? '';
    return si_div.innerHTML;
  }

  function si_renderError(si_msg) {
    si_container.innerHTML = `<div class="si_detail_card"><div class="si_detail_error">${si_escape(si_msg)}</div></div>`;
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

      const si_car = si_json.data;
      document.title = si_car.si_title + ' · 瓜子二手车';
      si_container.innerHTML = `
        <article class="si_detail_card">
          <div class="si_detail_head">
            <h1>${si_escape(si_car.si_title)}</h1>
            <div class="si_detail_price">${Number(si_car.si_price).toFixed(2)}<small> 万</small></div>
          </div>
          <div class="si_detail_grid">
            <div class="si_detail_item"><span>品牌</span><b>${si_escape(si_car.si_brand)}</b></div>
            <div class="si_detail_item"><span>车型</span><b>${si_escape(si_car.si_model)}</b></div>
            <div class="si_detail_item"><span>上牌年份</span><b>${si_car.si_year} 年</b></div>
            <div class="si_detail_item"><span>表显里程</span><b>${Number(si_car.si_mileage)} 万公里</b></div>
            <div class="si_detail_item"><span>变速箱</span><b>${si_escape(si_car.si_transmission)}</b></div>
            <div class="si_detail_item"><span>能源类型</span><b>${si_escape(si_car.si_fuel)}</b></div>
            <div class="si_detail_item"><span>所在城市</span><b>${si_escape(si_car.si_city)}</b></div>
            <div class="si_detail_item"><span>浏览热度</span><b>${si_car.si_views} 次</b></div>
            <div class="si_detail_item"><span>上架时间</span><b>${String(si_car.si_published_at).slice(0, 10)}</b></div>
          </div>
          <p class="si_detail_desc">${si_escape(si_car.si_desc)}</p>
          <div class="si_detail_tip">本页数据来自 MySQL 数据库 si_car 表，由 Express 接口 /api/cars/${si_car.si_id} 返回。</div>
        </article>`;
    } catch (si_err) {
      console.error('[车源详情] 请求失败：', si_err.message);
      si_renderError('车源加载失败：' + si_err.message + '（请确认后端已启动）');
    }
  }

  si_load();
})();
