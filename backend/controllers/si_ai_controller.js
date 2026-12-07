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
    si_res.json({ code: 0, msg: '生成成功', data: { si_reply } });
  } catch (si_err) {
    console.error('[AI 选车]', si_err.message);
    si_res.json({ code: 1, msg: 'AI 助手暂时不可用：' + si_err.message, data: null });
  }
}

module.exports = { si_aiChat };
