/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 首页交互：Canvas 轻动画、搜索、买车条件跳转、卖车表单提示

(function si_initHome() {
  /* ---------- Canvas 轻动画（云絮光点） ---------- */
  const si_canvas = document.getElementById('si_canvas');
  if (si_canvas) {
    const si_ctx = si_canvas.getContext('2d');
    let si_w = 0, si_h = 0, si_dots = [];

    function si_resize() {
      const si_dpr = window.devicePixelRatio || 1;
      si_w = si_canvas.offsetWidth;
      si_h = si_canvas.offsetHeight;
      si_canvas.width = si_w * si_dpr;
      si_canvas.height = si_h * si_dpr;
      si_ctx.setTransform(si_dpr, 0, 0, si_dpr, 0, 0);
      si_dots = Array.from({ length: 46 }, () => ({
        si_x: Math.random() * si_w,
        si_y: Math.random() * si_h,
        si_r: Math.random() * 3 + 1.2,
        si_vx: (Math.random() - 0.5) * 0.28,
        si_vy: -(Math.random() * 0.22 + 0.05),
        si_a: Math.random() * 0.28 + 0.08,
      }));
    }

    function si_draw() {
      si_ctx.clearRect(0, 0, si_w, si_h);
      si_dots.forEach((si_d) => {
        si_d.si_x += si_d.si_vx;
        si_d.si_y += si_d.si_vy;
        if (si_d.si_y < -10) { si_d.si_y = si_h + 10; si_d.si_x = Math.random() * si_w; }
        if (si_d.si_x < -10 || si_d.si_x > si_w + 10) si_d.si_vx *= -1;

        si_ctx.beginPath();
        si_ctx.arc(si_d.si_x, si_d.si_y, si_d.si_r, 0, Math.PI * 2);
        si_ctx.fillStyle = `rgba(0, 178, 90, ${si_d.si_a})`;
        si_ctx.fill();
      });
      requestAnimationFrame(si_draw);
    }

    window.addEventListener('resize', si_resize);
    si_resize();
    si_draw();
  }

  /* ---------- 提示条 ---------- */
  const si_toast = document.getElementById('si_toast');
  let si_toastTimer = null;
  function si_showToast(si_text) {
    si_toast.hidden = false;
    si_toast.textContent = si_text;
    clearTimeout(si_toastTimer);
    si_toastTimer = setTimeout(() => { si_toast.hidden = true; }, 2600);
  }

  /* ---------- 搜索 ---------- */
  const si_searchInput = document.getElementById('si_search_input');
  function si_goSearch() {
    const si_kw = si_searchInput.value.trim();
    location.href = si_kw ? './cars.html?si_keyword=' + encodeURIComponent(si_kw) : './cars.html';
  }
  document.getElementById('si_search_btn').addEventListener('click', si_goSearch);
  si_searchInput.addEventListener('keydown', (si_e) => {
    if (si_e.key === 'Enter') si_goSearch();
  });

  /* ---------- 热门品牌 ---------- */
  document.querySelectorAll('#si_brands .si_brand').forEach((si_btn) => {
    si_btn.addEventListener('click', () => {
      location.href = './cars.html?si_brand=' + encodeURIComponent(si_btn.dataset.brand);
    });
  });

  /* ---------- 价格区间 ---------- */
  document.querySelectorAll('#si_price_chips .si_chip').forEach((si_chip) => {
    si_chip.addEventListener('click', () => {
      const si_params = new URLSearchParams();
      if (si_chip.dataset.min) si_params.set('si_price_min', si_chip.dataset.min);
      if (si_chip.dataset.max) si_params.set('si_price_max', si_chip.dataset.max);
      location.href = './cars.html' + (si_params.toString() ? '?' + si_params.toString() : '');
    });
  });

  /* ---------- 能源类型 ---------- */
  document.querySelectorAll('#si_fuel_chips .si_chip').forEach((si_chip) => {
    si_chip.addEventListener('click', () => {
      const si_fuel = si_chip.dataset.fuel;
      location.href = si_fuel
        ? './cars.html?si_fuel=' + encodeURIComponent(si_fuel)
        : './cars.html';
    });
  });

  /* ---------- 查看车源 ---------- */
  document.getElementById('si_buy_submit').addEventListener('click', () => {
    location.href = './cars.html';
  });

  /* ---------- 热门轮播（自动播放 + 圆点切换） ---------- */
  const si_carousel = document.getElementById('si_carousel');
  if (si_carousel) {
    const si_slides = Array.from(si_carousel.querySelectorAll('.si_slide'));
    const si_dotsBox = document.getElementById('si_slide_dots');
    let si_index = 0;

    const si_dots = si_slides.map((si_slide, si_i) => {
      const si_dot = document.createElement('button');
      si_dot.type = 'button';
      si_dot.setAttribute('aria-label', '切换到第 ' + (si_i + 1) + ' 张');
      si_dot.addEventListener('click', () => si_go(si_i));
      si_dotsBox.appendChild(si_dot);
      return si_dot;
    });

    function si_go(si_next) {
      si_index = (si_next + si_slides.length) % si_slides.length;
      si_slides.forEach((si_slide, si_i) => si_slide.classList.toggle('si_slide_on', si_i === si_index));
      si_dots.forEach((si_dot, si_i) => si_dot.classList.toggle('si_on', si_i === si_index));
    }

    si_go(0);
    setInterval(() => si_go(si_index + 1), 4000);
  }

  /* ---------- 卖车表单 ---------- */
  const si_phone = document.getElementById('si_sell_phone');
  const si_code = document.getElementById('si_sell_code');
  const si_codeBtn = document.getElementById('si_code_btn');

  si_codeBtn.addEventListener('click', () => {
    if (!/^1\d{10}$/.test(si_phone.value.trim())) {
      si_showToast('请输入正确的 11 位手机号');
      si_phone.focus();
      return;
    }
    let si_left = 60;
    si_codeBtn.disabled = true;
    si_codeBtn.textContent = si_left + 's 后重发';
    const si_timer = setInterval(() => {
      si_left -= 1;
      if (si_left <= 0) {
        clearInterval(si_timer);
        si_codeBtn.disabled = false;
        si_codeBtn.textContent = '获取验证码';
      } else {
        si_codeBtn.textContent = si_left + 's 后重发';
      }
    }, 1000);
    si_showToast('验证码已发送（课程演示，未真实下发）');
    console.log('[卖车] 验证码流程已触发，手机号：', si_phone.value.trim());
  });

  function si_checkSell() {
    if (!/^1\d{10}$/.test(si_phone.value.trim())) {
      si_showToast('请先填写正确的手机号');
      si_phone.focus();
      return false;
    }
    if (!si_code.value.trim()) {
      si_showToast('请填写验证码');
      si_code.focus();
      return false;
    }
    if (!document.getElementById('si_agree').checked) {
      si_showToast('请先阅读并同意服务协议');
      return false;
    }
    return true;
  }

  document.getElementById('si_eval_btn').addEventListener('click', () => {
    if (si_checkSell()) si_showToast('估价请求已提交（课程演示，未接入评估服务）');
  });

  document.getElementById('si_sell_btn').addEventListener('click', () => {
    if (si_checkSell()) si_showToast('卖车信息已提交（课程演示，未接入后台）');
  });
})();
