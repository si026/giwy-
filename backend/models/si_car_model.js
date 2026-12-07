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

module.exports = { si_getCarList, si_getCarById, si_getBrands };
