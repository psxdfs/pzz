# 接口文档 —— 咪咕音乐三级项目

> 作者：朴哲震　学号：24001010606　更新时间：2026-12-10
> 基础地址：`http://localhost:3000`（Node.js + Express + SQLite，路径 A）
> 除「公开接口」外，其余接口需在请求头携带：`Authorization: Bearer <token>`
> 管理接口还要求账号角色为 admin，否则返回 403。
> 全部接口已使用 Apifox 逐个测试，响应格式统一。

## 统一响应格式

```json
{ "code": 0, "message": "ok", "data": { } }
```

| code | 含义 |
|------|------|
| 0 | 成功 |
| 400 | 参数/校验错误 |
| 401 | 未登录或登录已过期 |
| 403 | 无管理员权限 |
| 404 | 数据不存在 |
| 500 | 服务端错误 |

## 接口清单总览（共 22 个）

| # | 接口 | 方法 | 路径 | 鉴权 |
|---|------|------|------|------|
| 1 | 歌曲分页列表 | GET | /api/song/list | 公开 |
| 2 | 歌曲详情 | GET | /api/song/detail | 公开 |
| 3 | 歌曲搜索 | GET | /api/song/search | 公开 |
| 4 | 歌单分页列表 | GET | /api/playlist/list | 公开 |
| 5 | 歌单详情 | GET | /api/playlist/detail | 公开 |
| 6 | 图形验证码 | GET | /api/user/captcha | 公开 |
| 7 | 注册 | POST | /api/user/register | 公开 |
| 8 | 登录 | POST | /api/user/login | 公开 |
| 9 | 退出登录 | POST | /api/user/logout | 登录 |
| 10 | 当前用户信息 | GET | /api/user/info | 登录 |
| 11 | 开通/续费会员 | POST | /api/user/vip | 登录 |
| 12 | 每日签到 | POST | /api/user/sign | 登录 |
| 13 | 评论列表 | GET | /api/comment/list | 公开 |
| 14 | 发表评论 | POST | /api/comment/add | 登录 |
| 15 | 评论点赞 | POST | /api/comment/like | 公开 |
| 16 | 播放量自增 | POST | /api/song/play/:id | 公开 |
| 17 | 歌曲-新增 | POST | /api/admin/song/add | 管理员 |
| 18 | 歌曲-修改/删除 | PUT/DELETE | /api/admin/song/:id | 管理员 |
| 19 | 歌单-新增 | POST | /api/admin/playlist/add | 管理员 |
| 20 | 歌单/用户/评论-修改/删除 | PUT/DELETE | /api/admin/{playlist,user,comment}/:id | 管理员 |
| 21 | 用户/评论-新增/列表（管理端） | POST/GET | /api/admin/user/add、/api/admin/{song,playlist,user,comment}/list | 管理员 |
| 22 | 统计（仪表盘） | GET | /api/admin/stat/overview | 管理员 |

另有 LLM 接口：POST /api/ai/chat（详见第 12 节）。

---

## 1. 歌曲分页列表

- **方法**：GET　**路径**：`/api/song/list?page=1&size=10&playlist_id=2`
- **参数**：page 页码（默认 1）、size 每页条数（默认 10，最大 50）、playlist_id 可选，按歌单筛选
- **说明**：按播放量倒序；首页「歌曲榜」tab、管理端均使用

**响应示例**

```json
{
  "code": 0, "message": "ok",
  "data": {
    "total": 24, "page": 1, "size": 2,
    "list": [{
      "id": 4, "title": "热浪节拍", "artist": "FLOW乐队", "album": "热浪",
      "playlist_id": 2, "cover": "../images/piao-cover-04.svg", "duration": 198,
      "plays": 892413, "intro": "连续十周霸榜的热歌…",
      "created_at": "2026-12-10 05:34:50", "playlist_name": "热歌金榜", "category": "热歌"
    }]
  }
}
```

## 2. 歌曲详情

- **方法**：GET　**路径**：`/api/song/detail?id=1`
- **参数**：id 歌曲主键（前端通过 URL 传参 detail 页获得）
- **说明**：返回完整歌曲信息 + 同歌单相关推荐 related

