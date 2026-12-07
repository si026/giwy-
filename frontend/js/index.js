/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 首页 Canvas 粒子网络背景动画

(function si_initCanvas() {
  const si_canvas = document.getElementById('si_canvas');
  if (!si_canvas) return;
  const si_ctx = si_canvas.getContext('2d');

  let si_width = 0;
  let si_height = 0;
  let si_particles = [];
  const si_mouse = { si_x: -9999, si_y: -9999 };

  // 粒子数量随屏幕宽度自适应
  function si_particleCount() {
    return Math.min(110, Math.floor(window.innerWidth / 13));
  }

  function si_resize() {
    const si_dpr = window.devicePixelRatio || 1;
    si_width = window.innerWidth;
    si_height = window.innerHeight;
    si_canvas.width = si_width * si_dpr;
    si_canvas.height = si_height * si_dpr;
    si_canvas.style.width = si_width + 'px';
    si_canvas.style.height = si_height + 'px';
    si_ctx.setTransform(si_dpr, 0, 0, si_dpr, 0, 0);
    si_createParticles();
  }

  function si_createParticles() {
    const si_total = si_particleCount();
    si_particles = Array.from({ length: si_total }, () => ({
      si_x: Math.random() * si_width,
      si_y: Math.random() * si_height,
      si_vx: (Math.random() - 0.5) * 0.45,
      si_vy: (Math.random() - 0.5) * 0.45,
      si_r: Math.random() * 1.8 + 0.8,
    }));
  }

  function si_draw() {
    si_ctx.clearRect(0, 0, si_width, si_height);

    // 背景渐变
    const si_grad = si_ctx.createLinearGradient(0, 0, si_width, si_height);
    si_grad.addColorStop(0, '#0b1220');
    si_grad.addColorStop(0.5, '#0d1830');
    si_grad.addColorStop(1, '#0a1020');
    si_ctx.fillStyle = si_grad;
    si_ctx.fillRect(0, 0, si_width, si_height);

    // 粒子与连线
    for (let si_i = 0; si_i < si_particles.length; si_i++) {
      const si_p = si_particles[si_i];
      si_p.si_x += si_p.si_vx;
      si_p.si_y += si_p.si_vy;

      // 边界回弹
      if (si_p.si_x < 0 || si_p.si_x > si_width) si_p.si_vx *= -1;
      if (si_p.si_y < 0 || si_p.si_y > si_height) si_p.si_vy *= -1;

      si_ctx.beginPath();
      si_ctx.arc(si_p.si_x, si_p.si_y, si_p.si_r, 0, Math.PI * 2);
      si_ctx.fillStyle = 'rgba(130, 175, 255, 0.85)';
      si_ctx.fill();

      // 粒子之间连线
      for (let si_j = si_i + 1; si_j < si_particles.length; si_j++) {
        const si_q = si_particles[si_j];
        const si_dx = si_p.si_x - si_q.si_x;
        const si_dy = si_p.si_y - si_q.si_y;
        const si_dist = Math.hypot(si_dx, si_dy);
        if (si_dist < 130) {
          si_ctx.beginPath();
          si_ctx.moveTo(si_p.si_x, si_p.si_y);
          si_ctx.lineTo(si_q.si_x, si_q.si_y);
          si_ctx.strokeStyle = `rgba(90, 140, 230, ${0.22 * (1 - si_dist / 130)})`;
          si_ctx.lineWidth = 1;
          si_ctx.stroke();
        }
      }

      // 鼠标连线
      const si_mdx = si_p.si_x - si_mouse.si_x;
      const si_mdy = si_p.si_y - si_mouse.si_y;
      const si_mdist = Math.hypot(si_mdx, si_mdy);
      if (si_mdist < 170) {
        si_ctx.beginPath();
        si_ctx.moveTo(si_p.si_x, si_p.si_y);
        si_ctx.lineTo(si_mouse.si_x, si_mouse.si_y);
        si_ctx.strokeStyle = `rgba(120, 180, 255, ${0.35 * (1 - si_mdist / 170)})`;
        si_ctx.lineWidth = 1;
        si_ctx.stroke();
      }
    }

    requestAnimationFrame(si_draw);
  }

  window.addEventListener('resize', si_resize);
  window.addEventListener('mousemove', (si_e) => {
    si_mouse.si_x = si_e.clientX;
    si_mouse.si_y = si_e.clientY;
  });
  window.addEventListener('mouseleave', () => {
    si_mouse.si_x = -9999;
    si_mouse.si_y = -9999;
  });

  si_resize();
  si_draw();
})();
