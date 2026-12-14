/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 二手车车源数据模型（Supabase 表 si_car）

const si_supabase = require('./si_db');

const SI_LIST_FIELDS =
  'si_id, si_title, si_brand, si_model, si_year, si_price, si_mileage, si_city, ' +
  'si_transmission, si_fuel, si_views, si_published_at';

// 去除会破坏 PostgREST 过滤语法的字符
function si_safeKeyword(si_text) {
  return String(si_text).replace(/[,()%]/g, '').trim();
}

// 查询车源列表：品牌、能源、价格区间、关键词、排序
async function si_getCarList({ si_brand, si_keyword, si_sort, si_fuel, si_price_min, si_price_max } = {}) {
  let si_query = si_supabase.from('si_car').select(SI_LIST_FIELDS);

  if (si_brand) si_query = si_query.eq('si_brand', si_brand);
  if (si_fuel) si_query = si_query.eq('si_fuel', si_fuel);
  if (Number(si_price_min) > 0) si_query = si_query.gte('si_price', Number(si_price_min));
  if (Number(si_price_max) > 0) si_query = si_query.lte('si_price', Number(si_price_max));

  const si_kw = si_safeKeyword(si_keyword || '');
  if (si_kw) {
    si_query = si_query.or(
      `si_title.ilike.%${si_kw}%,si_model.ilike.%${si_kw}%,si_city.ilike.%${si_kw}%`,
    );
  }

  // 排序白名单
  const si_sortMap = {
    si_price_asc: ['si_price', true],
    si_price_desc: ['si_price', false],
    si_mileage_asc: ['si_mileage', true],
    si_new: ['si_published_at', false],
  };
  const [si_column, si_ascending] = si_sortMap[si_sort] || ['si_published_at', false];
  si_query = si_query.order(si_column, { ascending: si_ascending });

  const { data, error } = await si_query;
  if (error) throw new Error(error.message);
  return data || [];
}

// 按 id 查询车源详情
async function si_getCarById(si_id) {
  const { data, error } = await si_supabase
    .from('si_car')
    .select(SI_LIST_FIELDS + ', si_desc')
    .eq('si_id', si_id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

// 品牌聚合统计（在 Node 侧汇总）
async function si_getBrands() {
  const { data, error } = await si_supabase.from('si_car').select('si_brand, si_price');
  if (error) throw new Error(error.message);

  const si_map = new Map();
  (data || []).forEach((si_row) => {
    const si_item = si_map.get(si_row.si_brand) || {
      si_name: si_row.si_brand,
      si_total: 0,
      si_min_price: Number(si_row.si_price),
    };
    si_item.si_total += 1;
    si_item.si_min_price = Math.min(si_item.si_min_price, Number(si_row.si_price));
    si_map.set(si_row.si_brand, si_item);
  });

  return Array.from(si_map.values()).sort(
    (si_a, si_b) => si_b.si_total - si_a.si_total || si_a.si_name.localeCompare(si_b.si_name),
  );
}

// 浏览量 +1（Supabase 无原子自增，先读当前值再写回）
async function si_incCarViews(si_id) {
  const { data: si_row, error: si_err } = await si_supabase
    .from('si_car')
    .select('si_views')
    .eq('si_id', si_id)
    .maybeSingle();
  if (si_err) throw new Error(si_err.message);
  if (!si_row) return null;

  const si_next = Number(si_row.si_views || 0) + 1;
  const { error: si_updateErr } = await si_supabase
    .from('si_car')
    .update({ si_views: si_next })
    .eq('si_id', si_id);
  if (si_updateErr) throw new Error(si_updateErr.message);
  return si_next;
}

// 价格区间分布统计（7 个区间，按价格升序）
async function si_getPriceRanges() {
  const { data, error } = await si_supabase.from('si_car').select('si_price');
  if (error) throw new Error(error.message);

  const si_ranges = [
    { si_label: '5万以下', si_min: 0, si_max: 5 },
    { si_label: '5-10万', si_min: 5, si_max: 10 },
    { si_label: '10-15万', si_min: 10, si_max: 15 },
    { si_label: '15-20万', si_min: 15, si_max: 20 },
    { si_label: '20-25万', si_min: 20, si_max: 25 },
    { si_label: '25-30万', si_min: 25, si_max: 30 },
    { si_label: '30万以上', si_min: 30, si_max: Infinity },
  ];

  return si_ranges.map((si_range) => ({
    si_label: si_range.si_label,
    si_total: (data || []).filter((si_row) => {
      const si_price = Number(si_row.si_price);
      return si_price >= si_range.si_min && si_price < si_range.si_max;
    }).length,
  }));
}

module.exports = { si_getCarList, si_getCarById, si_getBrands, si_incCarViews, si_getPriceRanges };
