/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 后台管理接口：车源 / 用户 / 订单的增删改查（含搜索、分页）与仪表盘统计

const si_admin = require('../models/si_admin_db');
const { si_hashPassword } = require('../utils/si_security');

// 分页参数
function si_pager(si_query) {
  const si_page = Math.max(1, Number(si_query.page) || 1);
  const si_size = Math.min(50, Math.max(1, Number(si_query.pageSize) || 10));
  return { si_page, si_size, si_from: (si_page - 1) * si_size, si_to: si_page * si_size - 1 };
}

// 关键词清洗（去掉会破坏 PostgREST 过滤语法的字符）
function si_cleanKeyword(si_keyword) {
  return String(si_keyword || '').trim().replace(/[,%()]/g, '');
}

// 只保留白名单字段
function si_pick(si_body, si_fields) {
  const si_out = {};
  si_fields.forEach((si_f) => {
    if (si_body[si_f] !== undefined) si_out[si_f] = si_body[si_f];
  });
  return si_out;
}

const SI_CAR_FIELDS = ['si_title', 'si_brand', 'si_model', 'si_year', 'si_price', 'si_mileage', 'si_city', 'si_transmission', 'si_fuel', 'si_desc', 'si_views', 'si_published_at'];

/* ================= 车源 ================= */
async function si_adminListCars(si_req, si_res) {
  try {
    const { si_page, si_size, si_from, si_to } = si_pager(si_req.query);
    const si_keyword = si_cleanKeyword(si_req.query.si_keyword);
    let si_query = si_admin.from('si_car').select('*', { count: 'exact' });
    if (si_keyword) si_query = si_query.or(`si_title.ilike.%${si_keyword}%,si_brand.ilike.%${si_keyword}%,si_city.ilike.%${si_keyword}%`);
    const si_list = await si_query.order('si_id', { ascending: false }).range(si_from, si_to);
    if (si_list.error) throw si_list.error;
    si_res.json({ code: 0, msg: '查询成功', data: { list: si_list.data, total: si_list.count || 0, page: si_page, pageSize: si_size } });
  } catch (si_err) {
    si_res.json({ code: 1, msg: '查询失败：' + si_err.message, data: null });
  }
}

async function si_adminCreateCar(si_req, si_res) {
  try {
    const si_row = si_pick(si_req.body, SI_CAR_FIELDS);
    if (!si_row.si_title || !si_row.si_brand) return si_res.json({ code: 1, msg: '标题与品牌为必填项', data: null });
    const si_insert = await si_admin.from('si_car').insert([si_row]).select().single();
    if (si_insert.error) throw si_insert.error;
    si_res.json({ code: 0, msg: '新增成功', data: si_insert.data });
  } catch (si_err) {
    si_res.json({ code: 1, msg: '新增失败：' + si_err.message, data: null });
  }
}

async function si_adminUpdateCar(si_req, si_res) {
  try {
    const si_row = si_pick(si_req.body, SI_CAR_FIELDS);
    if (Object.keys(si_row).length === 0) return si_res.json({ code: 1, msg: '没有需要修改的字段', data: null });
    const si_update = await si_admin.from('si_car').update(si_row).eq('si_id', si_req.params.si_id).select().single();
    if (si_update.error) throw si_update.error;
    si_res.json({ code: 0, msg: '修改成功', data: si_update.data });
  } catch (si_err) {
    si_res.json({ code: 1, msg: '修改失败：' + si_err.message, data: null });
  }
}

async function si_adminDeleteCar(si_req, si_res) {
  try {
    const si_delete = await si_admin.from('si_car').delete().eq('si_id', si_req.params.si_id);
    if (si_delete.error) throw si_delete.error;
    si_res.json({ code: 0, msg: '删除成功', data: null });
  } catch (si_err) {
    si_res.json({ code: 1, msg: '删除失败（该车源可能存在关联订单）：' + si_err.message, data: null });
  }
}

/* ================= 用户 ================= */
const SI_USER_FIELDS = ['si_nickname', 'si_phone', 'si_email', 'si_role'];

async function si_adminListUsers(si_req, si_res) {
  try {
    const { si_page, si_size, si_from, si_to } = si_pager(si_req.query);
    const si_keyword = si_cleanKeyword(si_req.query.si_keyword);
    let si_query = si_admin.from('si_user').select('si_id, si_username, si_nickname, si_phone, si_email, si_role, si_created_at', { count: 'exact' });
    if (si_keyword) si_query = si_query.or(`si_username.ilike.%${si_keyword}%,si_nickname.ilike.%${si_keyword}%,si_phone.ilike.%${si_keyword}%`);
    const si_list = await si_query.order('si_created_at', { ascending: false }).range(si_from, si_to);
    if (si_list.error) throw si_list.error;
    si_res.json({ code: 0, msg: '查询成功', data: { list: si_list.data, total: si_list.count || 0, page: si_page, pageSize: si_size } });
  } catch (si_err) {
    si_res.json({ code: 1, msg: '查询失败：' + si_err.message, data: null });
  }
}

