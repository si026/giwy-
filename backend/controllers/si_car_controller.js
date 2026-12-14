/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 车源控制器：统一 JSON 响应 { code, msg, data }

const { si_getCarList, si_getCarById, si_getBrands, si_incCarViews, si_getPriceRanges } = require('../models/si_car_model');

// GET /api/cars 车源列表
async function si_listCars(si_req, si_res) {
  try {
    const si_brand = (si_req.query.si_brand || '').trim();
    const si_keyword = (si_req.query.si_keyword || '').trim();
    const si_sort = (si_req.query.si_sort || '').trim();
    const si_fuel = (si_req.query.si_fuel || '').trim();
    const si_price_min = (si_req.query.si_price_min || '').trim();
    const si_price_max = (si_req.query.si_price_max || '').trim();
    const si_data = await si_getCarList({
      si_brand,
      si_keyword,
      si_sort,
      si_fuel,
      si_price_min,
      si_price_max,
    });
    si_res.json({ code: 0, msg: '查询成功', data: { list: si_data, total: si_data.length } });
  } catch (si_err) {
    console.error('[车源列表]', si_err.message);
    si_res.json({ code: 1, msg: '车源列表查询失败：' + si_err.message, data: null });
  }
}

// GET /api/cars/brands 品牌统计
async function si_listBrands(si_req, si_res) {
  try {
    const si_data = await si_getBrands();
    si_res.json({ code: 0, msg: '查询成功', data: { list: si_data } });
  } catch (si_err) {
    console.error('[品牌统计]', si_err.message);
    si_res.json({ code: 1, msg: '品牌统计查询失败：' + si_err.message, data: null });
  }
}

// GET /api/cars/:si_id 车源详情
async function si_carDetail(si_req, si_res) {
  try {
    const si_id = Number(si_req.params.si_id);
    if (!Number.isInteger(si_id) || si_id <= 0) {
      return si_res.json({ code: 1, msg: '车源 id 不合法', data: null });
    }
    const si_data = await si_getCarById(si_id);
    if (!si_data) {
      return si_res.json({ code: 1, msg: '车源不存在', data: null });
    }
    si_res.json({ code: 0, msg: '查询成功', data: si_data });
  } catch (si_err) {
    console.error('[车源详情]', si_err.message);
    si_res.json({ code: 1, msg: '车源详情查询失败：' + si_err.message, data: null });
  }
}

// POST /api/cars/:si_id/view 浏览量 +1（详情页每次访问调用）
async function si_carView(si_req, si_res) {
  try {
    const si_id = Number(si_req.params.si_id);
    if (!Number.isInteger(si_id) || si_id <= 0) {
      return si_res.json({ code: 1, msg: '车源 id 不合法', data: null });
    }
    const si_views = await si_incCarViews(si_id);
    if (si_views === null) {
      return si_res.json({ code: 1, msg: '车源不存在', data: null });
    }
    si_res.json({ code: 0, msg: '浏览量已更新', data: { si_id, si_views } });
  } catch (si_err) {
    console.error('[浏览量统计]', si_err.message);
    si_res.json({ code: 1, msg: '浏览量统计失败：' + si_err.message, data: null });
  }
}

// GET /api/cars/price-ranges 价格区间分布（首页图表）
async function si_priceRanges(si_req, si_res) {
  try {
    const si_data = await si_getPriceRanges();
    si_res.json({ code: 0, msg: '查询成功', data: { list: si_data } });
  } catch (si_err) {
    console.error('[价格区间统计]', si_err.message);
    si_res.json({ code: 1, msg: '价格区间统计失败：' + si_err.message, data: null });
  }
}

module.exports = { si_listCars, si_listBrands, si_carDetail, si_carView, si_priceRanges };
