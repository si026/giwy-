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

  // AI 推荐的车源卡片（来自数据库，点击进入详情页）
  function si_carCards(si_cars) {
    if (!Array.isArray(si_cars) || !si_cars.length) return '';
    const si_items = si_cars
      .map((si_c) => {
        const si_img = window.si_carImage ? window.si_carImage(si_c) : '';
        const si_thumb = si_img
          ? `<img src="${si_img}" alt="${si_escape(si_c.si_title)}" loading="lazy" />`
          : `<span class="si_ai_car_fallback">${si_escape(String(si_c.si_brand || '车源').slice(0, 2))}</span>`;
        return `
          <a class="si_ai_car" href="./car-detail.html?si_id=${si_c.si_id}">
            <span class="si_ai_car_thumb">${si_thumb}</span>
            <span class="si_ai_car_info">
              <b>${si_escape(si_c.si_title)}</b>
              <em>${si_c.si_price} 万 · ${si_c.si_mileage} 万公里 · ${si_escape(si_c.si_city)}</em>
            </span>
            <span class="si_ai_car_go">查看 →</span>
          </a>`;
      })
      .join('');
    return `<div class="si_ai_cars"><p class="si_ai_cars_tip">以下为站内真实车源，点击可查看详情</p>${si_items}</div>`;
  }

  function si_row(si_role, si_text, si_isErr, si_cars) {
    const si_wrap = document.createElement('div');
    si_wrap.className = 'si_ai_row' + (si_role === 'user' ? ' si_user' : '');
    si_wrap.innerHTML = `
      <div class="si_ai_avatar">${si_role === 'user' ? '我' : 'AI'}</div>
      <div class="si_ai_bubble${si_isErr ? ' si_err' : ''}">${si_format(si_text)}${si_carCards(si_cars)}</div>`;
    return si_wrap;
  }

  function si_renderAll() {
    si_box.innerHTML = '';
    si_history.forEach((si_m) => si_box.appendChild(si_row(si_m.role, si_m.content, false, si_m.si_cars)));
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
        si_history.push({ role: 'assistant', content: si_json.data.si_reply, si_cars: si_json.data.si_cars || [] });
        si_box.appendChild(si_row('assistant', si_json.data.si_reply, false, si_json.data.si_cars));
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
