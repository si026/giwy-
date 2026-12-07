/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 二手车车源数据模型（表 si_car）

const si_pool = require('./si_db');

// 查询车源列表，支持品牌、关键词、排序
async function si_getCarList({ si_brand, si_keyword, si_sort } = {}) {
  let si_sql =
    'SELECT si_id, si_title, si_brand, si_model, si_year, si_price, si_mileage, si_city, ' +
    'si_transmission, si_fuel, si_views, si_published_at FROM si_car WHERE 1 = 1';
  const si_params = [];

  if (si_brand) {
    si_sql += ' AND si_brand = ?';
    si_params.push(si_brand);
  }
  if (si_keyword) {
    si_sql += ' AND (si_title LIKE ? OR si_model LIKE ? OR si_city LIKE ?)';
    si_params.push(`%${si_keyword}%`, `%${si_keyword}%`, `%${si_keyword}%`);
  }

  // 排序白名单，防止 SQL 注入
  const si_sortMap = {
    si_price_asc: 'si_price ASC',
    si_price_desc: 'si_price DESC',
    si_mileage_asc: 'si_mileage ASC',
    si_new: 'si_published_at DESC',
  };
  si_sql += ' ORDER BY ' + (si_sortMap[si_sort] || 'si_published_at DESC, si_id DESC');

  const [si_rows] = await si_pool.query(si_sql, si_params);
  return si_rows;
}

// 按 id 查询车源详情
async function si_getCarById(si_id) {
  const [si_rows] = await si_pool.query(
    'SELECT si_id, si_title, si_brand, si_model, si_year, si_price, si_mileage, si_city, ' +
      'si_transmission, si_fuel, si_desc, si_views, si_published_at FROM si_car WHERE si_id = ? LIMIT 1',
    [si_id],
  );
  return si_rows[0] || null;
}

// 品牌聚合统计
async function si_getBrands() {
  const [si_rows] = await si_pool.query(
    'SELECT si_brand AS si_name, COUNT(*) AS si_total, MIN(si_price) AS si_min_price ' +
      'FROM si_car GROUP BY si_brand ORDER BY si_total DESC, si_name ASC',
  );
  return si_rows;
}

module.exports = { si_getCarList, si_getCarById, si_getBrands };
