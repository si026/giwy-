# 数据库记录（只追加，禁止覆盖）

> 仅凭本文件即可在新机器上完整重建数据库。
> 数据库凭据保存在 `backend/.env`（DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），不在此文件中出现。

---

## 2026-12-07 初始化数据库与二手车车源表（项目：瓜子二手车）

说明：项目主题确定为「瓜子二手车（模仿）」，数据模型采用二手车车源表 `si_car`，共 12 条真实业务含义的数据。

```sql
-- 1. 创建数据库
CREATE DATABASE IF NOT EXISTS si_web_24001011026
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE si_web_24001011026;

-- 2. 创建二手车车源表
CREATE TABLE IF NOT EXISTS si_car (
  si_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '车源主键',
  si_title VARCHAR(120) NOT NULL COMMENT '车源标题',
  si_brand VARCHAR(30) NOT NULL COMMENT '品牌',
  si_model VARCHAR(60) NOT NULL COMMENT '车型',
  si_year SMALLINT UNSIGNED NOT NULL COMMENT '上牌年份',
  si_price DECIMAL(8,2) NOT NULL COMMENT '售价（万元）',
  si_mileage DECIMAL(6,2) NOT NULL COMMENT '表显里程（万公里）',
  si_city VARCHAR(30) NOT NULL COMMENT '所在城市',
  si_transmission VARCHAR(20) NOT NULL DEFAULT '自动' COMMENT '变速箱',
  si_fuel VARCHAR(20) NOT NULL DEFAULT '汽油' COMMENT '能源类型',
  si_desc TEXT NOT NULL COMMENT '车况描述',
  si_views INT UNSIGNED NOT NULL DEFAULT 0 COMMENT '浏览热度',
  si_published_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上架时间',
  si_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (si_id),
  KEY si_idx_brand (si_brand),
  KEY si_idx_price (si_price),
  KEY si_idx_published (si_published_at)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '二手车车源表';

-- 3. 插入 12 条测试数据
INSERT INTO si_car (si_title, si_brand, si_model, si_year, si_price, si_mileage, si_city, si_transmission, si_fuel, si_desc, si_views, si_published_at) VALUES
('大众 朗逸 2021款 280TSI DSG舒适版', '大众', '朗逸 280TSI DSG舒适版', 2021, 8.68, 3.20, '上海', '自动', '汽油', '一手车，全程 4S 店保养，无重大事故，右前门有轻微补漆，内饰干净整洁，支持第三方检测。', 1860, '2026-12-06 10:20:00'),
('丰田 卡罗拉 2020款 1.2T S-CVT精英版', '丰田', '卡罗拉 1.2T S-CVT精英版', 2020, 7.95, 4.10, '北京', '自动', '汽油', '家用代步车，保养记录完整，轮胎为今年新换，无泡水无火烧，可当天过户。', 1540, '2026-12-05 15:40:00'),
('本田 雅阁 2019款 260TURBO 豪华版', '本田', '雅阁 260TURBO 豪华版', 2019, 12.30, 5.60, '广州', '自动', '汽油', '个人一手车，原厂漆面占比高，四轮定位正常，发动机与变速箱工况良好。', 2130, '2026-12-04 09:10:00'),
('比亚迪 秦PLUS 2022款 DM-i 55KM 尊贵型', '比亚迪', '秦PLUS DM-i 55KM 尊贵型', 2022, 9.28, 2.40, '深圳', '自动', '插电混动', '准新车，电池健康度 96%，原厂质保内，随车附赠家用充电枪。', 2480, '2026-12-03 11:30:00'),
('特斯拉 Model 3 2021款 标准续航后驱升级版', '特斯拉', 'Model 3 标准续航后驱升级版', 2021, 15.80, 4.80, '杭州', '自动', '纯电动', '官方检测电池健康度 93%，选装白色车漆，无结构性损伤，支持超充。', 3260, '2026-12-02 16:00:00'),
('宝马 3系 2020款 325Li M运动套装', '宝马', '325Li M运动套装', 2020, 19.60, 4.20, '成都', '自动', '汽油', '豪华品牌一手车，M 运动套装，保养均在授权店完成，内饰无明显磨损。', 2890, '2026-12-01 14:25:00'),
('奥迪 A4L 2019款 40 TFSI 进取型', '奥迪', 'A4L 40 TFSI 进取型', 2019, 17.20, 6.10, '南京', '自动', '汽油', '车况稳定，无事故记录，四条轮胎剩余花纹充足，随车两把钥匙齐全。', 1970, '2026-11-30 10:50:00'),
('五菱 宏光MINIEV 2022款 马卡龙时尚款', '五菱', '宏光MINIEV 马卡龙时尚款', 2022, 3.15, 1.20, '郑州', '自动', '纯电动', '城市通勤小车，里程少，电池无衰减异常，适合新手练手与短途代步。', 1420, '2026-11-29 09:05:00'),
('日产 轩逸 2021款 1.6L XL CVT悦享版', '日产', '轩逸 1.6L XL CVT悦享版', 2021, 8.10, 2.90, '武汉', '自动', '汽油', '个人一手车，空间宽敞油耗低，保养记录可查，支持异地过户。', 1680, '2026-11-28 13:35:00'),
('吉利 星越L 2021款 2.0TD 高功自动四驱尊贵型', '吉利', '星越L 2.0TD 四驱尊贵型', 2021, 12.90, 3.50, '西安', '自动', '汽油', '四驱高配，全景天窗与座椅加热齐全，无事故无泡水，手续齐全。', 1760, '2026-11-27 11:15:00'),
('奔驰 C级 2020款 C260L 运动版', '奔驰', 'C260L 运动版', 2020, 21.50, 5.00, '苏州', '自动', '汽油', '豪华品牌准新二手车，48V 轻混系统工作正常，内饰保养良好。', 3050, '2026-11-26 15:20:00'),
('别克 GL8 2019款 28T 豪华型', '别克', 'GL8 28T 豪华型', 2019, 16.80, 7.30, '青岛', '自动', '汽油', '商务七座 MPV，第二排航空座椅，适合家庭出行与商务接待，定期保养。', 2210, '2026-11-25 10:00:00');
```

- 修改时间：2026-12-07
