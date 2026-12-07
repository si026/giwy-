/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 大模型调用封装：SiliconFlow Chat Completions（密钥只读取服务端 .env）

async function si_callLLM(si_messages) {
  const si_key = process.env.SILICONFLOW_API_KEY;
  if (!si_key) throw new Error('未配置 SILICONFLOW_API_KEY');

  const si_model = process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';
  const si_controller = new AbortController();
  const si_timer = setTimeout(() => si_controller.abort(), 40000);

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
        max_tokens: 700,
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

module.exports = { si_callLLM };
