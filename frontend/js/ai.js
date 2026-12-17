/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// AI 选车助手：对话渲染、本地存储、调用服务端大模型接口

(function si_initAi() {
  const SI_KEY = 'si_ai_history';
  const si_box = document.getElementById('si_ai_msgs');
  const si_input = document.getElementById('si_ai_text');
  const si_sendBtn = document.getElementById('si_ai_send');
  const si_greet = '你好，我是瓜子 AI 选车助手 👋\n可以告诉我预算、用途（通勤/家用/商务）、所在城市或能源偏好，我会结合站内真实车源给你推荐。';

  function si_loadHistory() {
    try {
      const si_list = JSON.parse(localStorage.getItem(SI_KEY) || '[]');
      return Array.isArray(si_list) ? si_list : [];
    } catch (si_e) {
      return [];
    }
  }

  let si_history = si_loadHistory();
  if (!si_history.length) {
    si_history = [{ role: 'assistant', content: si_greet }];
    si_save();
  }

  function si_save() {
    localStorage.setItem(SI_KEY, JSON.stringify(si_history.slice(-20)));
  }

  function si_escape(si_text) {
    return si_text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function si_format(si_text) {
    return si_escape(si_text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  }

  function si_row(si_role, si_text, si_isErr) {
    const si_wrap = document.createElement('div');
    si_wrap.className = 'si_ai_row' + (si_role === 'user' ? ' si_user' : '');
    si_wrap.innerHTML = `
      <div class="si_ai_avatar">${si_role === 'user' ? '我' : 'AI'}</div>
      <div class="si_ai_bubble${si_isErr ? ' si_err' : ''}">${si_format(si_text)}</div>`;
    return si_wrap;
  }

  function si_renderAll() {
    si_box.innerHTML = '';
    si_history.forEach((si_m) => si_box.appendChild(si_row(si_m.role, si_m.content)));
    si_scroll();
  }

  function si_scroll() {
    si_box.scrollTop = si_box.scrollHeight;
  }

  function si_showTyping() {
    const si_wrap = document.createElement('div');
    si_wrap.className = 'si_ai_row';
    si_wrap.id = 'si_ai_typing';
    si_wrap.innerHTML = '<div class="si_ai_avatar">AI</div><div class="si_ai_bubble"><span class="si_ai_typing"><i></i><i></i><i></i><em>大模型思考中，约需 10–20 秒</em></span></div>';
    si_box.appendChild(si_wrap);
    si_scroll();
  }

  async function si_send(si_text) {
    const si_content = si_text.trim();
    if (!si_content || si_sendBtn.disabled) return;

    si_input.value = '';
    si_history.push({ role: 'user', content: si_content });
    si_box.appendChild(si_row('user', si_content));
    si_save();
    si_scroll();

    si_sendBtn.disabled = true;
    si_showTyping();

    try {
      // 大模型生成较慢，设置 160 秒超时避免请求无限挂起（服务端单次 70 秒，失败重试一次）
      const si_ctrl = new AbortController();
      const si_timer = setTimeout(() => si_ctrl.abort(), 160000);
      const si_res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ si_messages: si_history.slice(-10) }),
        signal: si_ctrl.signal,
      });
      clearTimeout(si_timer);
      const si_json = await si_res.json();
      console.log('[AI 选车]', si_json);

      const si_typing = document.getElementById('si_ai_typing');
      if (si_typing) si_typing.remove();

      if (si_json.code === 0) {
        si_history.push({ role: 'assistant', content: si_json.data.si_reply });
        si_box.appendChild(si_row('assistant', si_json.data.si_reply));
        si_save();
      } else {
        si_box.appendChild(si_row('assistant', si_json.msg, true));
      }
    } catch (si_err) {
      const si_typing = document.getElementById('si_ai_typing');
      if (si_typing) si_typing.remove();
      si_box.appendChild(si_row('assistant', '网络异常，请稍后再试：' + si_err.message, true));
    } finally {
      si_sendBtn.disabled = false;
      si_scroll();
      si_input.focus();
    }
  }

  si_sendBtn.addEventListener('click', () => si_send(si_input.value));

  si_input.addEventListener('keydown', (si_e) => {
    if (si_e.key === 'Enter' && !si_e.shiftKey) {
      si_e.preventDefault();
      si_send(si_input.value);
    }
  });

  document.querySelectorAll('#si_ai_quick button').forEach((si_btn) => {
    si_btn.addEventListener('click', () => si_send(si_btn.dataset.q));
  });

  document.getElementById('si_ai_clear').addEventListener('click', () => {
    si_history = [{ role: 'assistant', content: si_greet }];
    si_save();
    si_renderAll();
  });

  si_renderAll();
})();
