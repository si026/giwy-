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

---

## 2026-12-07 登录鉴权 / 用户订单 / 后台管理接口

所有接口统一返回 `{ "code": 0, "msg": "...", "data": ... }`；需要登录的接口在请求头携带 `Authorization: Bearer <token>`，未登录返回 401。

### 1. 注册
- 路径：`POST /api/auth/register`（公开）
- 请求参数（JSON）：
```json
{ "si_username": "testuser", "si_password": "123456", "si_nickname": "测试用户", "si_phone": "13900000001", "si_email": "test@example.com" }
```
- 响应示例：
```json
{ "code": 0, "msg": "注册成功", "data": { "si_token": "eyJhbGciOi...", "si_user": { "si_username": "testuser", "si_nickname": "测试用户", "si_role": "user" } } }
```

### 2. 登录
- 路径：`POST /api/auth/login`（公开）
- 请求参数：
```json
{ "si_username": "admin", "si_password": "123456" }
```
- 响应示例：
```json
{ "code": 0, "msg": "登录成功", "data": { "si_token": "eyJhbGciOi...", "si_user": { "si_id": "uuid", "si_username": "admin", "si_role": "admin" } } }
```

### 3. 当前用户信息
- 路径：`GET /api/auth/me`（需登录）
- 响应示例：
```json
{ "code": 0, "msg": "获取成功", "data": { "si_username": "admin", "si_nickname": "管理员", "si_phone": "13800000000", "si_role": "admin" } }
```

### 4. 修改资料 / 密码
- 路径：`PUT /api/auth/profile`（需登录）
- 请求参数（任选）：`si_nickname`、`si_phone`、`si_email`；改密码需 `si_old_password` + `si_new_password`

### 5. 创建订单
- 路径：`POST /api/orders`（需登录）
- 请求参数：
```json
{ "si_car_id": 3, "si_contact": "13900000001" }
```

### 6. 我的订单
- 路径：`GET /api/orders/my`（需登录）
- 响应示例：
```json
{ "code": 0, "msg": "查询成功", "data": { "total": 1, "list": [ { "si_id": 11, "si_price": "12.30", "si_status": "待支付", "si_car": { "si_title": "本田 雅阁 2019款" } } ] } }
```

### 7. 仪表盘统计
- 路径：`GET /api/admin/stats`（需管理员）
- 响应示例：
```json
{ "code": 0, "msg": "统计成功", "data": { "si_totals": { "si_cars": 12, "si_users": 8, "si_orders": 10, "si_amount": 114.86, "si_avgPrice": 12.05 }, "si_brandDist": [ { "si_name": "大众", "si_value": 1 } ], "si_statusDist": [ { "si_name": "已完成", "si_value": 4 } ], "si_trend": [ { "si_date": "12-01", "si_count": 1 } ] } }
```

### 8. 后台三实体 CRUD（均需管理员）
| 实体 | 接口 |
|---|---|
| 车源 | `GET/POST /api/admin/cars`，`PUT/DELETE /api/admin/cars/:si_id` |
| 用户 | `GET/POST /api/admin/users`，`PUT/DELETE /api/admin/users/:si_id` |
| 订单 | `GET/POST /api/admin/orders`，`PUT/DELETE /api/admin/orders/:si_id` |

- 列表参数：`page`、`pageSize`、`si_keyword`
- 修改时间：2026-12-07

---

## 2026-12-07 AI 选车助手接口

### 9. AI 对话
- 路径：`POST /api/ai/chat`（公开）
- 说明：服务端从 `si_car` 表读取车源生成上下文，调用 SiliconFlow `deepseek-ai/DeepSeek-V4-Flash` 模型；密钥仅存于 `backend/.env` 的 `SILICONFLOW_API_KEY`，不下发前端
- 请求参数：
```json
{ "si_messages": [ { "role": "user", "content": "预算10万左右，家用代步，推荐哪两台？" } ] }
```
- 响应示例：
```json
{ "code": 0, "msg": "生成成功", "data": { "si_reply": "根据您“10万左右、家用代步”的需求，为您推荐：\n1. 比亚迪 秦PLUS …\n2. 大众 朗逸 …" } }
```
- 响应头/编码：JSON，UTF-8；单次请求超时 40 秒
- 修改时间：2026-12-07

