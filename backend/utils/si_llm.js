/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 大模型调用封装：SiliconFlow Chat Completions（密钥只读取服务端 .env）

// 单次请求：高峰期生成较慢，超时放宽到 70 秒（失败自动重试一次，总上限约 140 秒）
async function si_requestOnce(si_messages, si_key, si_model) {
  const si_controller = new AbortController();
  const si_timer = setTimeout(() => si_controller.abort(), 70000);

  try {
    const si_res = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + si_key,
      },
      body: JSON.stringify({
        model: si_model,
        messages: si_messages,
        temperature: 0.6,
        max_tokens: 600,
      }),
      signal: si_controller.signal,
    });

    if (!si_res.ok) {
      const si_text = await si_res.text();
      throw new Error('大模型接口异常（HTTP ' + si_res.status + '）：' + si_text.slice(0, 120));
    }

    const si_json = await si_res.json();
    const si_reply = si_json.choices && si_json.choices[0] && si_json.choices[0].message
      ? si_json.choices[0].message.content
      : '';
    if (!si_reply) throw new Error('大模型未返回内容');
    return si_reply.trim();
  } finally {
    clearTimeout(si_timer);
  }
}

async function si_callLLM(si_messages) {
  const si_key = process.env.SILICONFLOW_API_KEY;
  if (!si_key) throw new Error('未配置 SILICONFLOW_API_KEY');

  const si_model = process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';

  // 超时或网络抖动时自动重试一次；参数/密钥类错误（HTTP 4xx）不重试
  let si_lastErr = null;
  for (let si_i = 0; si_i < 2; si_i++) {
    try {
      return await si_requestOnce(si_messages, si_key, si_model);
    } catch (si_err) {
      si_lastErr = si_err;
      if (/HTTP 4\d\d/.test(si_err.message)) break;
    }
  }
  throw si_lastErr;
}

module.exports = { si_callLLM };
