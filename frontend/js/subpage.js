/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 子页面公共效果：滚动显现动画 + 返回顶部按钮

(function si_initSubpage() {
  // 返回顶部
  const si_backtop = document.createElement('button');
  si_backtop.className = 'si_backtop';
  si_backtop.type = 'button';
  si_backtop.title = '返回顶部';
  si_backtop.textContent = '↑';
  document.body.appendChild(si_backtop);

  si_backtop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 滚动监听：控制返回顶部显隐
  window.addEventListener('scroll', () => {
    si_backtop.classList.toggle('si_show', window.scrollY > 320);
  });

  // 卡片进入视口时渐显
  const si_targets = document.querySelectorAll('.si_cars_filter, .si_car_card, .si_block, .si_faq, .si_step');
  if ('IntersectionObserver' in window && si_targets.length) {
    const si_observer = new IntersectionObserver((si_entries) => {
      si_entries.forEach((si_entry) => {
        if (si_entry.isIntersecting) {
          si_entry.target.classList.add('si_in');
          si_observer.unobserve(si_entry.target);
        }
      });
    }, { threshold: 0.12 });

    si_targets.forEach((si_el) => {
      si_el.classList.add('si_reveal');
      si_observer.observe(si_el);
    });
  }
})();