**响应示例（data 节选）**

```json
{
  "id": 1, "title": "晨光地铁站", "artist": "陆知远", "playlist_name": "华语新歌首发",
  "related": [{ "id": 2, "title": "盛夏告白信", "artist": "沐小橙" }]
}
```

## 3. 歌曲搜索

- **方法**：GET　**路径**：`/api/song/search?kw=晨光&page=1&size=10`
- **参数**：kw 关键词（匹配歌名/歌手，LIKE 模糊）、page、size
- **说明**：搜索页实时防抖调用；kw 为空时返回空列表

**响应示例**：结构同接口 1，total=1，list 内为《晨光地铁站》。

## 4. 歌单分页列表

- **方法**：GET　**路径**：`/api/playlist/list?page=1&size=12&category=热歌`
- **参数**：page、size、category 可选（分类筛选，'全部' 时不筛选）
- **说明**：附带 song_count（歌单内歌曲数）与全部分类 categories

**响应示例（data 节选）**

```json
{
  "total": 8, "page": 1,
  "categories": ["新歌", "热歌", "怀旧", "电音", "民谣", "影视OST", "说唱", "纯音乐"],
  "list": [{ "id": 2, "name": "热歌金榜", "category": "热歌", "song_count": 3, "cover": "../images/piao-pl-02.svg" }]
}
```

## 5. 歌单详情

- **方法**：GET　**路径**：`/api/playlist/detail?id=2`
- **说明**：返回歌单完整信息 + 歌单内歌曲 songs（详情页 URL 传参加载）

**响应示例（data 节选）**

```json
{
  "id": 2, "name": "热歌金榜", "song_count": 3,
  "songs": [{ "id": 4, "title": "热浪节拍", "artist": "FLOW乐队", "duration": 198, "plays": 892413 }]
}
```

## 6. 图形验证码

- **方法**：GET　**路径**：`/api/user/captcha`
- **说明**：服务端生成 4 位验证码与 SVG 图片，5 分钟有效、一次性使用（高阶功能 2）

**响应示例（data）**

```json
{ "captchaId": "a1b2c3d4-…", "svg": "<svg …>…</svg>" }
```

## 7. 注册

- **方法**：POST　**路径**：`/api/user/register`
- **请求体**：

```json
{ "username": "piao_test1", "password": "123456", "nickname": "测试", "phone": "13800000002" }
```

- **校验**：用户名 `/^[a-zA-Z][a-zA-Z0-9_]{3,15}$/`；密码 6-20 位；手机号可选但须合法；用户名唯一
- **响应示例**：`{ "code": 0, "message": "注册成功", "data": { "username": "piao_test1" } }`
- **错误示例**：`{ "code": 400, "message": "用户名已存在，请更换", "data": null }`

## 8. 登录

- **方法**：POST　**路径**：`/api/user/login`
- **请求体**：

```json
{ "username": "piao_admin", "password": "piao123456", "captchaId": "a1b2…", "captcha": "4W96" }
```

- **说明**：服务端将密码 sha256 加盐后比对（高阶功能 1），并校验图形验证码；成功返回 token

**响应示例**

```json
{
  "code": 0, "message": "登录成功",
  "data": {
    "token": "04f866a8…（48 位十六进制）",
    "user": { "id": 1, "username": "piao_admin", "nickname": "咪咕管理员", "role": "admin" }
  }
}
```

## 9. 退出登录

- **方法**：POST　**路径**：`/api/user/logout`　**鉴权**：登录
- **说明**：删除服务端 token 记录
- **响应示例**：`{ "code": 0, "message": "已退出登录", "data": null }`

## 10. 当前用户信息

- **方法**：GET　**路径**：`/api/user/info`　**鉴权**：登录
- **响应示例（data）**：`{ "id": 1, "username": "piao_admin", "nickname": "咪咕管理员", "role": "admin", "phone": "13800000000", "is_vip": 1, "vip_expire": "2027-12-31" }`
- **错误示例（未带 token）**：`{ "code": 401, "message": "未登录或登录已过期", "data": null }` —— 前端统一拦截并跳转登录页

