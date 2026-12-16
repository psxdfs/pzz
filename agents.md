# agents.md —— 项目规则（咪咕音乐 移动端网站）

> 项目：《高级网页设计I》三级项目——咪咕音乐移动端网站设计与实现
> 本文件为 AI 编程助手与开发者共同遵守的项目规则。

## 1. 命名约定（前缀：piao）

本人姓名拼音为 piao，所有自定义命名以 `piao` 开头，保证与课程要求一致、全局唯一：

| 对象 | 约定 | 示例 |
|------|------|------|
| CSS 类名 | `piao-` 前缀 + 小写中划线 | `piao-header`、`piao-song-item` |
| JS 变量 | `piao` 前缀 + 小驼峰 | `piaoSongList`、`piaoCurrentIndex` |
| JS 函数 | `piao` 前缀 + 小驼峰 + 动词开头 | `piaoRenderSongList()`、`piaoBindCarousel()` |
| HTML 文件 | 全小写英文 | `index.html`、`detail.html` |
| JS 文件 | `piao-` 前缀 + 页面名 | `piao-index.js`、`piao-auth.js` |
| 数据库表名 | `piao_` 前缀 + 复数 | `piao_user`、`piao_song`、`piao_playlist` |
| 字段名 | 全小写下划线 | `created_at`、`playlist_id` |
| 接口路径 | `/api/` 开头 RESTful | `GET /api/song/detail?id=1` |

## 2. 目录约定

```
project/
├── index.html ... ai.html      # 前台页面（9 页）
├── admin/                      # 后台管理页面（单独计分，不计入前台 8 页）
├── css/                        # 外部样式 piao.css（前台）、piao-admin.css（后台）
├── js/                         # 公共脚本 piao-common.js 与各页面脚本
├── images/                     # 本地图片素材（SVG 封面、banner、logo）
├── backend/                    # 路径 A：Express + node:sqlite 后端
├── agents.md / README.md       # 项目规则与说明
└── *.md                        # 接口文档、数据库文档、提示词记录
```

- 前后端分离：前端只负责结构与样式，数据一律走 `/api` 接口。
- 静态资源（图片、图标、字体）全部本地，**禁止任何 CDN 引用**。
- 全部文件与目录使用英文命名。

## 3. 代码风格

- 使用原生 JavaScript（ES6+）：`const/let`、箭头函数、模板字符串、`fetch`。
- 事件绑定统一使用 `addEventListener`，DOM 操作使用 `querySelector` / `classList` / `innerHTML`。
- CSS 使用 Flex / Grid 布局，移动端相对单位（rem），不使用 float。
- 所有文件头部注释包含：姓名、学号、编写时间。
- 接口响应统一格式：`{ "code": 0, "message": "ok", "data": { ... } }`，未登录返回 `code: 401`。

## 4. Git 约定

- 提交信息使用 Conventional Commits 前缀：`feat:` / `fix:` / `docs:` / `style:`。
- 每完成一个功能模块提交一次，禁止一次性 push。
