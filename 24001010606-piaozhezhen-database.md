# 数据库文档 —— 咪咕音乐三级项目

> 作者：朴哲震　学号：24001010606　更新时间：2026-12-10
> 数据库：SQLite 3，驱动 node:sqlite（Node.js 内置，无第三方原生依赖）
> 库文件：`backend/piao_migu.db`（首次启动 server.js 自动创建）
> 导出文件：`24001010606-piao.sql`（建表语句 + 全部测试数据，按顺序执行即可重建数据库）

## 1. 实体设计（3 个实体）

| 实体 | 表名 | 说明 | 对应前台内容 |
|------|------|------|--------------|
| 用户 | piao_user | 登录注册、角色（admin/user）、token 鉴权 | 登录页、注册页、个人中心 |
| 歌单（分类） | piao_playlist | 歌单广场的栏目/分类，含分类字段 category | 首页歌单精选、列表页、详情页 |
| 歌曲 | piao_song | 站内主内容实体，挂在歌单下 | 列表页数据源、详情页歌曲行、搜索、播放 |

辅助表：

| 表名 | 说明 |
|------|------|
| piao_token | 登录态 token（token → user_id），实现登录状态保持与鉴权拦截 |
| piao_captcha | 图形验证码（一次性、5 分钟过期） |

## 2. 表结构与关联关系（建表 SQL 按执行顺序）

```sql
PRAGMA foreign_keys = ON;

-- 1. 用户表
CREATE TABLE IF NOT EXISTS piao_user (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,        -- 用户名，唯一
  password TEXT NOT NULL,               -- sha256 加盐密文（不存明文）
  nickname TEXT DEFAULT '',             -- 昵称
  phone TEXT DEFAULT '',                -- 手机号（选填）
  avatar TEXT DEFAULT '../images/piao-avatar.svg',
  role TEXT NOT NULL DEFAULT 'user',    -- 角色：user / admin
  is_vip INTEGER NOT NULL DEFAULT 0,    -- 会员状态 0/1
  vip_expire TEXT NOT NULL DEFAULT '',  -- 会员到期日 YYYY-MM-DD
  points INTEGER NOT NULL DEFAULT 0,    -- 积分（每日签到 +5）
  sign_date TEXT NOT NULL DEFAULT '',   -- 最近签到日 YYYY-MM-DD
  created_at TEXT NOT NULL
);

-- 2. 歌单表
CREATE TABLE IF NOT EXISTS piao_playlist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,                   -- 歌单名
  category TEXT NOT NULL,               -- 分类（新歌/热歌/怀旧…）
  cover TEXT NOT NULL,                  -- 封面路径（本地图片）
  description TEXT DEFAULT '',
  created_at TEXT NOT NULL
);

-- 3. 歌曲表（多对一 → 歌单）
CREATE TABLE IF NOT EXISTS piao_song (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  album TEXT DEFAULT '',
  playlist_id INTEGER NOT NULL REFERENCES piao_playlist(id),
  cover TEXT NOT NULL,
  duration INTEGER NOT NULL DEFAULT 0,  -- 秒
  plays INTEGER NOT NULL DEFAULT 0,
  intro TEXT DEFAULT '',
  lyrics TEXT DEFAULT '',               -- 歌词（支持 LRC 时间轴，\n 分行）
  vip INTEGER NOT NULL DEFAULT 0,       -- VIP 歌曲 0/1（非会员试听 15 秒）
  created_at TEXT NOT NULL
);

-- 5. 评论表（歌曲评论，多对一 → 歌曲/用户）
CREATE TABLE IF NOT EXISTS piao_comment (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  song_id INTEGER NOT NULL REFERENCES piao_song(id),
  user_id INTEGER NOT NULL REFERENCES piao_user(id),
  content TEXT NOT NULL,                -- 评论内容（≤200 字）
  likes INTEGER NOT NULL DEFAULT 0,     -- 点赞数
  created_at TEXT NOT NULL
);

-- 4. 登录态表
CREATE TABLE IF NOT EXISTS piao_token (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES piao_user(id),
  created_at TEXT NOT NULL
);

-- 5. 图形验证码表
CREATE TABLE IF NOT EXISTS piao_captcha (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  created_at TEXT NOT NULL
);
```

关联关系：`piao_song.playlist_id → piao_playlist.id`；`piao_token.user_id → piao_user.id`。

## 3. 测试数据说明

| 表 | 条数 | 内容说明 |
|----|------|----------|
| piao_user | 2+ | piao_admin / piao123456（管理员）、piao_demo / piao123456（演示用户）；另有测试过程注册的账号 |
| piao_playlist | 8 | 华语新歌首发、热歌金榜、经典怀旧、电音节奏、民谣时光、影视原声、说唱嘻哈、轻音纯音乐，覆盖 8 个分类 |
| piao_song | 24 | 每个歌单 3 首，含歌名/歌手/专辑/封面/时长/播放量/简介，封面为本地生成 SVG |

## 4. 建库与重建步骤

1. 自动建库：`cd backend && npm install && node server.js` —— 启动时自动建表，piao_user 为空时自动写入种子数据。
2. 从导出文件重建：使用任意 SQLite 工具（如 DB Browser for SQLite、sqlite3 CLI）打开新库文件，按顺序执行 `24001010606-piao.sql` 全部语句，即得到包含测试数据的完整数据库。
