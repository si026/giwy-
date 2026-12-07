/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 登录 / 注册 / 个人中心 交互逻辑

(function si_initAuth() {
  const si_page = document.body.dataset.page;
  const SI_API = '/api';

  /* ---------- 公共工具 ---------- */
  function si_getToken() {
    return localStorage.getItem('si_token') || '';
  }

  function si_getUser() {
    try {
      return JSON.parse(localStorage.getItem('si_user') || 'null');
    } catch (si_e) {
      return null;
    }
  }

  function si_saveAuth(si_data) {
    localStorage.setItem('si_token', si_data.si_token);
    localStorage.setItem('si_user', JSON.stringify(si_data.si_user));
  }

  async function si_request(si_path, si_options = {}) {
    const si_headers = { 'Content-Type': 'application/json', ...(si_options.headers || {}) };
    const si_token = si_getToken();
    if (si_token) si_headers.Authorization = 'Bearer ' + si_token;

    const si_res = await fetch(SI_API + si_path, { ...si_options, headers: si_headers });
    const si_json = await si_res.json();
    console.log('[接口]', si_options.method || 'GET', si_path, si_json);

    if (si_json.code === 401) {
      localStorage.removeItem('si_token');
      localStorage.removeItem('si_user');
      location.href = './login.html';
      throw new Error('未登录');
    }
    return si_json;
  }

  function si_tip(si_text, si_ok) {
    const si_box = document.getElementById('si_auth_msg');
    if (!si_box) return;
    si_box.className = 'si_auth_msg ' + (si_ok ? 'si_ok' : 'si_err');
    si_box.textContent = si_text;
  }

  /* ---------- 图形验证码 ---------- */
  function si_drawCaptcha() {
    const si_canvas = document.getElementById('si_captcha_canvas');
    if (!si_canvas) return;
    const si_ctx = si_canvas.getContext('2d');
    const si_chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let si_code = '';
    for (let si_i = 0; si_i < 4; si_i += 1) {
      si_code += si_chars[Math.floor(Math.random() * si_chars.length)];
    }
    sessionStorage.setItem('si_captcha_code', si_code.toLowerCase());

    si_canvas.width = 216;
    si_canvas.height = 84;
    si_ctx.fillStyle = '#eef9f2';
    si_ctx.fillRect(0, 0, si_canvas.width, si_canvas.height);

    for (let si_i = 0; si_i < 6; si_i += 1) {
      si_ctx.beginPath();
      si_ctx.strokeStyle = `rgba(0,178,90,${Math.random() * 0.35 + 0.15})`;
      si_ctx.moveTo(Math.random() * si_canvas.width, Math.random() * si_canvas.height);
      si_ctx.lineTo(Math.random() * si_canvas.width, Math.random() * si_canvas.height);
      si_ctx.stroke();
    }

    si_code.split('').forEach((si_ch, si_idx) => {
      si_ctx.save();
      si_ctx.translate(26 + si_idx * 44, 52);
      si_ctx.rotate((Math.random() - 0.5) * 0.5);
      si_ctx.font = 'bold 38px "Microsoft YaHei", sans-serif';
      si_ctx.fillStyle = ['#0a8f4c', '#12855a', '#00764a'][si_idx % 3];
      si_ctx.fillText(si_ch, 0, 0);
      si_ctx.restore();
    });
  }

  function si_checkCaptcha() {
    const si_input = document.getElementById('si_captcha_input');
    if (!si_input) return true;
    if (si_input.value.trim().toLowerCase() !== sessionStorage.getItem('si_captcha_code')) {
      si_tip('图形验证码不正确，请重新输入', false);
      si_drawCaptcha();
      si_input.value = '';
      return false;
    }
    return true;
  }

  document.addEventListener('click', (si_e) => {
    if (si_e.target && si_e.target.id === 'si_captcha_canvas') si_drawCaptcha();
  });

  /* ================= 登录页 ================= */
  function si_initLogin() {
    si_drawCaptcha();
    const si_form = document.getElementById('si_login_form');

    si_form.addEventListener('submit', async (si_e) => {
      si_e.preventDefault();
      const si_username = document.getElementById('si_username').value.trim();
      const si_password = document.getElementById('si_password').value;

      if (!/^[a-zA-Z0-9_]{4,16}$/.test(si_username)) return si_tip('用户名需为 4-16 位字母、数字或下划线', false);
      if (si_password.length < 6) return si_tip('密码至少 6 位', false);
      if (!si_checkCaptcha()) return;

      const si_btn = document.getElementById('si_login_btn');
      si_btn.disabled = true;
      try {
        const si_json = await si_request('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ si_username, si_password }),
        });
        if (si_json.code !== 0) return si_tip(si_json.msg, false);

        si_saveAuth(si_json.data);
        si_tip('登录成功，正在跳转…', true);
        const si_redirect = new URLSearchParams(location.search).get('redirect');
        setTimeout(() => {
          if (si_redirect) location.href = si_redirect;
          else location.href = si_json.data.si_user.si_role === 'admin' ? './admin.html' : './profile.html';
        }, 500);
      } catch (si_err) {
        si_tip('登录失败：' + si_err.message, false);
      } finally {
        si_btn.disabled = false;
      }
    });
  }

  /* ================= 注册页 ================= */
  function si_initRegister() {
    si_drawCaptcha();
    const si_form = document.getElementById('si_register_form');

    si_form.addEventListener('submit', async (si_e) => {
      si_e.preventDefault();
      const si_username = document.getElementById('si_username').value.trim();
      const si_nickname = document.getElementById('si_nickname').value.trim();
      const si_phone = document.getElementById('si_phone').value.trim();
      const si_email = document.getElementById('si_email').value.trim();
      const si_password = document.getElementById('si_password').value;
      const si_confirm = document.getElementById('si_confirm').value;

      if (!/^[a-zA-Z0-9_]{4,16}$/.test(si_username)) return si_tip('用户名需为 4-16 位字母、数字或下划线', false);
      if (!si_nickname) return si_tip('请填写昵称', false);
      if (si_phone && !/^1\d{10}$/.test(si_phone)) return si_tip('手机号格式不正确', false);
      if (si_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(si_email)) return si_tip('邮箱格式不正确', false);
      if (si_password.length < 6 || si_password.length > 20) return si_tip('密码长度需为 6-20 位', false);
      if (si_password !== si_confirm) return si_tip('两次输入的密码不一致', false);
      if (!si_checkCaptcha()) return;

      const si_btn = document.getElementById('si_register_btn');
      si_btn.disabled = true;
      try {
        const si_json = await si_request('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ si_username, si_password, si_nickname, si_phone, si_email }),
        });
        if (si_json.code !== 0) return si_tip(si_json.msg, false);

        si_saveAuth(si_json.data);
        si_tip('注册成功，正在进入个人中心…', true);
        setTimeout(() => { location.href = './profile.html'; }, 600);
      } catch (si_err) {
        si_tip('注册失败：' + si_err.message, false);
      } finally {
        si_btn.disabled = false;
      }
    });
  }

  /* ================= 个人中心 ================= */
  async function si_initProfile() {
    if (!si_getToken()) {
      location.href = './login.html?redirect=profile.html';
      return;
    }

    const si_user = si_getUser();
    const si_render = (si_u) => {
      document.getElementById('si_avatar').textContent = (si_u.si_nickname || si_u.si_username || '?').slice(0, 1).toUpperCase();
      document.getElementById('si_profile_name').textContent = si_u.si_nickname || si_u.si_username;
      document.getElementById('si_profile_username').textContent = '@' + si_u.si_username;
      document.getElementById('si_role_tag').textContent = si_u.si_role === 'admin' ? '管理员' : '普通用户';
      if (si_u.si_role === 'admin') document.getElementById('si_admin_entry').hidden = false;
      document.getElementById('si_edit_nickname').value = si_u.si_nickname || '';
      document.getElementById('si_edit_phone').value = si_u.si_phone || '';
      document.getElementById('si_edit_email').value = si_u.si_email || '';
    };

    let si_me = null;
    try {
      const si_json = await si_request('/auth/me');
      if (si_json.code === 0) {
        si_me = si_json.data;
        localStorage.setItem('si_user', JSON.stringify(si_me));
        si_render(si_me);
      }
    } catch (si_e) {
      return;
    }
    if (!si_me) si_render(si_user || {});

    // 我的订单
    const si_orderBox = document.getElementById('si_my_orders');
    try {
      const si_json = await si_request('/orders/my');
      if (si_json.code === 0 && si_json.data.list.length) {
        si_orderBox.innerHTML = `
          <table class="si_order_table">
            <thead><tr><th>车源</th><th>成交价</th><th>状态</th><th>下单时间</th></tr></thead>
            <tbody>
              ${si_json.data.list.map((si_o) => `
                <tr>
                  <td>${si_o.si_car ? si_o.si_car.si_title : '车源已删除'}</td>
                  <td>${Number(si_o.si_price).toFixed(2)} 万</td>
                  <td><span class="si_status_tag ${si_o.si_status === '待支付' ? 'si_wait' : si_o.si_status === '已取消' ? 'si_cancel' : ''}">${si_o.si_status}</span></td>
                  <td>${String(si_o.si_created_at).slice(0, 10)}</td>
                </tr>`).join('')}
            </tbody>
          </table>`;
      } else {
        si_orderBox.innerHTML = '<p class="si_empty_tip">暂无订单，去车源列表看看吧</p>';
      }
    } catch (si_e) {
      si_orderBox.innerHTML = '<p class="si_empty_tip">订单加载失败</p>';
    }

    // 修改资料
    document.getElementById('si_profile_form').addEventListener('submit', async (si_e) => {
      si_e.preventDefault();
      const si_json = await si_request('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          si_nickname: document.getElementById('si_edit_nickname').value.trim(),
          si_phone: document.getElementById('si_edit_phone').value.trim(),
          si_email: document.getElementById('si_edit_email').value.trim(),
        }),
      });
      if (si_json.code === 0) {
        localStorage.setItem('si_user', JSON.stringify(si_json.data));
        si_render(si_json.data);
        si_tip('资料已更新', true);
      } else {
        si_tip(si_json.msg, false);
      }
    });

    // 修改密码
    document.getElementById('si_password_form').addEventListener('submit', async (si_e) => {
      si_e.preventDefault();
      const si_json = await si_request('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          si_old_password: document.getElementById('si_old_password').value,
          si_new_password: document.getElementById('si_new_password').value,
        }),
      });
      if (si_json.code === 0) {
        si_tip('密码修改成功，请重新登录', true);
        setTimeout(() => {
          localStorage.removeItem('si_token');
          localStorage.removeItem('si_user');
          location.href = './login.html';
        }, 900);
      } else {
        si_tip(si_json.msg, false);
      }
    });

    document.getElementById('si_logout').addEventListener('click', () => {
      localStorage.removeItem('si_token');
      localStorage.removeItem('si_user');
      location.href = './login.html';
    });
  }

  if (si_page === 'login') si_initLogin();
  if (si_page === 'register') si_initRegister();
  if (si_page === 'profile') si_initProfile();
})();