async function si_adminCreateUser(si_req, si_res) {
  try {
    const si_username = String(si_req.body.si_username || '').trim();
    const si_password = String(si_req.body.si_password || '');
    if (!/^[a-zA-Z0-9_]{4,16}$/.test(si_username)) return si_res.json({ code: 1, msg: '用户名需为 4-16 位字母、数字或下划线', data: null });
    if (si_password.length < 6) return si_res.json({ code: 1, msg: '密码至少 6 位', data: null });

    const si_row = si_pick(si_req.body, SI_USER_FIELDS);
    si_row.si_username = si_username;
    si_row.si_password_hash = si_hashPassword(si_password);
    if (!si_row.si_role) si_row.si_role = 'user';

    const si_insert = await si_admin.from('si_user').insert([si_row]).select('si_id, si_username, si_nickname, si_phone, si_email, si_role, si_created_at').single();
    if (si_insert.error) throw si_insert.error;
    si_res.json({ code: 0, msg: '新增成功', data: si_insert.data });
  } catch (si_err) {
    si_res.json({ code: 1, msg: '新增失败：' + si_err.message, data: null });
  }
}

async function si_adminUpdateUser(si_req, si_res) {
  try {
    const si_row = si_pick(si_req.body, SI_USER_FIELDS);
    if (si_req.body.si_password) si_row.si_password_hash = si_hashPassword(String(si_req.body.si_password));
    if (Object.keys(si_row).length === 0) return si_res.json({ code: 1, msg: '没有需要修改的字段', data: null });
    const si_update = await si_admin.from('si_user').update(si_row).eq('si_id', si_req.params.si_id).select('si_id, si_username, si_nickname, si_phone, si_email, si_role').single();
    if (si_update.error) throw si_update.error;
    si_res.json({ code: 0, msg: '修改成功', data: si_update.data });
  } catch (si_err) {
    si_res.json({ code: 1, msg: '修改失败：' + si_err.message, data: null });
  }
}

async function si_adminDeleteUser(si_req, si_res) {
  try {
    if (si_req.params.si_id === si_req.si_user.si_id) {
      return si_res.json({ code: 1, msg: '不能删除当前登录的管理员账号', data: null });
    }
    const si_delete = await si_admin.from('si_user').delete().eq('si_id', si_req.params.si_id);
    if (si_delete.error) throw si_delete.error;
    si_res.json({ code: 0, msg: '删除成功', data: null });
  } catch (si_err) {
    si_res.json({ code: 1, msg: '删除失败：' + si_err.message, data: null });
  }
}

/* ================= 订单 ================= */
const SI_ORDER_FIELDS = ['si_car_id', 'si_user_id', 'si_price', 'si_status', 'si_contact'];

async function si_adminListOrders(si_req, si_res) {
  try {
    const { si_page, si_size, si_from, si_to } = si_pager(si_req.query);
    const si_keyword = si_cleanKeyword(si_req.query.si_keyword);
    let si_query = si_admin.from('si_order').select('*, si_car:si_car_id(si_title, si_brand), si_user:si_user_id(si_username, si_nickname)', { count: 'exact' });
    if (si_keyword) si_query = si_query.or(`si_status.eq.${si_keyword},si_contact.ilike.%${si_keyword}%`);
    const si_list = await si_query.order('si_created_at', { ascending: false }).range(si_from, si_to);
    if (si_list.error) throw si_list.error;
    si_res.json({ code: 0, msg: '查询成功', data: { list: si_list.data, total: si_list.count || 0, page: si_page, pageSize: si_size } });
  } catch (si_err) {
    si_res.json({ code: 1, msg: '查询失败：' + si_err.message, data: null });
  }
}

async function si_adminCreateOrder(si_req, si_res) {
  try {
    const si_row = si_pick(si_req.body, SI_ORDER_FIELDS);
    if (!si_row.si_car_id || !si_row.si_price) return si_res.json({ code: 1, msg: '车源与成交价为必填项', data: null });
    if (!si_row.si_status) si_row.si_status = '待支付';
    const si_insert = await si_admin.from('si_order').insert([si_row]).select().single();
    if (si_insert.error) throw si_insert.error;
    si_res.json({ code: 0, msg: '新增成功', data: si_insert.data });
  } catch (si_err) {
    si_res.json({ code: 1, msg: '新增失败：' + si_err.message, data: null });
  }
}

async function si_adminUpdateOrder(si_req, si_res) {
  try {
    const si_row = si_pick(si_req.body, SI_ORDER_FIELDS);
    if (Object.keys(si_row).length === 0) return si_res.json({ code: 1, msg: '没有需要修改的字段', data: null });
    const si_update = await si_admin.from('si_order').update(si_row).eq('si_id', si_req.params.si_id).select().single();
    if (si_update.error) throw si_update.error;
    si_res.json({ code: 0, msg: '修改成功', data: si_update.data });
  } catch (si_err) {
    si_res.json({ code: 1, msg: '修改失败：' + si_err.message, data: null });
  }
}

