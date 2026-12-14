/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash */
/* 脚本：PWA 注册与安装引导（Service Worker + beforeinstallprompt） */

(function si_initPwa() {
  // ---------- 注册 Service Worker ----------
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js')
        .then((si_reg) => console.log('[PWA] Service Worker 已注册，作用域：', si_reg.scope))
        .catch((si_err) => console.error('[PWA] Service Worker 注册失败：', si_err.message));
    });
  }

  // ---------- 安装提示 ----------
  let si_deferredPrompt = null;
  const si_installBtns = () => Array.from(document.querySelectorAll('[data-si-install]'));

  function si_refreshBtnState(si_state) {
    si_installBtns().forEach((si_btn) => {
      si_btn.dataset.siState = si_state;
      if (si_state === 'installed') {
        si_btn.textContent = '已安装到桌面';
        si_btn.disabled = true;
      } else if (si_state === 'unavailable') {
        si_btn.textContent = '按下方步骤手动添加';
        si_btn.disabled = false;
      }
    });
  }

  // 已处于安装运行模式
  const si_standalone =
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (si_standalone) si_refreshBtnState('installed');

  window.addEventListener('beforeinstallprompt', (si_event) => {
    si_event.preventDefault();
    si_deferredPrompt = si_event;
    console.log('[PWA] 浏览器支持一键安装，安装按钮已就绪');
    si_installBtns().forEach((si_btn) => {
      si_btn.hidden = false;
    });
  });

  window.addEventListener('appinstalled', () => {
    si_deferredPrompt = null;
    si_refreshBtnState('installed');
    console.log('[PWA] 应用已安装到桌面');
  });

  // 绑定安装按钮
  document.addEventListener('click', async (si_event) => {
    const si_btn = si_event.target.closest('[data-si-install]');
    if (!si_btn) return;

    if (!si_deferredPrompt) {
      si_refreshBtnState('unavailable');
      return;
    }

    si_deferredPrompt.prompt();
    const si_choice = await si_deferredPrompt.userChoice;
    console.log('[PWA] 用户安装选择：', si_choice && si_choice.outcome);
    si_deferredPrompt = null;
    if (si_choice && si_choice.outcome === 'accepted') si_refreshBtnState('installed');
  });

  // 供页面查询安装能力
  window.si_pwaReady = () => !!si_deferredPrompt;
})();
