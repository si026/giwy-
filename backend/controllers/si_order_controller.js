/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 用户订单接口：下单、我的订单

const si_admin = require('../models/si_admin_db');

// 创建订单（登录用户）
async function si_createOrder(si_req, si_res) {
  try {
    const si_carId = Number(si_req.body.si_car_id);
    const si_contact = String(si_req.body.si_contact || '').trim();
    if (!si_carId) return si_res.json({ code: 1, msg: '请选择车源', data: null });
    if (!si_contact) return si_res.json({ code: 1, msg: '请填写联系方式', data: null });

    const si_car = await si_admin.from('si_car').select('si_id, si_price, si_title').eq('si_id', si_carId).maybeSingle();
    if (si_car.error) throw si_car.error;
    if (!si_car.data) return si_res.json({ code: 1, msg: '车源不存在', data: null });

    const si_insert = await si_admin
      .from('si_order')
      .insert([{
        si_car_id: si_carId,
        si_user_id: si_req.si_user.si_id,
        si_price: si_car.data.si_price,
        si_status: '待支付',
        si_contact,
      }])
      .select()
      .single();
    if (si_insert.error) throw si_insert.error;

    return si_res.json({ code: 0, msg: '下单成功，请尽快支付', data: si_insert.data });
  } catch (si_err) {
    console.error('[下单失败]', si_err.message);
    return si_res.json({ code: 1, msg: '下单失败：' + si_err.message, data: null });
  }
}

// 我的订单
async function si_myOrders(si_req, si_res) {
  try {
    const si_list = await si_admin
      .from('si_order')
      .select('*, si_car:si_car_id(si_title, si_brand, si_price, si_city)')
      .eq('si_user_id', si_req.si_user.si_id)
      .order('si_created_at', { ascending: false });
    if (si_list.error) throw si_list.error;
    return si_res.json({ code: 0, msg: '查询成功', data: { total: si_list.data.length, list: si_list.data } });
  } catch (si_err) {
    console.error('[我的订单]', si_err.message);
    return si_res.json({ code: 1, msg: '查询失败：' + si_err.message, data: null });
  }
}

module.exports = { si_createOrder, si_myOrders };