async function si_adminDeleteOrder(si_req, si_res) {
  try {
    const si_delete = await si_admin.from('si_order').delete().eq('si_id', si_req.params.si_id);
    if (si_delete.error) throw si_delete.error;
    si_res.json({ code: 0, msg: '删除成功', data: null });
  } catch (si_err) {
    si_res.json({ code: 1, msg: '删除失败：' + si_err.message, data: null });
  }
}

/* ================= 仪表盘统计 ================= */
async function si_adminStats(si_req, si_res) {
  try {
    const [si_cars, si_users, si_orders] = await Promise.all([
      si_admin.from('si_car').select('si_brand, si_price'),
      si_admin.from('si_user').select('si_id'),
      si_admin.from('si_order').select('si_status, si_price, si_created_at'),
    ]);
    if (si_cars.error) throw si_cars.error;
    if (si_users.error) throw si_users.error;
    if (si_orders.error) throw si_orders.error;

    // 品牌分布
    const si_brandMap = {};
    si_cars.data.forEach((si_c) => {
      si_brandMap[si_c.si_brand] = (si_brandMap[si_c.si_brand] || 0) + 1;
    });
    const si_brandDist = Object.entries(si_brandMap)
      .map(([si_name, si_value]) => ({ si_name, si_value }))
      .sort((si_a, si_b) => si_b.si_value - si_a.si_value);

    // 订单状态分布
    const si_statusMap = {};
    si_orders.data.forEach((si_o) => {
      si_statusMap[si_o.si_status] = (si_statusMap[si_o.si_status] || 0) + 1;
    });
    const si_statusDist = Object.entries(si_statusMap).map(([si_name, si_value]) => ({ si_name, si_value }));

    // 近 7 天订单趋势
    // 窗口锚点规则：订单日期若全部滚出「今天往前 6 天」，则以最新订单日为窗口终点，
    // 避免演示时订单时间过期导致趋势图全为 0；否则正常以今天为终点。
    const si_dayKey = (si_d) =>
      `${si_d.getFullYear()}-${String(si_d.getMonth() + 1).padStart(2, '0')}-${String(si_d.getDate()).padStart(2, '0')}`;

    const si_orderDays = si_orders.data
      .map((si_o) => String(si_o.si_created_at || '').slice(0, 10))
      .filter(Boolean)
      .sort();

    let si_anchor = new Date();
    si_anchor.setHours(0, 0, 0, 0);
    if (si_orderDays.length) {
      const si_latest = new Date(`${si_orderDays[si_orderDays.length - 1]}T00:00:00`);
      const si_gapDays = Math.round((si_anchor - si_latest) / 86400000);
      if (si_gapDays > 6) si_anchor = si_latest;
    }

    const si_trend = [];
    for (let si_i = 6; si_i >= 0; si_i -= 1) {
      const si_day = new Date(si_anchor);
      si_day.setDate(si_day.getDate() - si_i);
      const si_key = si_dayKey(si_day);
      const si_count = si_orders.data.filter((si_o) => String(si_o.si_created_at || '').slice(0, 10) === si_key).length;
      si_trend.push({ si_date: `${String(si_day.getMonth() + 1).padStart(2, '0')}-${String(si_day.getDate()).padStart(2, '0')}`, si_count });
    }

    const si_amount = si_orders.data
      .filter((si_o) => si_o.si_status !== '已取消')
      .reduce((si_sum, si_o) => si_sum + Number(si_o.si_price || 0), 0);
    const si_avgPrice = si_cars.data.length
      ? si_cars.data.reduce((si_sum, si_c) => si_sum + Number(si_c.si_price || 0), 0) / si_cars.data.length
      : 0;

    si_res.json({
      code: 0,
      msg: '统计成功',
      data: {
        si_totals: {
          si_cars: si_cars.data.length,
          si_users: si_users.data.length,
          si_orders: si_orders.data.length,
          si_amount: Number(si_amount.toFixed(2)),
          si_avgPrice: Number(si_avgPrice.toFixed(2)),
        },
        si_brandDist,
        si_statusDist,
        si_trend,
      },
    });
  } catch (si_err) {
    si_res.json({ code: 1, msg: '统计失败：' + si_err.message, data: null });
  }
}

module.exports = {
  si_adminListCars,
  si_adminCreateCar,
  si_adminUpdateCar,
  si_adminDeleteCar,
  si_adminListUsers,
  si_adminCreateUser,
  si_adminUpdateUser,
  si_adminDeleteUser,
  si_adminListOrders,
  si_adminCreateOrder,
  si_adminUpdateOrder,
  si_adminDeleteOrder,
  si_adminStats,
};