---

## 2026-12-14 新增扩展功能接口

### 26. 车源价格区间分布（首页图表）

- 接口路径：`/api/cars/price-ranges`
- HTTP 方法：`GET`
- 请求参数：无

响应示例：

```json
{ "code": 0, "msg": "查询成功", "data": { "list": [
  { "si_label": "5万以下", "si_total": 1 },
  { "si_label": "5-10万", "si_total": 7 },
  { "si_label": "10-15万", "si_total": 11 },
  { "si_label": "15-20万", "si_total": 7 },
  { "si_label": "20-25万", "si_total": 5 },
  { "si_label": "25-30万", "si_total": 3 },
  { "si_label": "30万以上", "si_total": 2 }
] } }
```

- 修改时间：2026-12-14

### 27. 车源浏览量 +1（详情页访问统计）

- 接口路径：`/api/cars/:si_id/view`
- HTTP 方法：`POST`
- 请求参数：路径参数 `si_id`（车源 id），无请求体

请求示例：

```
POST /api/cars/14/view
```

响应示例：

```json
{ "code": 0, "msg": "浏览量已更新", "data": { "si_id": 14, "si_views": 1461 } }
```

- 修改时间：2026-12-14

---

## 2026-12-14 修改接口：仪表盘统计的趋势窗口改为动态锚点

- 接口路径：`/api/admin/stats`
- HTTP 方法：`GET`
- 修改内容：`si_trend` 原固定以「今天」为窗口终点，订单日期一旦滚出近 7 天，趋势全部为 0；现改为动态锚点——若订单最新日期距今天超过 6 天，则以最新订单日作为窗口终点，否则仍以今天为终点。
- 请求参数：无（需请求头 `Authorization: Bearer <token>`，管理员角色）
- 响应示例（趋势部分）：

```json
{ "code": 0, "msg": "统计成功", "data": { "si_trend": [
  { "si_date": "12-08", "si_count": 1 },
  { "si_date": "12-09", "si_count": 2 },
  { "si_date": "12-10", "si_count": 1 },
  { "si_date": "12-11", "si_count": 2 },
  { "si_date": "12-12", "si_count": 1 },
  { "si_date": "12-13", "si_count": 2 },
  { "si_date": "12-14", "si_count": 1 }
] } }
```

- 修改时间：2026-12-14

---

## 2026-12-17 修改接口：AI 对话返回可点击的真实车源

- 接口路径：`/api/ai/chat`
- HTTP 方法：`POST`
- 修改内容：响应 `data` 新增 `si_cars` 数组。服务端在大模型回复后，用回复文本匹配 `si_car` 表中的车型关键词（按回答中出现的先后顺序、按车型去重，最多 4 台）；若回复未提到具体车型，则按用户提问中的预算区间（如「8-12 万」「10 万左右」）从数据库筛选浏览量最高的 3 台兜底。前端据此在气泡下方渲染车源卡片，点击进入 `car-detail.html?si_id=` 详情页。
- 请求参数：无变化

```json
{ "si_messages": [ { "role": "user", "content": "预算10万左右，家用代步，推荐哪几台车？" } ] }
```

- 响应示例：

```json
{ "code": 0, "msg": "生成成功", "data": {
  "si_reply": "预算10万左右…\n1. 丰田 卡罗拉 …\n2. 日产 轩逸 …",
  "si_cars": [
    { "si_id": 2, "si_title": "丰田 卡罗拉 2020款 1.2T S-CVT精英版", "si_brand": "丰田", "si_price": 7.95, "si_mileage": 4.1, "si_city": "北京" },
    { "si_id": 9, "si_title": "日产 轩逸 2021款 1.6L XL CVT悦享版", "si_brand": "日产", "si_price": 8.1, "si_mileage": 2.8, "si_city": "武汉" }
  ] } }
```

- 备注：单次大模型请求超时由 40 秒放宽至 70 秒，超时或网络异常自动重试一次
- 修改时间：2026-12-17
