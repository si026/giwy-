/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash */
// 首页扩展：价格区间分布图（ECharts 本地文件）+ 最近浏览（localStorage）

(function si_initIndexExtras() {
  // ---------- 价格区间分布 ----------
  async function si_renderPriceChart() {
    const si_box = document.getElementById('si_price_chart');
    if (!si_box || !window.echarts) return;

    const si_chart = window.echarts.init(si_box);
    si_chart.showLoading({ text: '加载中', color: '#00b25a', textColor: '#6b7a86', maskColor: 'rgba(255,255,255,0.6)' });

    try {
      const si_res = await fetch('/api/cars/price-ranges');
      const si_json = await si_res.json();
      console.log('[价格区间分布] 接口返回：', si_json);

      if (si_json.code !== 0 || !si_json.data) throw new Error(si_json.msg || '接口返回异常');
      const si_list = si_json.data.list || [];
      si_chart.hideLoading();

      si_chart.setOption({
        grid: { left: 8, right: 16, top: 34, bottom: 6, containLabel: true },
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          backgroundColor: 'rgba(24, 40, 32, 0.92)',
          borderWidth: 0,
          textStyle: { color: '#fff', fontSize: 12 },
          formatter: (si_params) => {
            const si_item = si_params[0];
            return `${si_item.name}<br/>在售 <b>${si_item.value}</b> 台`;
          },
        },
        xAxis: {
          type: 'category',
          data: si_list.map((si_item) => si_item.si_label),
          axisTick: { show: false },
          axisLine: { lineStyle: { color: '#e2e8e5' } },
          axisLabel: { color: '#6b7a86', fontSize: 12 },
        },
        yAxis: {
          type: 'value',
          minInterval: 1,
          splitLine: { lineStyle: { color: '#f1f5f3' } },
          axisLabel: { color: '#9aa7b1', fontSize: 11 },
        },
        series: [
          {
            type: 'bar',
            barWidth: 26,
            data: si_list.map((si_item) => Number(si_item.si_total)),
            itemStyle: {
              borderRadius: [6, 6, 0, 0],
              color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#2fd07a' },
                { offset: 1, color: '#00a350' },
              ]),
            },
            label: {
              show: true,
              position: 'top',
              color: '#2b3a33',
              fontSize: 12,
              fontWeight: 600,
              formatter: '{c} 台',
            },
            emphasis: { itemStyle: { color: '#00b25a' } },
            animationDuration: 900,
            animationEasing: 'cubicOut',
          },
        ],
      });

      window.addEventListener('resize', () => si_chart.resize());
    } catch (si_err) {
      console.error('[价格区间分布] 请求失败：', si_err.message);
      si_chart.hideLoading();
      si_box.innerHTML = '<p class="si_insight_error">价格分布加载失败，请确认后端已启动</p>';
    }
  }

  // ---------- 最近浏览（优先读 IndexedDB，回退 localStorage） ----------
  async function si_renderRecent() {
    const si_wrap = document.getElementById('si_recent');
    const si_listBox = document.getElementById('si_recent_list');
    if (!si_wrap || !si_listBox) return;

    let si_list = [];
    if (window.si_idb) {
      si_list = await window.si_idb.si_all('si_recent', 5);
    }
    if (!si_list.length) {
      try {
        si_list = JSON.parse(localStorage.getItem('si_recent') || '[]');
      } catch (si_err) {
        console.error('[最近浏览] 读取失败：', si_err.message);
      }
    }

    if (!si_list.length) {
      si_wrap.hidden = true;
      return;
    }

    si_wrap.hidden = false;
    si_listBox.innerHTML = si_list.slice(0, 5).map((si_item) => {
      const si_img = (window.si_carImage && window.si_carImage(si_item)) || '';
      const si_icon = (window.si_brandIconClass && window.si_brandIconClass(si_item.si_brand)) || 'si_icon_che';
      const si_cover = si_img
        ? `<img class="si_recent_img" src="${si_img}" alt="${si_item.si_title}" />`
        : `<i class="si_ifont ${si_icon} si_recent_icon"></i>`;
      return `
        <li class="si_recent_item">
          <a href="./car-detail.html?si_id=${si_item.si_id}">
            ${si_cover}
            <span class="si_recent_text">
              <b>${si_item.si_title}</b>
              <em>${Number(si_item.si_price).toFixed(2)} 万 · ${Number(si_item.si_mileage)} 万公里 · ${si_item.si_city}</em>
            </span>
          </a>
        </li>`;
    }).join('');
  }

  si_renderPriceChart();
  si_renderRecent();
})();
