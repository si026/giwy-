/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash */
// 车源实拍图映射：按车源标题中的车型关键词匹配本地图片（frontend/images/cars）

(function si_initCarImages() {
  const SI_CAR_IMAGES = [
    { si_key: '凯美瑞', si_src: 'images/cars/si_car_fengtian_kaimiirui.jpg' },
    { si_key: '卡罗拉', si_src: 'images/cars/si_car_fengtian_kaluola.jpg' },
    { si_key: 'RAV4', si_src: 'images/cars/si_car_fengtian_rav4.jpg' },
    { si_key: '汉兰达', si_src: 'images/cars/si_car_fengtian_hanlanda.jpg' },
    { si_key: '朗逸', si_src: 'images/cars/si_car_dazhong_langyi.jpg' },
    { si_key: '帕萨特', si_src: 'images/cars/si_car_dazhong_pasate.jpg' },
    { si_key: '途观', si_src: 'images/cars/si_car_dazhong_tuguan.jpg' },
    { si_key: '高尔夫', si_src: 'images/cars/si_car_dazhong_gaoerfu.jpg' },
    { si_key: '迈腾', si_src: 'images/cars/si_car_dazhong_maiteng.jpg' },
    { si_key: '雅阁', si_src: 'images/cars/si_car_bentian_accord.jpg' },
    { si_key: '思域', si_src: 'images/cars/si_car_bentian_civic.jpg' },
    { si_key: 'CR-V', si_src: 'images/cars/si_car_bentian_crv.jpg' },
    { si_key: 'XR-V', si_src: 'images/cars/si_car_bentian_xrv.jpg' },
    { si_key: '秦PLUS', si_src: 'images/cars/si_car_byd_qinplus.jpg' },
    { si_key: '汉EV', si_src: 'images/cars/si_car_byd_han.jpg' },
    { si_key: '宋PLUS', si_src: 'images/cars/si_car_byd_songplus.jpg' },
    { si_key: '唐DM', si_src: 'images/cars/si_car_byd_tang.jpg' },
    { si_key: 'Model 3', si_src: 'images/cars/si_car_tesla_model3.jpg' },
    { si_key: 'Model Y', si_src: 'images/cars/si_car_tesla_modely.jpg' },
    { si_key: '3系', si_src: 'images/cars/si_car_baoma_3xi.jpg' },
    { si_key: '5系', si_src: 'images/cars/si_car_baoma_5xi.jpg' },
    { si_key: 'X3', si_src: 'images/cars/si_car_baoma_x3.jpg' },
    { si_key: 'A4L', si_src: 'images/cars/si_car_aodi_a4l.jpg' },
    { si_key: 'A6L', si_src: 'images/cars/si_car_aodi_a6l.jpg' },
    { si_key: 'Q5L', si_src: 'images/cars/si_car_aodi_q5l.jpg' },
    { si_key: 'MINIEV', si_src: 'images/cars/si_car_wuling_miniev.jpg' },
    { si_key: '星光', si_src: 'images/cars/si_car_wuling_xingguang.jpg' },
    { si_key: '昂科威', si_src: 'images/cars/si_car_bieke_ankewei.jpg' },
    { si_key: 'GL8', si_src: 'images/cars/si_car_bieke_gl8.jpg' },
    { si_key: '星越', si_src: 'images/cars/si_car_jili_xingyue.jpg' },
    { si_key: '帝豪', si_src: 'images/cars/si_car_jili_dihao.jpg' },
    { si_key: 'C级', si_src: 'images/cars/si_car_benchi_c.jpg' },
    { si_key: 'GLC', si_src: 'images/cars/si_car_benchi_glc.jpg' },
    { si_key: '轩逸', si_src: 'images/cars/si_car_richan_xuanyi.jpg' },
    { si_key: '天籁', si_src: 'images/cars/si_car_richan_tianlai.jpg' },
  ];

  // 供列表页、详情页调用；没有实拍图时返回空串，由页面回退到品牌图标封面
  window.si_carImage = function (si_car) {
    if (!si_car) return '';
    const si_title = si_car.si_title || '';
    const si_hit = SI_CAR_IMAGES.find((si_item) => si_title.indexOf(si_item.si_key) > -1);
    return si_hit ? si_hit.si_src : '';
  };
})();
