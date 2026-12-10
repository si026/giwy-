/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash */
// 品牌图标映射：中文品牌名 → iconfont 车标类名（字体文件在 frontend/fonts）

(function si_initBrandIcons() {
  const SI_BRAND_CLASSES = {
    大众: 'si_icon_dazhong',
    丰田: 'si_icon_fengtian',
    本田: 'si_icon_bentian',
    比亚迪: 'si_icon_byd',
    特斯拉: 'si_icon_tesila',
    宝马: 'si_icon_baoma',
    奥迪: 'si_icon_aodi',
    五菱: 'si_icon_wuling',
  };

  // 供其它脚本取类名；没有对应车标时返回空串
  window.si_brandIconClass = function (si_brand) {
    return SI_BRAND_CLASSES[si_brand] || '';
  };

  // 首页热门品牌按钮：把字母占位替换成 iconfont 车标
  function si_paintBrandButtons() {
    document.querySelectorAll('.si_brand[data-brand]').forEach((si_btn) => {
      const si_cls = SI_BRAND_CLASSES[si_btn.dataset.brand];
      const si_icon = si_btn.querySelector('.si_brand_icon');
      if (!si_cls || !si_icon) return;
      si_icon.classList.add('si_has_logo');
      si_icon.innerHTML = `<i class="si_ifont ${si_cls}"></i>`;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', si_paintBrandButtons);
  } else {
    si_paintBrandButtons();
  }
})();
