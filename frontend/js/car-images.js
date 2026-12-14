/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash */
// 车源实拍图映射：按车源标题中的车型关键词匹配本地图片（frontend/images/cars）

(function si_initCarImages() {
  const SI_CAR_IMAGES = [
    { si_key: '朗逸', si_src: 'images/cars/si_car_dazhong_langyi.png' },
    { si_key: '帕萨特', si_src: 'images/cars/si_car_dazhong_pasate.png' },
    { si_key: '途观', si_src: 'images/cars/si_car_dazhong_tuguan.png' },
    { si_key: '高尔夫', si_src: 'images/cars/si_car_dazhong_gaoerfu.png' },
    { si_key: '凯美瑞', si_src: 'images/cars/si_car_fengtian_kaimiirui.png' },
  ];

  // 供列表页、详情页调用；没有实拍图时返回空串，由页面回退到品牌图标封面
  window.si_carImage = function (si_car) {
    if (!si_car) return '';
    const si_title = si_car.si_title || '';
    const si_hit = SI_CAR_IMAGES.find((si_item) => si_title.indexOf(si_item.si_key) > -1);
    return si_hit ? si_hit.si_src : '';
  };
})();
