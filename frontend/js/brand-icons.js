/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash */
// 品牌图标映射：把中文品牌名对应到本地 images/brands 下的 SVG 图标

(function si_initBrandIcons() {
  const SI_BRAND_FILES = {
    大众: 'volkswagen',
    丰田: 'toyota',
    本田: 'honda',
    比亚迪: 'byd',
    特斯拉: 'tesla',
    宝马: 'bmw',
    奥迪: 'audi',
    五菱: 'wuling',
    日产: 'nissan',
    吉利: 'geely',
    奔驰: 'mercedes',
    别克: 'buick',
  };

  // 返回图标文件名（无图标返回空串），供其他脚本拼 HTML
  window.si_brandLogoFile = function (si_brand) {
    return SI_BRAND_FILES[si_brand] || '';
  };

  // 首页热门品牌按钮：把原来的字母占位替换成品牌图标
  function si_paintBrandButtons() {
    document.querySelectorAll('.si_brand[data-brand]').forEach((si_btn) => {
      const si_file = SI_BRAND_FILES[si_btn.dataset.brand];
      const si_icon = si_btn.querySelector('.si_brand_icon');
      if (!si_file || !si_icon) return;
      si_icon.classList.add('si_has_logo');
      si_icon.innerHTML = `<img src="./images/brands/${si_file}.svg" alt="${si_btn.dataset.brand}" loading="lazy" />`;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', si_paintBrandButtons);
  } else {
    si_paintBrandButtons();
  }
})();