## 11. 开通/续费会员

- **方法**：POST　**路径**：`/api/user/vip`　**鉴权**：登录
- **请求体**：`{ "plan": "month" }`，plan 取值 `month`（30 天）/ `quarter`（90 天）/ `year`（365 天）
- **逻辑**：已是会员且未到期则在原到期日上顺延，否则从当天起算；写入 `is_vip=1` 与 `vip_expire`
- **响应示例**：`{ "code": 0, "message": "会员开通成功，有效期至 2027-12-13", "data": { "is_vip": 1, "vip_expire": "2027-12-13", "plan": "year" } }`
- **错误示例（无效套餐）**：`{ "code": 400, "message": "无效的会员套餐", "data": null }`

## 12. 管理端歌曲-新增

- **方法**：POST　**路径**：`/api/admin/song/add`　**鉴权**：管理员
- **请求体**：

```json
{ "title": "测试新歌", "artist": "测试歌手", "album": "测试专辑", "playlist_id": 1,
  "cover": "../images/piao-cover-01.svg", "duration": 200, "plays": 0, "intro": "测试简介" }
```

- **响应示例**：`{ "code": 0, "message": "新增成功", "data": null }`
- **错误示例（未登录）**：`{ "code": 401, "message": "未登录，禁止访问管理接口", "data": null }`

## 13. 管理端歌曲-修改/删除

- **修改**：PUT `/api/admin/song/4`，请求体传任意子集字段（如 `{ "title": "新标题" }`）
- **删除**：DELETE `/api/admin/song/25`
- **响应示例**：`{ "code": 0, "message": "修改成功", "data": null }` / `{ "code": 0, "message": "删除成功", "data": null }`

## 14. 管理端歌单-新增

- **方法**：POST　**路径**：`/api/admin/playlist/add`　**鉴权**：管理员
- **请求体**：`{ "name": "新歌单", "category": "新歌", "cover": "../images/piao-pl-01.svg", "description": "描述" }`

## 15. 管理端歌单/用户-修改、删除

- PUT `/api/admin/playlist/:id`（字段：name/category/cover/description）
- PUT `/api/admin/user/:id`（字段：username/nickname/phone/role，不含密码）
- DELETE `/api/admin/playlist/:id`（歌单内有歌曲时返回 `删除失败：该记录被其他数据引用`）
- DELETE `/api/admin/user/:id`

## 16. 管理端列表接口

- GET `/api/admin/song/list?kw=&page=&size=`（kw 匹配歌名/歌手）
- GET `/api/admin/playlist/list?kw=&page=&size=`（kw 匹配歌单名/分类）
- GET `/api/admin/user/list?kw=&page=&size=`（kw 匹配用户名/昵称）
- POST `/api/admin/user/add`（新增用户，需 password 字段，服务端加密后入库）
- 均需管理员鉴权，响应结构同接口 1（total/page/size/list）

## 17. 统计接口（仪表盘）

- **方法**：GET　**路径**：`/api/admin/stat/overview`　**鉴权**：管理员
- **说明**：仪表盘全部图表数据来源，真实查库，不写死

**响应示例（data）**

```json
{
  "totals": { "song": 24, "playlist": 8, "user": 4, "plays": 8593642 },
  "categoryDist": [{ "name": "新歌", "value": 3 }, { "name": "热歌", "value": 3 }],
  "topSongs": [{ "name": "热浪节拍", "value": 892413 }],
  "weeklyNew": [{ "day": "2026-12-10", "value": 4 }]
}
```

## 18. AI 音乐助手（LLM 调用）

- **方法**：POST　**路径**：`/api/ai/chat`
- **请求体**：`{ "messages": [{ "role": "user", "content": "推荐适合跑步的歌" }] }`
- **说明**：服务端代理转发大模型（DashScope 兼容模式，密钥从环境变量 LI_AI_API_KEY 读取，不暴露前端）；未配置密钥时进入离线演示模式，返回基于歌曲库的规则回复
- **响应示例（data）**：`{ "reply": "为你推荐以下适合跑步的歌曲…", "mode": "online" }`
