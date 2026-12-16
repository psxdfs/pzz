/**
 * 文件名：server.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：后端服务入口（Express），提供前台与管理端全部 RESTful 接口
 *       统一响应格式 { code, message, data }；token 鉴权；管理接口未登录返回 401
 */

const express = require('express');
const path = require('path');

// 加载 .env 配置（不依赖 dotenv：直接解析 KEY=VALUE 行，已存在的环境变量不覆盖）
(function liLoadEnv() {
  try {
    require('fs').readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach(function (liLine) {
      const liMatch = liLine.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (liMatch && process.env[liMatch[1]] === undefined) process.env[liMatch[1]] = liMatch[2];
    });
  } catch (liE) { /* 无 .env 时静默跳过，走离线演示模式 */ }
})();
const crypto = require('crypto');
const { liGetDb, liHashPassword } = require('./li-db');

const liApp = express();
const LI_PORT = process.env.LI_PORT || 3000;

liApp.use(express.json());

// 图片上传：原始二进制体（在 json 解析器之后按路径挂 raw 解析）
const liFs = require('fs');
liApp.post('/api/admin/upload',
  express.raw({ type: function () { return true; }, limit: '5mb' }),
  liRequireAdmin,
  function (liReq, liRes) {
    const liMime = (liReq.headers['content-type'] || '').toLowerCase();
    const liExtMap = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
    const liExt = liExtMap[liMime];
    if (!liExt) return liFail(liRes, 400, '仅支持 jpg/png/webp/gif 图片');
    if (!liReq.body || !liReq.body.length) return liFail(liRes, 400, '未收到图片数据');
    const liName = 'li-up-' + Date.now() + '-' + Math.floor(Math.random() * 1000) + '.' + liExt;
    liFs.writeFileSync(path.join(__dirname, '..', 'images', liName), liReq.body);
    liOk(liRes, { url: '../images/' + liName }, '上传成功');
  });
// 静态托管项目根目录（前台页面、图片等）
liApp.use(express.static(path.join(__dirname, '..'), {
  etag: false,
  lastModified: false,
  setHeaders: function (liRes) { liRes.setHeader('Cache-Control', 'no-cache'); } // 开发期禁缓存，改完代码刷新即生效
}));

/* ================= 公共工具 ================= */

function liOk(liRes, liData, liMessage) {
  liRes.json({ code: 0, message: liMessage || 'ok', data: liData === undefined ? null : liData });
}
function liFail(liRes, liCode, liMessage) {
  liRes.json({ code: liCode, message: liMessage, data: null });
}

// 解析 Authorization: Bearer xxx，校验 token，返回用户；失败返回 null
function liAuthUser(liReq) {
  const liAuth = liReq.headers.authorization || '';
  const liToken = liAuth.startsWith('Bearer ') ? liAuth.slice(7) : '';
  if (!liToken) return null;
  const liDb = liGetDb();
  const liRow = liDb.prepare(
    'SELECT u.* FROM li_token t JOIN li_user u ON u.id = t.user_id WHERE t.token = ?'
  ).get(liToken);
  return liRow || null;
}

// 登录态校验（前台接口用）
function liRequireAuth(liReq, liRes, liNext) {
  const liUser = liAuthUser(liReq);
  if (!liUser) return liFail(liRes, 401, '未登录或登录已过期');
  liReq.liUser = liUser;
  liNext();
}

// 后台管理鉴权：必须登录且为管理员
function liRequireAdmin(liReq, liRes, liNext) {
  const liUser = liAuthUser(liReq);
  if (!liUser) return liFail(liRes, 401, '未登录，禁止访问管理接口');
  if (liUser.role !== 'admin') return liFail(liRes, 403, '无管理员权限');
  liReq.liUser = liUser;
  liNext();
}

/* ================= 用户模块 ================= */

