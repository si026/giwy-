# 接口记录（只追加，禁止覆盖）

统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 表示成功，非 0 表示失败。
项目主题：瓜子二手车（模仿），数据表 `si_car`。

---

## 2026-12-07 初始化接口

### 1. 健康检查

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无

响应示例：

```json
{ "code": 0, "msg": "服务正常", "data": { "si_port": "1026", "si_time": "2026-12-07T08:00:00.000Z" } }
```

- 修改时间：2026-12-07

---

### 2. 车源列表

- 接口路径：`/api/cars`
- HTTP 方法：`GET`
- 请求参数（Query，均可选）：

| 参数 | 类型 | 说明 | 示例 |
|---|---|---|---|
| si_brand | string | 品牌筛选 | `/api/cars?si_brand=本田` |
| si_keyword | string | 车型/城市关键词 | `/api/cars?si_keyword=雅阁` |
| si_sort | string | 排序：si_new / si_price_asc / si_price_desc / si_mileage_asc | `/api/cars?si_sort=si_price_asc` |

响应示例：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "total": 2,
    "list": [
      {
        "si_id": 3,
        "si_title": "本田 雅阁 2019款 260TURBO 豪华版",
        "si_brand": "本田",
        "si_model": "雅阁 260TURBO 豪华版",
        "si_year": 2019,
        "si_price": "12.30",
        "si_mileage": "5.60",
        "si_city": "广州",
        "si_transmission": "自动",
        "si_fuel": "汽油",
        "si_views": 2130,
        "si_published_at": "2026-12-04T09:10:00.000Z"
      }
    ]
  }
}
```

- 修改时间：2026-12-07

---

### 3. 品牌统计

- 接口路径：`/api/cars/brands`
- HTTP 方法：`GET`
- 请求参数：无

响应示例：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": { "list": [{ "si_name": "大众", "si_total": 1, "si_min_price": "8.68" }] }
}
```

- 修改时间：2026-12-07

---

### 4. 车源详情

- 接口路径：`/api/cars/:si_id`
- HTTP 方法：`GET`
- 请求参数（Path）：

| 参数 | 类型 | 说明 | 示例 |
|---|---|---|---|
| si_id | number | 车源主键 | `/api/cars/3` |

成功响应示例：

```json
{
  "code": 0,
  "msg": "查询成功",
  "data": {
    "si_id": 3,
    "si_title": "本田 雅阁 2019款 260TURBO 豪华版",
    "si_brand": "本田",
    "si_model": "雅阁 260TURBO 豪华版",
    "si_year": 2019,
    "si_price": "12.30",
    "si_mileage": "5.60",
    "si_city": "广州",
    "si_transmission": "自动",
    "si_fuel": "汽油",
    "si_desc": "个人一手车，原厂漆面占比高……",
    "si_views": 2130,
    "si_published_at": "2026-12-04T09:10:00.000Z"
  }
}
```

失败响应示例：`{ "code": 1, "msg": "车源不存在", "data": null }`

- 修改时间：2026-12-07

---

### 5. 数据库连接测试

- 接口路径：`/api/db/test`
- HTTP 方法：`POST`
- 请求参数：无（连接信息由后端读取 `backend/.env` 的 SUPABASE_URL、SUPABASE_KEY）

成功响应示例：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "si_provider": "Supabase (PostgreSQL)",
    "si_url": "https://<project-ref>.supabase.co",
    "si_table": "si_car",
    "si_row_count": 12,
    "si_time": "2026-12-07T06:00:00.000Z"
  }
}
```

失败响应示例：

```json
{ "code": 1, "msg": "数据库连接失败：未配置 SUPABASE_URL / SUPABASE_KEY，请在 backend/.env 中填写", "data": null }
```

- 修改时间：2026-12-07

---

## 2026-12-07 车源列表新增筛选参数（配合首页筛选区）

`GET /api/cars` 在原有 si_brand、si_keyword、si_sort 基础上新增：

| 参数 | 类型 | 说明 | 示例 |
|---|---|---|---|
| si_fuel | string | 能源类型精确匹配：纯电动 / 汽油 / 插电混动 | `/api/cars?si_fuel=纯电动` |
| si_price_min | number | 最低价（万元，含） | `/api/cars?si_price_min=8&si_price_max=12` |
| si_price_max | number | 最高价（万元，含） | `/api/cars?si_price_max=5` |

响应结构不变，示例：

```json
{ "code": 0, "msg": "查询成功", "data": { "total": 2, "list": [ { "si_id": 4, "si_brand": "比亚迪", "si_price": "9.28" } ] } }
```

- 修改时间：2026-12-07
