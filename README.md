# 咪咕音乐 · 移动端网站设计与实现

《高级网页设计I》三级项目。以咪咕音乐 App 为模仿对象，独立完成移动端网站的前后台设计与实现。

- 姓名：li（学号：20250000，提交前请替换为真实信息）
- 技术栈：HTML5 + CSS3 + 原生 JavaScript（ES6+）｜ 后端：Node.js + Express + SQLite（node:sqlite）｜ 图表：ECharts（本地）

## 项目概况

- 前台 10 个页面：首页、歌单列表页、歌单详情页、歌曲详情页（歌词滚动播放）、搜索页、登录页、注册页、个人中心、关于页、AI 音乐助手页
- 后台管理 4 个页面：仪表盘（ECharts 图表）、歌曲管理、歌单管理、用户管理
- 数据接口 15 个：列表、详情、搜索、登录、注册、图形验证码、管理端增删改查、统计等，RESTful 风格，响应格式统一
- 鉴权：登录后返回 token 存入 localStorage，请求头携带；管理接口未登录返回 401 并拦截跳转
- 高阶功能：密码 sha256 加密存储、服务端生成 SVG 图形验证码（两项均实现）
- 音频方案：Web Audio API 在浏览器本地实时合成旋律播放（每首歌按 id 生成固定曲调），无音频文件、无 CDN，属扩展技术
- 曲库数据：24 首真实热门歌曲信息（歌名/歌手/专辑取自公开互联网，仅作学习展示）
- LLM 调用：AI 音乐助手，后端代理转发大模型接口（密钥存 .env，不暴露在前端）

## 技术架构

```
浏览器（移动端 H5） ──fetch──▶ Express 接口层 ──▶ node:sqlite 数据库
                                     └──▶ 大模型 API（AI 助手，服务端代理）
```

## 本地运行步骤

```bash
# 1. 进入后端目录安装依赖（仅 express 一个依赖）
cd backend
npm install

# 2. 启动服务（自动建库 + 写入种子数据，端口 3000）
node server.js

# 3. 浏览器访问（建议 Chrome F12 切换手机视口 375×812）
# 前台：http://localhost:3000/index.html
# 后台：http://localhost:3000/admin/index.html
# 后台管理员账号：li_admin / li123456
```

## 目录结构

见根目录 `agents.md` 第 2 节。

## 发布

Git 仓库地址：https://github.com/psxdfs/pzz （公开，可 clone）
