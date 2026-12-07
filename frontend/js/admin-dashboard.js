/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 仪表盘：拉取统计接口并渲染 ECharts 图表

(async function si_initDashboard() {
  if (!document.getElementById('si_chart_brand')) return;

  const si_json = await window.si_admin_request('/admin/stats');
  if (si_json.code !== 0) {
    si_admin_toast(si_json.msg);
    return;
  }

  const { si_totals: si_t, si_brandDist: si_brand, si_statusDist: si_status, si_trend: si_trend } = si_json.data;

  document.getElementById('si_stat_cars').innerHTML = `${si_t.si_cars}<small>台</small>`;
  document.getElementById('si_stat_users').innerHTML = `${si_t.si_users}<small>人</small>`;
  document.getElementById('si_stat_orders').innerHTML = `${si_t.si_orders}<small>单</small>`;
  document.getElementById('si_stat_amount').innerHTML = `${si_t.si_amount}<small>万</small>`;

  const si_green = '#00b25a';

  // 品牌柱状图
  const si_brandChart = echarts.init(document.getElementById('si_chart_brand'));
  si_brandChart.setOption({
    grid: { left: 40, right: 16, top: 20, bottom: 46 },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: si_brand.map((si_i) => si_i.si_name),
      axisLabel: { interval: 0, rotate: 32, fontSize: 11, color: '#5f6670' },
      axisLine: { lineStyle: { color: '#e6e8ec' } },
    },
    yAxis: { type: 'value', minInterval: 1, splitLine: { lineStyle: { color: '#f1f4f2' } }, axisLabel: { color: '#8a939e' } },
    series: [{
      type: 'bar',
      data: si_brand.map((si_i) => si_i.si_value),
      barWidth: 18,
      itemStyle: { color: si_green, borderRadius: [4, 4, 0, 0] },
    }],
  });

  // 近 7 天订单折线
  const si_trendChart = echarts.init(document.getElementById('si_chart_trend'));
  si_trendChart.setOption({
    grid: { left: 40, right: 20, top: 20, bottom: 36 },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: si_trend.map((si_i) => si_i.si_date),
      axisLine: { lineStyle: { color: '#e6e8ec' } },
      axisLabel: { color: '#5f6670' },
    },
    yAxis: { type: 'value', minInterval: 1, splitLine: { lineStyle: { color: '#f1f4f2' } }, axisLabel: { color: '#8a939e' } },
    series: [{
      type: 'line',
      smooth: true,
      data: si_trend.map((si_i) => si_i.si_count),
      symbolSize: 7,
      lineStyle: { width: 3, color: si_green },
      itemStyle: { color: si_green },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: 'rgba(0,178,90,0.28)' },
          { offset: 1, color: 'rgba(0,178,90,0.02)' },
        ]),
      },
    }],
  });

  // 订单状态环形图
  const si_statusChart = echarts.init(document.getElementById('si_chart_status'));
  si_statusChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, icon: 'circle', textStyle: { color: '#5f6670' } },
    color: ['#00b25a', '#57c48b', '#0d9f6e', '#b9c2bd'],
    series: [{
      type: 'pie',
      radius: ['42%', '66%'],
      center: ['50%', '44%'],
      avoidLabelOverlap: true,
      label: { formatter: '{b}\n{c} 单', color: '#5f6670', fontSize: 12 },
      data: si_status.map((si_i) => ({ name: si_i.si_name, value: si_i.si_value })),
    }],
  });

  window.addEventListener('resize', () => {
    si_brandChart.resize();
    si_trendChart.resize();
    si_statusChart.resize();
  });
})();
