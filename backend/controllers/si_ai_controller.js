/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// AI 选车助手：把数据库车源作为上下文交给大模型，回答选车问题

const { si_getCarList } = require('../models/si_car_model');
const { si_callLLM } = require('../utils/si_llm');

// 把车源压缩成提示词上下文
function si_buildCarContext(si_cars) {
  return si_cars
    .map((si_c) => `- ${si_c.si_title}｜${si_c.si_price}万｜${si_c.si_mileage}万公里｜${si_c.si_city}｜${si_c.si_year}年｜${si_c.si_fuel}｜${String(si_c.si_desc || '').slice(0, 40)}`)
    .join('\n');
}

// 从车源标题中提取车型关键词（去掉品牌、年款与配置段）
function si_titleKey(si_title) {
  const si_parts = String(si_title || '')
    .split(/\s+/)
    .filter((si_p) => si_p && si_p.indexOf('款') === -1);
  if (si_parts.length < 2) return '';
  if (si_parts.length > 2 && /^(model|series)$/i.test(si_parts[1])) {
    return si_parts[1] + ' ' + si_parts[2];
  }
  return si_parts[1];
}

// 根据 AI 回复文本（兜底用用户提问的预算）从真实车源中挑出可点击的推荐车辆
function si_pickCars(si_cars, si_reply, si_question) {
  const si_text = String(si_reply || '').toLowerCase();
  const si_hits = [];
  si_cars.forEach((si_c) => {
    const si_key = si_titleKey(si_c.si_title).toLowerCase();
    if (!si_key) return;
    const si_pos = si_text.indexOf(si_key);
    if (si_pos > -1) si_hits.push({ si_car: si_c, si_pos: si_pos });
  });
  si_hits.sort((si_a, si_b) => si_a.si_pos - si_b.si_pos);

  // 按车型去重，保持 AI 回答中出现的先后顺序
  const si_picked = [];
  const si_seen = {};
  si_hits.forEach((si_item) => {
    const si_model = si_titleKey(si_item.si_car.si_title);
    if (si_seen[si_model]) return;
    si_seen[si_model] = true;
    si_picked.push(si_item.si_car);
  });

  // 回复未提到具体车型时，按用户提问中的预算区间筛选
  if (!si_picked.length) {
    const si_q = String(si_question || '');
    const si_range = si_q.match(/(\d+(?:\.\d+)?)\s*[-~到至]\s*(\d+(?:\.\d+)?)\s*万/);
    const si_single = si_q.match(/(\d+(?:\.\d+)?)\s*万/);
    let si_min = 0;
    let si_max = 999;
    if (si_range) {
      si_min = Number(si_range[1]) * 0.85;
      si_max = Number(si_range[2]) * 1.2;
    } else if (si_single) {
      si_min = Number(si_single[1]) * 0.6;
      si_max = Number(si_single[1]) * 1.4;
    }
    si_cars
      .filter((si_c) => Number(si_c.si_price) >= si_min && Number(si_c.si_price) <= si_max)
      .sort((si_a, si_b) => Number(si_b.si_views || 0) - Number(si_a.si_views || 0))
      .slice(0, 3)
      .forEach((si_c) => si_picked.push(si_c));
  }

  return si_picked.slice(0, 4).map((si_c) => ({
    si_id: si_c.si_id,
    si_title: si_c.si_title,
    si_brand: si_c.si_brand,
    si_price: si_c.si_price,
    si_mileage: si_c.si_mileage,
    si_city: si_c.si_city,
  }));
}

// POST /api/ai/chat
async function si_aiChat(si_req, si_res) {
  try {
    const si_messages = Array.isArray(si_req.body.si_messages) ? si_req.body.si_messages : [];
    const si_clean = si_messages
      .filter((si_m) => si_m && ['user', 'assistant'].includes(si_m.role) && typeof si_m.content === 'string')
      .slice(-12)
      .map((si_m) => ({ role: si_m.role, content: si_m.content.slice(0, 1500) }));

    if (!si_clean.length || si_clean[si_clean.length - 1].role !== 'user') {
      return si_res.json({ code: 1, msg: '请先输入想要咨询的问题', data: null });
    }

    const si_cars = await si_getCarList({});
    const si_system = [
      '你是「瓜子二手车（模仿站）」的 AI 选车助手，服务对象是准备买车或卖车的用户。',
      '要求：',
      '1. 只回答与二手车选购、本站车源、价格、里程、车况、购车流程相关的问题；无关问题礼貌拒绝。',
      '2. 推荐时优先基于下方车源清单，说明推荐理由（预算、能源类型、里程、城市等），可列出 2-3 台。',
      '3. 回答简洁，分点列出，不要编造清单外的车型或价格。',
      '4. 若用户问题信息不足（如未给预算），先追问一个关键条件。',
      '',
      '当前在售车源清单：',
      si_buildCarContext(si_cars),
    ].join('\n');

    const si_reply = await si_callLLM([{ role: 'system', content: si_system }, ...si_clean]);
    // 从真实车源中挑出 AI 提到的车辆，前端渲染为可点击卡片
    const si_lastQuestion = si_clean[si_clean.length - 1].content;
    const si_relatedCars = si_pickCars(si_cars, si_reply, si_lastQuestion);
    si_res.json({ code: 0, msg: '生成成功', data: { si_reply: si_reply, si_cars: si_relatedCars } });
  } catch (si_err) {
    console.error('[AI 选车]', si_err.message);
    si_res.json({ code: 1, msg: 'AI 助手暂时不可用：' + si_err.message, data: null });
  }
}

module.exports = { si_aiChat };