// 图形验证码：服务端生成 4 位码与 SVG 图片（高阶功能 2）
liApp.get('/api/user/captcha', function (liReq, liRes) {
  const liChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let liCode = '';
  for (let i = 0; i < 4; i++) liCode += liChars[crypto.randomInt(liChars.length)];
  const liId = crypto.randomUUID();
  liGetDb().prepare('INSERT INTO li_captcha (id, code, created_at) VALUES (?, ?, ?)')
    .run(liId, liCode, new Date().toISOString());

  const liCols = ['#e84c88', '#3f6ff0', '#00b26b', '#f5a623'];
  let liTexts = '';
  for (let i = 0; i < 4; i++) {
    liTexts += `<text x="${18 + i * 26}" y="${28 + crypto.randomInt(6)}" fill="${liCols[i]}" ` +
      `font-size="22" font-family="Arial" font-weight="bold" transform="rotate(${crypto.randomInt(21) - 10} ${18 + i * 26} 28)">${liCode[i]}</text>`;
  }
  let liLines = '';
  for (let i = 0; i < 3; i++) {
    liLines += `<line x1="${crypto.randomInt(100)}" y1="${crypto.randomInt(44)}" x2="${crypto.randomInt(100)}" ` +
      `y2="${crypto.randomInt(44)}" stroke="${liCols[crypto.randomInt(4)]}" stroke-width="1.5" opacity="0.6"/>`;
  }
  const liSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="110" height="44" viewBox="0 0 110 44">` +
    `<rect width="110" height="44" fill="#f4f5f7"/>${liLines}${liTexts}</svg>`;

  liOk(liRes, { captchaId: liId, svg: liSvg });
});

function liCheckCaptcha(liCaptchaId, liCaptchaCode) {
  if (!liCaptchaId || !liCaptchaCode) return false;
  const liDb = liGetDb();
  const liRow = liDb.prepare('SELECT code, created_at FROM li_captcha WHERE id = ?').get(liCaptchaId);
  liDb.prepare('DELETE FROM li_captcha WHERE id = ?').run(liCaptchaId); // 一次性使用
  if (!liRow) return false;
  if (Date.now() - new Date(liRow.created_at).getTime() > 10 * 60 * 1000) return false; // 10 分钟过期
  return liRow.code.toUpperCase() === String(liCaptchaCode).toUpperCase();
}

// 注册
liApp.post('/api/user/register', function (liReq, liRes) {
  const liBody = liReq.body || {};
  const liUsername = (liBody.username || '').trim();
  const liPassword = liBody.password || '';
  if (!/^[a-zA-Z][a-zA-Z0-9_]{3,15}$/.test(liUsername)) return liFail(liRes, 400, '用户名需 4-16 位，字母开头');
  if (!/^.{6,20}$/.test(liPassword)) return liFail(liRes, 400, '密码需 6-20 位');
  if (liBody.phone && !/^1[3-9]\d{9}$/.test(liBody.phone)) return liFail(liRes, 400, '手机号格式不正确');

  const liDb = liGetDb();
  const liExists = liDb.prepare('SELECT id FROM li_user WHERE username = ?').get(liUsername);
  if (liExists) return liFail(liRes, 400, '用户名已存在，请更换');

  liDb.prepare(
    'INSERT INTO li_user (username, password, nickname, phone, role, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(liUsername, liHashPassword(liPassword), liBody.nickname || liUsername, liBody.phone || '', 'user',
    new Date().toISOString().slice(0, 19).replace('T', ' '));
  liOk(liRes, { username: liUsername }, '注册成功');
});

// 登录：sha256 校验 + 图形验证码校验，成功返回 token
liApp.post('/api/user/login', function (liReq, liRes) {
  const liBody = liReq.body || {};
  const liUsername = (liBody.username || '').trim();
  const liPassword = liBody.password || '';
  if (!liCheckCaptcha(liBody.captchaId, liBody.captcha)) return liFail(liRes, 400, '图形验证码错误或已过期');

  const liDb = liGetDb();
  const liRow = liDb.prepare('SELECT * FROM li_user WHERE username = ?').get(liUsername);
  if (!liRow || liRow.password !== liHashPassword(liPassword)) return liFail(liRes, 400, '用户名或密码错误');

  const liToken = crypto.randomBytes(24).toString('hex');
  liDb.prepare('INSERT INTO li_token (token, user_id, created_at) VALUES (?, ?, ?)')
    .run(liToken, liRow.id, new Date().toISOString());
  liOk(liRes, {
    token: liToken,
    user: { id: liRow.id, username: liRow.username, nickname: liRow.nickname, avatar: liRow.avatar, role: liRow.role, is_vip: liRow.is_vip, vip_expire: liRow.vip_expire }
  }, '登录成功');
});

// 每日签到（需登录）：每天首次 +5 积分，重复签到返回当天状态
liApp.post('/api/user/sign', liRequireAuth, function (liReq, liRes) {
  const liToday = new Date().toISOString().slice(0, 10);
  const liRow = liReq.liUser;
  if (liRow.sign_date === liToday) {
    return liOk(liRes, { points: liRow.points, signed: true, today: liToday }, '今天已签到过啦');
  }
  const liNewPoints = liRow.points + 5;
  liGetDb().prepare('UPDATE li_user SET points = ?, sign_date = ? WHERE id = ?')
    .run(liNewPoints, liToday, liRow.id);
  liOk(liRes, { points: liNewPoints, signed: true, today: liToday }, '签到成功，积分 +5');
});

// 开通/续费会员（需登录）：plan = month | quarter | year
liApp.post('/api/user/vip', liRequireAuth, function (liReq, liRes) {
  const liPlan = (liReq.body && liReq.body.plan) || 'month';
  const liDays = { month: 30, quarter: 90, year: 365 }[liPlan];
  if (!liDays) return liFail(liRes, 400, '无效的会员套餐');

  const liDb = liGetDb();
  const liRow = liReq.liUser;
  // 已是会员且未到期则在原到期日上顺延，否则从今天起算
  const liToday = new Date();
  let liBase = liToday;
  if (liRow.is_vip === 1 && liRow.vip_expire && new Date(liRow.vip_expire) > liToday) {
    liBase = new Date(liRow.vip_expire);
  }
  liBase.setDate(liBase.getDate() + liDays);
  const liExpire = liBase.toISOString().slice(0, 10);
  liDb.prepare('UPDATE li_user SET is_vip = 1, vip_expire = ? WHERE id = ?').run(liExpire, liRow.id);

  liOk(liRes, { is_vip: 1, vip_expire: liExpire, plan: liPlan }, '会员开通成功，有效期至 ' + liExpire);
});

// 退出登录
liApp.post('/api/user/logout', liRequireAuth, function (liReq, liRes) {
  const liToken = (liReq.headers.authorization || '').slice(7);
  liGetDb().prepare('DELETE FROM li_token WHERE token = ?').run(liToken);
  liOk(liRes, null, '已退出登录');
});

// 当前用户信息（需登录）
liApp.get('/api/user/info', liRequireAuth, function (liReq, liRes) {
  const liRow = liReq.liUser;
  liOk(liRes, { id: liRow.id, username: liRow.username, nickname: liRow.nickname, phone: liRow.phone, avatar: liRow.avatar, role: liRow.role, is_vip: liRow.is_vip, vip_expire: liRow.vip_expire, points: liRow.points, sign_date: liRow.sign_date, created_at: liRow.created_at });
});

/* ================= 评论模块 ================= */

// 评论分页列表（公开，按时间倒序）
liApp.get('/api/comment/list', function (liReq, liRes) {
  const liSongId = parseInt(liReq.query.song_id) || 0;
  if (!liSongId) return liFail(liRes, 400, '缺少 song_id 参数');
  const liPage = Math.max(1, parseInt(liReq.query.page) || 1);
  const liSize = Math.min(30, Math.max(1, parseInt(liReq.query.size) || 10));
  const liDb = liGetDb();
  const liTotal = liDb.prepare('SELECT COUNT(*) AS c FROM li_comment WHERE song_id = ?').get(liSongId).c;
  const liList = liDb.prepare(
    'SELECT c.id, c.content, c.likes, c.created_at, u.nickname, u.avatar, u.is_vip ' +
    'FROM li_comment c JOIN li_user u ON u.id = c.user_id ' +
    'WHERE c.song_id = ? ORDER BY c.id DESC LIMIT ? OFFSET ?'
  ).all(liSongId, liSize, (liPage - 1) * liSize);
  liOk(liRes, { total: liTotal, list: liList });
});

// 发表评论（需登录）
liApp.post('/api/comment/add', liRequireAuth, function (liReq, liRes) {
  const liSongId = parseInt(liReq.body && liReq.body.song_id) || 0;
  const liContent = ((liReq.body && liReq.body.content) || '').trim();
  if (!liSongId) return liFail(liRes, 400, '缺少 song_id 参数');
  if (!liContent) return liFail(liRes, 400, '评论内容不能为空');
  if (liContent.length > 200) return liFail(liRes, 400, '评论最多 200 字');

  const liDb = liGetDb();
  const liSong = liDb.prepare('SELECT id FROM li_song WHERE id = ?').get(liSongId);
  if (!liSong) return liFail(liRes, 404, '歌曲不存在');
  const liInfo = liDb.prepare(
    'INSERT INTO li_comment (song_id, user_id, content, likes, created_at) VALUES (?, ?, ?, 0, ?)'
  ).run(liSongId, liReq.liUser.id, liContent, new Date().toISOString().slice(0, 19).replace('T', ' '));
  liOk(liRes, { id: Number(liInfo.lastInsertRowid) }, '评论发表成功');
});

// 播放量自增（前台播放歌曲时调用）
liApp.post('/api/song/play/:id', function (liReq, liRes) {
  const liId = parseInt(liReq.params.id) || 0;
  const liDb = liGetDb();
  const liRow = liDb.prepare('SELECT id FROM li_song WHERE id = ?').get(liId);
  if (!liRow) return liFail(liRes, 404, '歌曲不存在');
  liDb.prepare('UPDATE li_song SET plays = plays + 1 WHERE id = ?').run(liId);
  liOk(liRes, null, '播放量已更新');
});

// 评论点赞（公开，防刷：同一浏览器由前端 localStorage 记录已点赞 id）
liApp.post('/api/comment/like', function (liReq, liRes) {
  const liCommentId = parseInt(liReq.body && liReq.body.comment_id) || 0;
  if (!liCommentId) return liFail(liRes, 400, '缺少 comment_id 参数');
  const liDb = liGetDb();
  const liRow = liDb.prepare('SELECT id FROM li_comment WHERE id = ?').get(liCommentId);
  if (!liRow) return liFail(liRes, 404, '评论不存在');
  const liNewLikes = liDb.prepare('UPDATE li_comment SET likes = likes + 1 WHERE id = ?').run(liCommentId);
  const liLikes = liDb.prepare('SELECT likes FROM li_comment WHERE id = ?').get(liCommentId).likes;
  liOk(liRes, { likes: liLikes }, '点赞成功');
});

/* ================= 歌曲模块 ================= */

// 歌曲分页列表（支持按歌单筛选、按播放量排序）
liApp.get('/api/song/list', function (liReq, liRes) {
  const liPage = Math.max(1, parseInt(liReq.query.page) || 1);
  const liSize = Math.min(50, Math.max(1, parseInt(liReq.query.size) || 10));
  const liPlaylistId = parseInt(liReq.query.playlist_id) || 0;
  const liDb = liGetDb();

  let liWhere = '', liParams = [];
  if (liPlaylistId) { liWhere = 'WHERE s.playlist_id = ?'; liParams = [liPlaylistId]; }
  const liTotal = liDb.prepare(`SELECT COUNT(*) AS c FROM li_song s ${liWhere}`).get(...liParams).c;
  const liList = liDb.prepare(
    `SELECT s.*, p.name AS playlist_name, p.category FROM li_song s
     JOIN li_playlist p ON p.id = s.playlist_id ${liWhere}
     ORDER BY s.plays DESC LIMIT ? OFFSET ?`
  ).all(...liParams, liSize, (liPage - 1) * liSize);
  liOk(liRes, { total: Number(liTotal), page: liPage, size: liSize, list: liList });
});

// 歌曲详情（URL 传参 id）
liApp.get('/api/song/detail', function (liReq, liRes) {
  const liId = parseInt(liReq.query.id);
  if (!liId) return liFail(liRes, 400, '缺少歌曲 id');
  const liDb = liGetDb();
  const liRow = liDb.prepare(
    'SELECT s.*, p.name AS playlist_name, p.category FROM li_song s JOIN li_playlist p ON p.id = s.playlist_id WHERE s.id = ?'
  ).get(liId);
  if (!liRow) return liFail(liRes, 404, '歌曲不存在');
  // 同歌单相关推荐（排除自身）
  const liRelated = liDb.prepare(
    'SELECT id, title, artist, cover, duration, plays FROM li_song WHERE playlist_id = ? AND id != ? ORDER BY plays DESC LIMIT 4'
  ).all(liRow.playlist_id, liId);
  liOk(liRes, Object.assign({}, liRow, { related: liRelated }));
});

// 歌曲搜索（标题/歌手关键词）
liApp.get('/api/song/search', function (liReq, liRes) {
  const liKw = (liReq.query.kw || '').trim();
  const liPage = Math.max(1, parseInt(liReq.query.page) || 1);
  const liSize = Math.min(50, Math.max(1, parseInt(liReq.query.size) || 10));
  if (!liKw) return liOk(liRes, { total: 0, page: liPage, size: liSize, list: [] });
  const liDb = liGetDb();
  const liLike = '%' + liKw + '%';
  const liTotal = liDb.prepare('SELECT COUNT(*) AS c FROM li_song WHERE title LIKE ? OR artist LIKE ?').get(liLike, liLike).c;
  const liList = liDb.prepare(
    'SELECT s.*, p.name AS playlist_name FROM li_song s JOIN li_playlist p ON p.id = s.playlist_id WHERE s.title LIKE ? OR s.artist LIKE ? ORDER BY s.plays DESC LIMIT ? OFFSET ?'
  ).all(liLike, liLike, liSize, (liPage - 1) * liSize);
  liOk(liRes, { total: Number(liTotal), page: liPage, size: liSize, list: liList });
});

/* ================= 歌单模块 ================= */

// 歌单分页列表（支持分类筛选）
liApp.get('/api/playlist/list', function (liReq, liRes) {
  const liPage = Math.max(1, parseInt(liReq.query.page) || 1);
  const liSize = Math.min(50, Math.max(1, parseInt(liReq.query.size) || 12));
  const liCategory = (liReq.query.category || '').trim();
  const liDb = liGetDb();

  let liWhere = '', liParams = [];
  if (liCategory && liCategory !== '全部') { liWhere = 'WHERE category = ?'; liParams = [liCategory]; }
  const liTotal = liDb.prepare(`SELECT COUNT(*) AS c FROM li_playlist ${liWhere}`).get(...liParams).c;
  const liList = liDb.prepare(
    `SELECT p.*, (SELECT COUNT(*) FROM li_song s WHERE s.playlist_id = p.id) AS song_count
     FROM li_playlist p ${liWhere} ORDER BY p.id LIMIT ? OFFSET ?`
  ).all(...liParams, liSize, (liPage - 1) * liSize);
  const liCategories = liDb.prepare('SELECT DISTINCT category FROM li_playlist').all().map(function (r) { return r.category; });
  liOk(liRes, { total: Number(liTotal), page: liPage, size: liSize, categories: liCategories, list: liList });
});

// 歌单详情 + 歌单内歌曲
liApp.get('/api/playlist/detail', function (liReq, liRes) {
  const liId = parseInt(liReq.query.id);
  if (!liId) return liFail(liRes, 400, '缺少歌单 id');
  const liDb = liGetDb();
  const liRow = liDb.prepare(
    'SELECT p.*, (SELECT COUNT(*) FROM li_song s WHERE s.playlist_id = p.id) AS song_count FROM li_playlist p WHERE p.id = ?'
  ).get(liId);
  if (!liRow) return liFail(liRes, 404, '歌单不存在');
  const liSongs = liDb.prepare(
    'SELECT id, title, artist, album, cover, duration, plays FROM li_song WHERE playlist_id = ? ORDER BY plays DESC'
  ).all(liId);
  liOk(liRes, Object.assign({}, liRow, { songs: liSongs }));
});

/* ================= 管理端模块（需登录 + 管理员） ================= */

// 统一实体 CRUD 生成器：歌曲 / 歌单 / 用户
function liAdminRoutes(liBase, liTable, liFields) {
  // 新增
  liApp.post('/api/admin/' + liBase + '/add', liRequireAdmin, function (liReq, liRes) {
    const liBody = liReq.body || {};
    const liVals = liFields.map(function (liF) { return liBody[liF] !== undefined ? liBody[liF] : ''; });
    let liCols = liFields.slice();

    // 自动补齐表内非空字段：创建时间；用户表还需密码（sha256）与默认头像
    const liNow = new Date().toISOString().slice(0, 19).replace('T', ' ');
    if (liTable === 'li_playlist' || liTable === 'li_song' || liTable === 'li_user') {
      liCols.push('created_at'); liVals.push(liNow);
    }
    if (liTable === 'li_user') {
      liCols.push('password'); liVals.push(liHashPassword(liBody.password || '123456'));
      liCols.push('avatar'); liVals.push('../images/li-avatar.svg');
    }
    try {
      liGetDb().prepare(
        'INSERT INTO ' + liTable + ' (' + liCols.join(',') + ') VALUES (' + liCols.map(function () { return '?'; }).join(',') + ')'
      ).run(...liVals);
    } catch (liE) {
      if (String(liE.message).indexOf('UNIQUE') !== -1) return liFail(liRes, 400, '保存失败：用户名已存在');
      return liFail(liRes, 400, '保存失败：数据校验未通过');
    }
    liOk(liRes, null, '新增成功');
  });

  // 修改
  liApp.put('/api/admin/' + liBase + '/:id', liRequireAdmin, function (liReq, liRes) {
    const liBody = liReq.body || {};
    const liSets = [], liVals = [];
    liFields.forEach(function (liF) {
      if (liBody[liF] !== undefined) { liSets.push(liF + ' = ?'); liVals.push(liBody[liF]); }
    });
    if (!liSets.length) return liFail(liRes, 400, '没有需要修改的字段');
    liVals.push(liReq.params.id);
    liGetDb().prepare('UPDATE ' + liTable + ' SET ' + liSets.join(',') + ' WHERE id = ?').run(...liVals);
    liOk(liRes, null, '修改成功');
  });

  // 删除
  liApp.delete('/api/admin/' + liBase + '/:id', liRequireAdmin, function (liReq, liRes) {
    try {
      liGetDb().prepare('DELETE FROM ' + liTable + ' WHERE id = ?').run(liReq.params.id);
      liOk(liRes, null, '删除成功');
    } catch (liE) {
      liFail(liRes, 400, '删除失败：该记录被其他数据引用');
    }
  });
}

liAdminRoutes('song', 'li_song', ['title', 'artist', 'album', 'playlist_id', 'cover', 'duration', 'plays', 'intro']);
liAdminRoutes('playlist', 'li_playlist', ['name', 'category', 'cover', 'description']);
liAdminRoutes('user', 'li_user', ['username', 'nickname', 'phone', 'role', 'is_vip', 'vip_expire']);
liAdminRoutes('comment', 'li_comment', ['song_id', 'user_id', 'content']);

// 管理端新增用户：需提供密码并加密存储（通用 CRUD 不含密码字段，单独实现）
liApp.post('/api/admin/user/add', liRequireAdmin, function (liReq, liRes) {
  const liBody = liReq.body || {};
  const liUsername = (liBody.username || '').trim();
  const liPassword = liBody.password || '';
  if (!/^[a-zA-Z][a-zA-Z0-9_]{3,15}$/.test(liUsername)) return liFail(liRes, 400, '用户名需 4-16 位，字母开头');
  if (!/^.{6,20}$/.test(liPassword)) return liFail(liRes, 400, '密码需 6-20 位');
  const liDb = liGetDb();
  const liExists = liDb.prepare('SELECT id FROM li_user WHERE username = ?').get(liUsername);
  if (liExists) return liFail(liRes, 400, '用户名已存在');
  liDb.prepare(
    'INSERT INTO li_user (username, password, nickname, phone, role, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(liUsername, liHashPassword(liPassword), liBody.nickname || liUsername, liBody.phone || '',
    liBody.role === 'admin' ? 'admin' : 'user', new Date().toISOString().slice(0, 19).replace('T', ' '));
  liOk(liRes, null, '新增用户成功');
});

// 管理端用户列表（含 token 数）与歌曲、歌单列表（复用前台列表接口，此处补充管理端搜索接口）
liApp.get('/api/admin/user/list', liRequireAdmin, function (liReq, liRes) {
  const liPage = Math.max(1, parseInt(liReq.query.page) || 1);
  const liSize = Math.min(50, Math.max(1, parseInt(liReq.query.size) || 10));
  const liKw = (liReq.query.kw || '').trim();
  let liWhere = '', liParams = [];
  if (liKw) { liWhere = 'WHERE username LIKE ? OR nickname LIKE ?'; liParams = ['%' + liKw + '%', '%' + liKw + '%']; }
  const liDb = liGetDb();
  const liTotal = liDb.prepare('SELECT COUNT(*) AS c FROM li_user ' + liWhere).get(...liParams).c;
  const liList = liDb.prepare(
    'SELECT id, username, nickname, phone, role, is_vip, vip_expire, created_at FROM li_user ' + liWhere + ' ORDER BY id LIMIT ? OFFSET ?'
  ).all(...liParams, liSize, (liPage - 1) * liSize);
  liOk(liRes, { total: Number(liTotal), page: liPage, size: liSize, list: liList });
});

// 管理端歌曲列表（支持关键词搜索）
liApp.get('/api/admin/song/list', liRequireAdmin, function (liReq, liRes) {
  const liPage = Math.max(1, parseInt(liReq.query.page) || 1);
  const liSize = Math.min(50, Math.max(1, parseInt(liReq.query.size) || 10));
  const liKw = (liReq.query.kw || '').trim();
  let liWhere = '', liParams = [];
  if (liKw) { liWhere = 'WHERE s.title LIKE ? OR s.artist LIKE ?'; liParams = ['%' + liKw + '%', '%' + liKw + '%']; }
  const liDb = liGetDb();
  const liTotal = liDb.prepare('SELECT COUNT(*) AS c FROM li_song s ' + liWhere).get(...liParams).c;
  const liList = liDb.prepare(
    'SELECT s.*, p.name AS playlist_name FROM li_song s JOIN li_playlist p ON p.id = s.playlist_id ' + liWhere + ' ORDER BY s.id LIMIT ? OFFSET ?'
  ).all(...liParams, liSize, (liPage - 1) * liSize);
  liOk(liRes, { total: Number(liTotal), page: liPage, size: liSize, list: liList });
});

// 管理端歌单列表
liApp.get('/api/admin/playlist/list', liRequireAdmin, function (liReq, liRes) {
  const liPage = Math.max(1, parseInt(liReq.query.page) || 1);
  const liSize = Math.min(50, Math.max(1, parseInt(liReq.query.size) || 10));
  const liKw = (liReq.query.kw || '').trim();
  let liWhere = '', liParams = [];
  if (liKw) { liWhere = 'WHERE name LIKE ? OR category LIKE ?'; liParams = ['%' + liKw + '%', '%' + liKw + '%']; }
  const liDb = liGetDb();
  const liTotal = liDb.prepare('SELECT COUNT(*) AS c FROM li_playlist ' + liWhere).get(...liParams).c;
  const liList = liDb.prepare(
    'SELECT p.*, (SELECT COUNT(*) FROM li_song s WHERE s.playlist_id = p.id) AS song_count FROM li_playlist p ' + liWhere + ' ORDER BY p.id LIMIT ? OFFSET ?'
  ).all(...liParams, liSize, (liPage - 1) * liSize);
  liOk(liRes, { total: Number(liTotal), page: liPage, size: liSize, list: liList });
});

// 管理端评论列表：JOIN 歌名与用户昵称，支持按内容/歌名/昵称搜索
liApp.get('/api/admin/comment/list', liRequireAdmin, function (liReq, liRes) {
  const liPage = Math.max(1, parseInt(liReq.query.page) || 1);
  const liSize = Math.min(50, Math.max(1, parseInt(liReq.query.size) || 10));
  const liKw = (liReq.query.kw || '').trim();
  let liWhere = '', liParams = [];
  if (liKw) {
    liWhere = 'WHERE c.content LIKE ? OR s.title LIKE ? OR u.nickname LIKE ?';
    liParams = ['%' + liKw + '%', '%' + liKw + '%', '%' + liKw + '%'];
  }
  const liDb = liGetDb();
  const liTotal = liDb.prepare(
    'SELECT COUNT(*) AS c FROM li_comment c JOIN li_song s ON s.id = c.song_id JOIN li_user u ON u.id = c.user_id ' + liWhere
  ).get(...liParams).c;
  const liList = liDb.prepare(
    'SELECT c.*, s.title AS song_title, u.nickname AS user_nickname ' +
    'FROM li_comment c JOIN li_song s ON s.id = c.song_id JOIN li_user u ON u.id = c.user_id ' +
    liWhere + ' ORDER BY c.id DESC LIMIT ? OFFSET ?'
  ).all(...liParams, liSize, (liPage - 1) * liSize);
  liOk(liRes, { total: Number(liTotal), page: liPage, size: liSize, list: liList });
});

// 统计接口：仪表盘图表数据（真实查库，不写死）
liApp.get('/api/admin/stat/overview', liRequireAdmin, function (liReq, liRes) {
  const liDb = liGetDb();
  const liTotals = {
    song: Number(liDb.prepare('SELECT COUNT(*) AS c FROM li_song').get().c),
    playlist: Number(liDb.prepare('SELECT COUNT(*) AS c FROM li_playlist').get().c),
    user: Number(liDb.prepare('SELECT COUNT(*) AS c FROM li_user').get().c),
    plays: Number(liDb.prepare('SELECT SUM(plays) AS c FROM li_song').get().c || 0)
  };
  const liCategoryDist = liDb.prepare(
    'SELECT p.category AS name, COUNT(s.id) AS value FROM li_playlist p LEFT JOIN li_song s ON s.playlist_id = p.id GROUP BY p.id ORDER BY p.id'
  ).all().map(function (r) { return { name: r.name, value: Number(r.value) }; });
  const liTopSongs = liDb.prepare('SELECT title AS name, plays AS value FROM li_song ORDER BY plays DESC LIMIT 10')
    .all().map(function (r) { return { name: r.name, value: Number(r.value) }; });
  const liWeeklyNew = liDb.prepare(
    "SELECT DATE(created_at) AS day, COUNT(*) AS value FROM li_user WHERE DATE(created_at) >= DATE('now', '-6 days') GROUP BY DATE(created_at) ORDER BY day"
  ).all().map(function (r) { return { day: r.day, value: Number(r.value) }; });
  liOk(liRes, { totals: liTotals, categoryDist: liCategoryDist, topSongs: liTopSongs, weeklyNew: liWeeklyNew });
});

/* ================= AI 音乐助手（LLM 服务端代理，密钥不暴露前端） ================= */

liApp.post('/api/ai/chat', async function (liReq, liRes) {
  const liMessages = (liReq.body && liReq.body.messages) || [];
  if (!liMessages.length) return liFail(liRes, 400, '消息不能为空');

  const liApiKey = process.env.LI_AI_API_KEY;
  // 未配置密钥：离线演示模式，返回本地规则回复（界面与流程完整可演示）
  if (!liApiKey) {
    const liDb = liGetDb();
    const liKw = (liMessages[liMessages.length - 1].content || '').trim();
    const liHits = liDb.prepare(
      "SELECT title, artist, playlist_name FROM (SELECT s.*, p.name AS playlist_name FROM li_song s JOIN li_playlist p ON p.id = s.playlist_id) WHERE title LIKE ? OR artist LIKE ? LIMIT 3"
    ).all('%' + liKw + '%', '%' + liKw + '%');
    let liReply = '【离线演示模式】当前未配置大模型密钥（.env 中设置 LI_AI_API_KEY 后启用真实调用）。';
    if (liHits.length) {
      liReply += '为你找到与“' + liKw + '”相关的歌曲：' +
        liHits.map(function (s) { return '《' + s.title + '》-' + s.artist; }).join('、') + '，可以在搜索页收听完整歌曲。';
    } else {
      liReply += '也可以试试问我“推荐一些适合跑步的歌”或“华语新歌有哪些”。';
    }
    return liOk(liRes, { reply: liReply, mode: 'offline' });
  }

  // 真实调用大模型（OpenAI 兼容模式，服务端代理转发，密钥不暴露前端）
  // 兼容两种密钥：老版 sk-xxx 默认走 dashscope.aliyuncs.com；
  // 新版工作空间密钥 sk-ws-xxx 需在 .env 配 LI_AI_BASE_URL 为专属接入地址
  try {
    const liBaseUrl = (process.env.LI_AI_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1').replace(/\/+$/, '');
    const liResp = await fetch(liBaseUrl + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + liApiKey },
      body: JSON.stringify({
        model: process.env.LI_AI_MODEL || 'qwen-turbo',
        messages: [{ role: 'system', content: '你是咪咕音乐 App 内的 AI 音乐助手，用中文简洁回答音乐相关问题，并适当推荐歌曲。' }].concat(liMessages)
      })
    });
    const liJson = await liResp.json();
    const liReply = liJson.choices && liJson.choices[0] && liJson.choices[0].message ? liJson.choices[0].message.content : '模型暂未返回内容，请稍后再试。';
    liOk(liRes, { reply: liReply, mode: 'online' });
  } catch (liE) {
    liFail(liRes, 500, '大模型调用失败：' + liE.message);
  }
});

/* ================= 兜底 ================= */

liApp.use('/api', function (liReq, liRes) { liFail(liRes, 404, '接口不存在'); });

liApp.listen(LI_PORT, function () {
  liGetDb(); // 启动即建库 + 种子
  console.log('[li-migu] 服务已启动：http://localhost:' + LI_PORT);
  console.log('[li-migu] 后台入口：http://localhost:' + LI_PORT + '/admin/index.html（li_admin / li123456）');
});
