/**
 * 文件名：server.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-10
 * 功能：后端服务入口（Express），提供前台与管理端全部 RESTful 接口
 *       统一响应格式 { code, message, data }；token 鉴权；管理接口未登录返回 401
 */

const express = require('express');
const path = require('path');

// 加载 .env 配置（不依赖 dotenv：直接解析 KEY=VALUE 行，已存在的环境变量不覆盖）
(function piaoLoadEnv() {
  try {
    require('fs').readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/).forEach(function (piaoLine) {
      const piaoMatch = piaoLine.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (piaoMatch && process.env[piaoMatch[1]] === undefined) process.env[piaoMatch[1]] = piaoMatch[2];
    });
  } catch (piaoE) { /* 无 .env 时静默跳过，走离线演示模式 */ }
})();
const crypto = require('crypto');
const { piaoGetDb, piaoHashPassword } = require('./piao-db');

const piaoApp = express();
const PIAO_PORT = process.env.PIAO_PORT || 8606;

piaoApp.use(express.json());

// 图片上传：原始二进制体（在 json 解析器之后按路径挂 raw 解析）
const piaoFs = require('fs');
piaoApp.post('/api/admin/upload',
  express.raw({ type: function () { return true; }, limit: '5mb' }),
  piaoRequireAdmin,
  function (piaoReq, piaoRes) {
    const piaoMime = (piaoReq.headers['content-type'] || '').toLowerCase();
    const piaoExtMap = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
    const piaoExt = piaoExtMap[piaoMime];
    if (!piaoExt) return piaoFail(piaoRes, 400, '仅支持 jpg/png/webp/gif 图片');
    if (!piaoReq.body || !piaoReq.body.length) return piaoFail(piaoRes, 400, '未收到图片数据');
    const piaoName = 'piao-up-' + Date.now() + '-' + Math.floor(Math.random() * 1000) + '.' + piaoExt;
    piaoFs.writeFileSync(path.join(__dirname, '..', 'images', piaoName), piaoReq.body);
    piaoOk(piaoRes, { url: '../images/' + piaoName }, '上传成功');
  });
// 静态托管项目根目录（前台页面、图片等）
piaoApp.use(express.static(path.join(__dirname, '..'), {
  etag: false,
  lastModified: false,
  setHeaders: function (piaoRes) { piaoRes.setHeader('Cache-Control', 'no-cache'); } // 开发期禁缓存，改完代码刷新即生效
}));

/* ================= 公共工具 ================= */

function piaoOk(piaoRes, piaoData, piaoMessage) {
  piaoRes.json({ code: 0, message: piaoMessage || 'ok', data: piaoData === undefined ? null : piaoData });
}
function piaoFail(piaoRes, piaoCode, piaoMessage) {
  piaoRes.json({ code: piaoCode, message: piaoMessage, data: null });
}

// 解析 Authorization: Bearer xxx，校验 token，返回用户；失败返回 null
function piaoAuthUser(piaoReq) {
  const piaoAuth = piaoReq.headers.authorization || '';
  const piaoToken = piaoAuth.startsWith('Bearer ') ? piaoAuth.slice(7) : '';
  if (!piaoToken) return null;
  const piaoDb = piaoGetDb();
  const piaoRow = piaoDb.prepare(
    'SELECT u.* FROM piao_token t JOIN piao_user u ON u.id = t.user_id WHERE t.token = ?'
  ).get(piaoToken);
  return piaoRow || null;
}

// 登录态校验（前台接口用）
function piaoRequireAuth(piaoReq, piaoRes, piaoNext) {
  const piaoUser = piaoAuthUser(piaoReq);
  if (!piaoUser) return piaoFail(piaoRes, 401, '未登录或登录已过期');
  piaoReq.piaoUser = piaoUser;
  piaoNext();
}

// 后台管理鉴权：必须登录且为管理员
function piaoRequireAdmin(piaoReq, piaoRes, piaoNext) {
  const piaoUser = piaoAuthUser(piaoReq);
  if (!piaoUser) return piaoFail(piaoRes, 401, '未登录，禁止访问管理接口');
  if (piaoUser.role !== 'admin') return piaoFail(piaoRes, 403, '无管理员权限');
  piaoReq.piaoUser = piaoUser;
  piaoNext();
}

/* ================= 用户模块 ================= */

// 图形验证码：服务端生成 4 位码与 SVG 图片（高阶功能 2）
piaoApp.get('/api/user/captcha', function (piaoReq, piaoRes) {
  const piaoChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let piaoCode = '';
  for (let i = 0; i < 4; i++) piaoCode += piaoChars[crypto.randomInt(piaoChars.length)];
  const piaoId = crypto.randomUUID();
  piaoGetDb().prepare('INSERT INTO piao_captcha (id, code, created_at) VALUES (?, ?, ?)')
    .run(piaoId, piaoCode, new Date().toISOString());

  const piaoCols = ['#e84c88', '#3f6ff0', '#00b26b', '#f5a623'];
  let piaoTexts = '';
  for (let i = 0; i < 4; i++) {
    piaoTexts += `<text x="${18 + i * 26}" y="${28 + crypto.randomInt(6)}" fill="${piaoCols[i]}" ` +
      `font-size="22" font-family="Arial" font-weight="bold" transform="rotate(${crypto.randomInt(21) - 10} ${18 + i * 26} 28)">${piaoCode[i]}</text>`;
  }
  let piaoLines = '';
  for (let i = 0; i < 3; i++) {
    piaoLines += `<line x1="${crypto.randomInt(100)}" y1="${crypto.randomInt(44)}" x2="${crypto.randomInt(100)}" ` +
      `y2="${crypto.randomInt(44)}" stroke="${piaoCols[crypto.randomInt(4)]}" stroke-width="1.5" opacity="0.6"/>`;
  }
  const piaoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="110" height="44" viewBox="0 0 110 44">` +
    `<rect width="110" height="44" fill="#f4f5f7"/>${piaoLines}${piaoTexts}</svg>`;

  piaoOk(piaoRes, { captchaId: piaoId, svg: piaoSvg });
});

function piaoCheckCaptcha(piaoCaptchaId, piaoCaptchaCode) {
  if (!piaoCaptchaId || !piaoCaptchaCode) return false;
  const piaoDb = piaoGetDb();
  const piaoRow = piaoDb.prepare('SELECT code, created_at FROM piao_captcha WHERE id = ?').get(piaoCaptchaId);
  piaoDb.prepare('DELETE FROM piao_captcha WHERE id = ?').run(piaoCaptchaId); // 一次性使用
  if (!piaoRow) return false;
  if (Date.now() - new Date(piaoRow.created_at).getTime() > 10 * 60 * 1000) return false; // 10 分钟过期
  return piaoRow.code.toUpperCase() === String(piaoCaptchaCode).toUpperCase();
}

// 注册
piaoApp.post('/api/user/register', function (piaoReq, piaoRes) {
  const piaoBody = piaoReq.body || {};
  const piaoUsername = (piaoBody.username || '').trim();
  const piaoPassword = piaoBody.password || '';
  if (!/^[a-zA-Z][a-zA-Z0-9_]{3,15}$/.test(piaoUsername)) return piaoFail(piaoRes, 400, '用户名需 4-16 位，字母开头');
  if (!/^.{6,20}$/.test(piaoPassword)) return piaoFail(piaoRes, 400, '密码需 6-20 位');
  if (piaoBody.phone && !/^1[3-9]\d{9}$/.test(piaoBody.phone)) return piaoFail(piaoRes, 400, '手机号格式不正确');

  const piaoDb = piaoGetDb();
  const piaoExists = piaoDb.prepare('SELECT id FROM piao_user WHERE username = ?').get(piaoUsername);
  if (piaoExists) return piaoFail(piaoRes, 400, '用户名已存在，请更换');

  piaoDb.prepare(
    'INSERT INTO piao_user (username, password, nickname, phone, role, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(piaoUsername, piaoHashPassword(piaoPassword), piaoBody.nickname || piaoUsername, piaoBody.phone || '', 'user',
    new Date().toISOString().slice(0, 19).replace('T', ' '));
  piaoOk(piaoRes, { username: piaoUsername }, '注册成功');
});

// 登录：sha256 校验 + 图形验证码校验，成功返回 token
piaoApp.post('/api/user/login', function (piaoReq, piaoRes) {
  const piaoBody = piaoReq.body || {};
  const piaoUsername = (piaoBody.username || '').trim();
  const piaoPassword = piaoBody.password || '';
  if (!piaoCheckCaptcha(piaoBody.captchaId, piaoBody.captcha)) return piaoFail(piaoRes, 400, '图形验证码错误或已过期');

  const piaoDb = piaoGetDb();
  const piaoRow = piaoDb.prepare('SELECT * FROM piao_user WHERE username = ?').get(piaoUsername);
  if (!piaoRow || piaoRow.password !== piaoHashPassword(piaoPassword)) return piaoFail(piaoRes, 400, '用户名或密码错误');

  const piaoToken = crypto.randomBytes(24).toString('hex');
  piaoDb.prepare('INSERT INTO piao_token (token, user_id, created_at) VALUES (?, ?, ?)')
    .run(piaoToken, piaoRow.id, new Date().toISOString());
  piaoOk(piaoRes, {
    token: piaoToken,
    user: { id: piaoRow.id, username: piaoRow.username, nickname: piaoRow.nickname, avatar: piaoRow.avatar, role: piaoRow.role, is_vip: piaoRow.is_vip, vip_expire: piaoRow.vip_expire }
  }, '登录成功');
});

// 每日签到（需登录）：每天首次 +5 积分，重复签到返回当天状态
piaoApp.post('/api/user/sign', piaoRequireAuth, function (piaoReq, piaoRes) {
  const piaoToday = new Date().toISOString().slice(0, 10);
  const piaoRow = piaoReq.piaoUser;
  if (piaoRow.sign_date === piaoToday) {
    return piaoOk(piaoRes, { points: piaoRow.points, signed: true, today: piaoToday }, '今天已签到过啦');
  }
  const piaoNewPoints = piaoRow.points + 5;
  piaoGetDb().prepare('UPDATE piao_user SET points = ?, sign_date = ? WHERE id = ?')
    .run(piaoNewPoints, piaoToday, piaoRow.id);
  piaoOk(piaoRes, { points: piaoNewPoints, signed: true, today: piaoToday }, '签到成功，积分 +5');
});

// 开通/续费会员（需登录）：plan = month | quarter | year
piaoApp.post('/api/user/vip', piaoRequireAuth, function (piaoReq, piaoRes) {
  const piaoPlan = (piaoReq.body && piaoReq.body.plan) || 'month';
  const piaoDays = { month: 30, quarter: 90, year: 365 }[piaoPlan];
  if (!piaoDays) return piaoFail(piaoRes, 400, '无效的会员套餐');

  const piaoDb = piaoGetDb();
  const piaoRow = piaoReq.piaoUser;
  // 已是会员且未到期则在原到期日上顺延，否则从今天起算
  const piaoToday = new Date();
  let piaoBase = piaoToday;
  if (piaoRow.is_vip === 1 && piaoRow.vip_expire && new Date(piaoRow.vip_expire) > piaoToday) {
    piaoBase = new Date(piaoRow.vip_expire);
  }
  piaoBase.setDate(piaoBase.getDate() + piaoDays);
  const piaoExpire = piaoBase.toISOString().slice(0, 10);
  piaoDb.prepare('UPDATE piao_user SET is_vip = 1, vip_expire = ? WHERE id = ?').run(piaoExpire, piaoRow.id);

  piaoOk(piaoRes, { is_vip: 1, vip_expire: piaoExpire, plan: piaoPlan }, '会员开通成功，有效期至 ' + piaoExpire);
});

// 退出登录
piaoApp.post('/api/user/logout', piaoRequireAuth, function (piaoReq, piaoRes) {
  const piaoToken = (piaoReq.headers.authorization || '').slice(7);
  piaoGetDb().prepare('DELETE FROM piao_token WHERE token = ?').run(piaoToken);
  piaoOk(piaoRes, null, '已退出登录');
});

// 当前用户信息（需登录）
piaoApp.get('/api/user/info', piaoRequireAuth, function (piaoReq, piaoRes) {
  const piaoRow = piaoReq.piaoUser;
  piaoOk(piaoRes, { id: piaoRow.id, username: piaoRow.username, nickname: piaoRow.nickname, phone: piaoRow.phone, avatar: piaoRow.avatar, role: piaoRow.role, is_vip: piaoRow.is_vip, vip_expire: piaoRow.vip_expire, points: piaoRow.points, sign_date: piaoRow.sign_date, created_at: piaoRow.created_at });
});

/* ================= 评论模块 ================= */

// 评论分页列表（公开，按时间倒序）
piaoApp.get('/api/comment/list', function (piaoReq, piaoRes) {
  const piaoSongId = parseInt(piaoReq.query.song_id) || 0;
  if (!piaoSongId) return piaoFail(piaoRes, 400, '缺少 song_id 参数');
  const piaoPage = Math.max(1, parseInt(piaoReq.query.page) || 1);
  const piaoSize = Math.min(30, Math.max(1, parseInt(piaoReq.query.size) || 10));
  const piaoDb = piaoGetDb();
  const piaoTotal = piaoDb.prepare('SELECT COUNT(*) AS c FROM piao_comment WHERE song_id = ?').get(piaoSongId).c;
  const piaoList = piaoDb.prepare(
    'SELECT c.id, c.content, c.likes, c.created_at, u.nickname, u.avatar, u.is_vip ' +
    'FROM piao_comment c JOIN piao_user u ON u.id = c.user_id ' +
    'WHERE c.song_id = ? ORDER BY c.id DESC LIMIT ? OFFSET ?'
  ).all(piaoSongId, piaoSize, (piaoPage - 1) * piaoSize);
  piaoOk(piaoRes, { total: piaoTotal, list: piaoList });
});

// 发表评论（需登录）
piaoApp.post('/api/comment/add', piaoRequireAuth, function (piaoReq, piaoRes) {
  const piaoSongId = parseInt(piaoReq.body && piaoReq.body.song_id) || 0;
  const piaoContent = ((piaoReq.body && piaoReq.body.content) || '').trim();
  if (!piaoSongId) return piaoFail(piaoRes, 400, '缺少 song_id 参数');
  if (!piaoContent) return piaoFail(piaoRes, 400, '评论内容不能为空');
  if (piaoContent.length > 200) return piaoFail(piaoRes, 400, '评论最多 200 字');

  const piaoDb = piaoGetDb();
  const piaoSong = piaoDb.prepare('SELECT id FROM piao_song WHERE id = ?').get(piaoSongId);
  if (!piaoSong) return piaoFail(piaoRes, 404, '歌曲不存在');
  const piaoInfo = piaoDb.prepare(
    'INSERT INTO piao_comment (song_id, user_id, content, likes, created_at) VALUES (?, ?, ?, 0, ?)'
  ).run(piaoSongId, piaoReq.piaoUser.id, piaoContent, new Date().toISOString().slice(0, 19).replace('T', ' '));
  piaoOk(piaoRes, { id: Number(piaoInfo.lastInsertRowid) }, '评论发表成功');
});

// 播放量自增（前台播放歌曲时调用）
piaoApp.post('/api/song/play/:id', function (piaoReq, piaoRes) {
  const piaoId = parseInt(piaoReq.params.id) || 0;
  const piaoDb = piaoGetDb();
  const piaoRow = piaoDb.prepare('SELECT id FROM piao_song WHERE id = ?').get(piaoId);
  if (!piaoRow) return piaoFail(piaoRes, 404, '歌曲不存在');
  piaoDb.prepare('UPDATE piao_song SET plays = plays + 1 WHERE id = ?').run(piaoId);
  piaoOk(piaoRes, null, '播放量已更新');
});

// 评论点赞（公开，防刷：同一浏览器由前端 localStorage 记录已点赞 id）
piaoApp.post('/api/comment/like', function (piaoReq, piaoRes) {
  const piaoCommentId = parseInt(piaoReq.body && piaoReq.body.comment_id) || 0;
  if (!piaoCommentId) return piaoFail(piaoRes, 400, '缺少 comment_id 参数');
  const piaoDb = piaoGetDb();
  const piaoRow = piaoDb.prepare('SELECT id FROM piao_comment WHERE id = ?').get(piaoCommentId);
  if (!piaoRow) return piaoFail(piaoRes, 404, '评论不存在');
  const piaoNewLikes = piaoDb.prepare('UPDATE piao_comment SET likes = likes + 1 WHERE id = ?').run(piaoCommentId);
  const piaoLikes = piaoDb.prepare('SELECT likes FROM piao_comment WHERE id = ?').get(piaoCommentId).likes;
  piaoOk(piaoRes, { likes: piaoLikes }, '点赞成功');
});

/* ================= 歌曲模块 ================= */

// 歌曲分页列表（支持按歌单筛选、按播放量排序）
piaoApp.get('/api/song/list', function (piaoReq, piaoRes) {
  const piaoPage = Math.max(1, parseInt(piaoReq.query.page) || 1);
  const piaoSize = Math.min(50, Math.max(1, parseInt(piaoReq.query.size) || 10));
  const piaoPlaylistId = parseInt(piaoReq.query.playlist_id) || 0;
  const piaoDb = piaoGetDb();

  let piaoWhere = '', piaoParams = [];
  if (piaoPlaylistId) { piaoWhere = 'WHERE s.playlist_id = ?'; piaoParams = [piaoPlaylistId]; }
  const piaoTotal = piaoDb.prepare(`SELECT COUNT(*) AS c FROM piao_song s ${piaoWhere}`).get(...piaoParams).c;
  const piaoList = piaoDb.prepare(
    `SELECT s.*, p.name AS playlist_name, p.category FROM piao_song s
     JOIN piao_playlist p ON p.id = s.playlist_id ${piaoWhere}
     ORDER BY s.plays DESC LIMIT ? OFFSET ?`
  ).all(...piaoParams, piaoSize, (piaoPage - 1) * piaoSize);
  piaoOk(piaoRes, { total: Number(piaoTotal), page: piaoPage, size: piaoSize, list: piaoList });
});

// 歌曲详情（URL 传参 id）
piaoApp.get('/api/song/detail', function (piaoReq, piaoRes) {
  const piaoId = parseInt(piaoReq.query.id);
  if (!piaoId) return piaoFail(piaoRes, 400, '缺少歌曲 id');
  const piaoDb = piaoGetDb();
  const piaoRow = piaoDb.prepare(
    'SELECT s.*, p.name AS playlist_name, p.category FROM piao_song s JOIN piao_playlist p ON p.id = s.playlist_id WHERE s.id = ?'
  ).get(piaoId);
  if (!piaoRow) return piaoFail(piaoRes, 404, '歌曲不存在');
  // 同歌单相关推荐（排除自身）
  const piaoRelated = piaoDb.prepare(
    'SELECT id, title, artist, cover, duration, plays FROM piao_song WHERE playlist_id = ? AND id != ? ORDER BY plays DESC LIMIT 4'
  ).all(piaoRow.playlist_id, piaoId);
  piaoOk(piaoRes, Object.assign({}, piaoRow, { related: piaoRelated }));
});

// 歌曲搜索（标题/歌手关键词）
piaoApp.get('/api/song/search', function (piaoReq, piaoRes) {
  const piaoKw = (piaoReq.query.kw || '').trim();
  const piaoPage = Math.max(1, parseInt(piaoReq.query.page) || 1);
  const piaoSize = Math.min(50, Math.max(1, parseInt(piaoReq.query.size) || 10));
  if (!piaoKw) return piaoOk(piaoRes, { total: 0, page: piaoPage, size: piaoSize, list: [] });
  const piaoDb = piaoGetDb();
  const piaoLike = '%' + piaoKw + '%';
  const piaoTotal = piaoDb.prepare('SELECT COUNT(*) AS c FROM piao_song WHERE title LIKE ? OR artist LIKE ?').get(piaoLike, piaoLike).c;
  const piaoList = piaoDb.prepare(
    'SELECT s.*, p.name AS playlist_name FROM piao_song s JOIN piao_playlist p ON p.id = s.playlist_id WHERE s.title LIKE ? OR s.artist LIKE ? ORDER BY s.plays DESC LIMIT ? OFFSET ?'
  ).all(piaoLike, piaoLike, piaoSize, (piaoPage - 1) * piaoSize);
  piaoOk(piaoRes, { total: Number(piaoTotal), page: piaoPage, size: piaoSize, list: piaoList });
});

/* ================= 歌单模块 ================= */

// 歌单分页列表（支持分类筛选）
piaoApp.get('/api/playlist/list', function (piaoReq, piaoRes) {
  const piaoPage = Math.max(1, parseInt(piaoReq.query.page) || 1);
  const piaoSize = Math.min(50, Math.max(1, parseInt(piaoReq.query.size) || 12));
  const piaoCategory = (piaoReq.query.category || '').trim();
  const piaoDb = piaoGetDb();

  let piaoWhere = '', piaoParams = [];
  if (piaoCategory && piaoCategory !== '全部') { piaoWhere = 'WHERE category = ?'; piaoParams = [piaoCategory]; }
  const piaoTotal = piaoDb.prepare(`SELECT COUNT(*) AS c FROM piao_playlist ${piaoWhere}`).get(...piaoParams).c;
  const piaoList = piaoDb.prepare(
    `SELECT p.*, (SELECT COUNT(*) FROM piao_song s WHERE s.playlist_id = p.id) AS song_count
     FROM piao_playlist p ${piaoWhere} ORDER BY p.id LIMIT ? OFFSET ?`
  ).all(...piaoParams, piaoSize, (piaoPage - 1) * piaoSize);
  const piaoCategories = piaoDb.prepare('SELECT DISTINCT category FROM piao_playlist').all().map(function (r) { return r.category; });
  piaoOk(piaoRes, { total: Number(piaoTotal), page: piaoPage, size: piaoSize, categories: piaoCategories, list: piaoList });
});

// 歌单详情 + 歌单内歌曲
piaoApp.get('/api/playlist/detail', function (piaoReq, piaoRes) {
  const piaoId = parseInt(piaoReq.query.id);
  if (!piaoId) return piaoFail(piaoRes, 400, '缺少歌单 id');
  const piaoDb = piaoGetDb();
  const piaoRow = piaoDb.prepare(
    'SELECT p.*, (SELECT COUNT(*) FROM piao_song s WHERE s.playlist_id = p.id) AS song_count FROM piao_playlist p WHERE p.id = ?'
  ).get(piaoId);
  if (!piaoRow) return piaoFail(piaoRes, 404, '歌单不存在');
  const piaoSongs = piaoDb.prepare(
    'SELECT id, title, artist, album, cover, duration, plays FROM piao_song WHERE playlist_id = ? ORDER BY plays DESC'
  ).all(piaoId);
  piaoOk(piaoRes, Object.assign({}, piaoRow, { songs: piaoSongs }));
});

/* ================= 管理端模块（需登录 + 管理员） ================= */

// 统一实体 CRUD 生成器：歌曲 / 歌单 / 用户
function piaoAdminRoutes(piaoBase, piaoTable, piaoFields) {
  // 新增
  piaoApp.post('/api/admin/' + piaoBase + '/add', piaoRequireAdmin, function (piaoReq, piaoRes) {
    const piaoBody = piaoReq.body || {};
    const piaoVals = piaoFields.map(function (piaoF) { return piaoBody[piaoF] !== undefined ? piaoBody[piaoF] : ''; });
    let piaoCols = piaoFields.slice();

    // 自动补齐表内非空字段：创建时间；用户表还需密码（sha256）与默认头像
    const piaoNow = new Date().toISOString().slice(0, 19).replace('T', ' ');
    if (piaoTable === 'piao_playlist' || piaoTable === 'piao_song' || piaoTable === 'piao_user') {
      piaoCols.push('created_at'); piaoVals.push(piaoNow);
    }
    if (piaoTable === 'piao_user') {
      piaoCols.push('password'); piaoVals.push(piaoHashPassword(piaoBody.password || '123456'));
      piaoCols.push('avatar'); piaoVals.push('../images/piao-avatar.svg');
    }
    try {
      piaoGetDb().prepare(
        'INSERT INTO ' + piaoTable + ' (' + piaoCols.join(',') + ') VALUES (' + piaoCols.map(function () { return '?'; }).join(',') + ')'
      ).run(...piaoVals);
    } catch (piaoE) {
      if (String(piaoE.message).indexOf('UNIQUE') !== -1) return piaoFail(piaoRes, 400, '保存失败：用户名已存在');
      return piaoFail(piaoRes, 400, '保存失败：数据校验未通过');
    }
    piaoOk(piaoRes, null, '新增成功');
  });

  // 修改
  piaoApp.put('/api/admin/' + piaoBase + '/:id', piaoRequireAdmin, function (piaoReq, piaoRes) {
    const piaoBody = piaoReq.body || {};
    const piaoSets = [], piaoVals = [];
    piaoFields.forEach(function (piaoF) {
      if (piaoBody[piaoF] !== undefined) { piaoSets.push(piaoF + ' = ?'); piaoVals.push(piaoBody[piaoF]); }
    });
    if (!piaoSets.length) return piaoFail(piaoRes, 400, '没有需要修改的字段');
    piaoVals.push(piaoReq.params.id);
    piaoGetDb().prepare('UPDATE ' + piaoTable + ' SET ' + piaoSets.join(',') + ' WHERE id = ?').run(...piaoVals);
    piaoOk(piaoRes, null, '修改成功');
  });

  // 删除
  piaoApp.delete('/api/admin/' + piaoBase + '/:id', piaoRequireAdmin, function (piaoReq, piaoRes) {
    try {
      piaoGetDb().prepare('DELETE FROM ' + piaoTable + ' WHERE id = ?').run(piaoReq.params.id);
      piaoOk(piaoRes, null, '删除成功');
    } catch (piaoE) {
      piaoFail(piaoRes, 400, '删除失败：该记录被其他数据引用');
    }
  });
}

piaoAdminRoutes('song', 'piao_song', ['title', 'artist', 'album', 'playlist_id', 'cover', 'duration', 'plays', 'intro']);
piaoAdminRoutes('playlist', 'piao_playlist', ['name', 'category', 'cover', 'description']);
piaoAdminRoutes('user', 'piao_user', ['username', 'nickname', 'phone', 'role', 'is_vip', 'vip_expire']);
piaoAdminRoutes('comment', 'piao_comment', ['song_id', 'user_id', 'content']);

// 管理端新增用户：需提供密码并加密存储（通用 CRUD 不含密码字段，单独实现）
piaoApp.post('/api/admin/user/add', piaoRequireAdmin, function (piaoReq, piaoRes) {
  const piaoBody = piaoReq.body || {};
  const piaoUsername = (piaoBody.username || '').trim();
  const piaoPassword = piaoBody.password || '';
  if (!/^[a-zA-Z][a-zA-Z0-9_]{3,15}$/.test(piaoUsername)) return piaoFail(piaoRes, 400, '用户名需 4-16 位，字母开头');
  if (!/^.{6,20}$/.test(piaoPassword)) return piaoFail(piaoRes, 400, '密码需 6-20 位');
  const piaoDb = piaoGetDb();
  const piaoExists = piaoDb.prepare('SELECT id FROM piao_user WHERE username = ?').get(piaoUsername);
  if (piaoExists) return piaoFail(piaoRes, 400, '用户名已存在');
  piaoDb.prepare(
    'INSERT INTO piao_user (username, password, nickname, phone, role, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(piaoUsername, piaoHashPassword(piaoPassword), piaoBody.nickname || piaoUsername, piaoBody.phone || '',
    piaoBody.role === 'admin' ? 'admin' : 'user', new Date().toISOString().slice(0, 19).replace('T', ' '));
  piaoOk(piaoRes, null, '新增用户成功');
});

// 管理端用户列表（含 token 数）与歌曲、歌单列表（复用前台列表接口，此处补充管理端搜索接口）
piaoApp.get('/api/admin/user/list', piaoRequireAdmin, function (piaoReq, piaoRes) {
  const piaoPage = Math.max(1, parseInt(piaoReq.query.page) || 1);
  const piaoSize = Math.min(50, Math.max(1, parseInt(piaoReq.query.size) || 10));
  const piaoKw = (piaoReq.query.kw || '').trim();
  let piaoWhere = '', piaoParams = [];
  if (piaoKw) { piaoWhere = 'WHERE username LIKE ? OR nickname LIKE ?'; piaoParams = ['%' + piaoKw + '%', '%' + piaoKw + '%']; }
  const piaoDb = piaoGetDb();
  const piaoTotal = piaoDb.prepare('SELECT COUNT(*) AS c FROM piao_user ' + piaoWhere).get(...piaoParams).c;
  const piaoList = piaoDb.prepare(
    'SELECT id, username, nickname, phone, role, is_vip, vip_expire, created_at FROM piao_user ' + piaoWhere + ' ORDER BY id LIMIT ? OFFSET ?'
  ).all(...piaoParams, piaoSize, (piaoPage - 1) * piaoSize);
  piaoOk(piaoRes, { total: Number(piaoTotal), page: piaoPage, size: piaoSize, list: piaoList });
});

// 管理端歌曲列表（支持关键词搜索）
piaoApp.get('/api/admin/song/list', piaoRequireAdmin, function (piaoReq, piaoRes) {
  const piaoPage = Math.max(1, parseInt(piaoReq.query.page) || 1);
  const piaoSize = Math.min(50, Math.max(1, parseInt(piaoReq.query.size) || 10));
  const piaoKw = (piaoReq.query.kw || '').trim();
  let piaoWhere = '', piaoParams = [];
  if (piaoKw) { piaoWhere = 'WHERE s.title LIKE ? OR s.artist LIKE ?'; piaoParams = ['%' + piaoKw + '%', '%' + piaoKw + '%']; }
  const piaoDb = piaoGetDb();
  const piaoTotal = piaoDb.prepare('SELECT COUNT(*) AS c FROM piao_song s ' + piaoWhere).get(...piaoParams).c;
  const piaoList = piaoDb.prepare(
    'SELECT s.*, p.name AS playlist_name FROM piao_song s JOIN piao_playlist p ON p.id = s.playlist_id ' + piaoWhere + ' ORDER BY s.id LIMIT ? OFFSET ?'
  ).all(...piaoParams, piaoSize, (piaoPage - 1) * piaoSize);
  piaoOk(piaoRes, { total: Number(piaoTotal), page: piaoPage, size: piaoSize, list: piaoList });
});

// 管理端歌单列表
piaoApp.get('/api/admin/playlist/list', piaoRequireAdmin, function (piaoReq, piaoRes) {
  const piaoPage = Math.max(1, parseInt(piaoReq.query.page) || 1);
  const piaoSize = Math.min(50, Math.max(1, parseInt(piaoReq.query.size) || 10));
  const piaoKw = (piaoReq.query.kw || '').trim();
  let piaoWhere = '', piaoParams = [];
  if (piaoKw) { piaoWhere = 'WHERE name LIKE ? OR category LIKE ?'; piaoParams = ['%' + piaoKw + '%', '%' + piaoKw + '%']; }
  const piaoDb = piaoGetDb();
  const piaoTotal = piaoDb.prepare('SELECT COUNT(*) AS c FROM piao_playlist ' + piaoWhere).get(...piaoParams).c;
  const piaoList = piaoDb.prepare(
    'SELECT p.*, (SELECT COUNT(*) FROM piao_song s WHERE s.playlist_id = p.id) AS song_count FROM piao_playlist p ' + piaoWhere + ' ORDER BY p.id LIMIT ? OFFSET ?'
  ).all(...piaoParams, piaoSize, (piaoPage - 1) * piaoSize);
  piaoOk(piaoRes, { total: Number(piaoTotal), page: piaoPage, size: piaoSize, list: piaoList });
});

// 管理端评论列表：JOIN 歌名与用户昵称，支持按内容/歌名/昵称搜索
piaoApp.get('/api/admin/comment/list', piaoRequireAdmin, function (piaoReq, piaoRes) {
  const piaoPage = Math.max(1, parseInt(piaoReq.query.page) || 1);
  const piaoSize = Math.min(50, Math.max(1, parseInt(piaoReq.query.size) || 10));
  const piaoKw = (piaoReq.query.kw || '').trim();
  let piaoWhere = '', piaoParams = [];
  if (piaoKw) {
    piaoWhere = 'WHERE c.content LIKE ? OR s.title LIKE ? OR u.nickname LIKE ?';
    piaoParams = ['%' + piaoKw + '%', '%' + piaoKw + '%', '%' + piaoKw + '%'];
  }
  const piaoDb = piaoGetDb();
  const piaoTotal = piaoDb.prepare(
    'SELECT COUNT(*) AS c FROM piao_comment c JOIN piao_song s ON s.id = c.song_id JOIN piao_user u ON u.id = c.user_id ' + piaoWhere
  ).get(...piaoParams).c;
  const piaoList = piaoDb.prepare(
    'SELECT c.*, s.title AS song_title, u.nickname AS user_nickname ' +
    'FROM piao_comment c JOIN piao_song s ON s.id = c.song_id JOIN piao_user u ON u.id = c.user_id ' +
    piaoWhere + ' ORDER BY c.id DESC LIMIT ? OFFSET ?'
  ).all(...piaoParams, piaoSize, (piaoPage - 1) * piaoSize);
  piaoOk(piaoRes, { total: Number(piaoTotal), page: piaoPage, size: piaoSize, list: piaoList });
});

// 统计接口：仪表盘图表数据（真实查库，不写死）
piaoApp.get('/api/admin/stat/overview', piaoRequireAdmin, function (piaoReq, piaoRes) {
  const piaoDb = piaoGetDb();
  const piaoTotals = {
    song: Number(piaoDb.prepare('SELECT COUNT(*) AS c FROM piao_song').get().c),
    playlist: Number(piaoDb.prepare('SELECT COUNT(*) AS c FROM piao_playlist').get().c),
    user: Number(piaoDb.prepare('SELECT COUNT(*) AS c FROM piao_user').get().c),
    plays: Number(piaoDb.prepare('SELECT SUM(plays) AS c FROM piao_song').get().c || 0)
  };
  const piaoCategoryDist = piaoDb.prepare(
    'SELECT p.category AS name, COUNT(s.id) AS value FROM piao_playlist p LEFT JOIN piao_song s ON s.playlist_id = p.id GROUP BY p.id ORDER BY p.id'
  ).all().map(function (r) { return { name: r.name, value: Number(r.value) }; });
  const piaoTopSongs = piaoDb.prepare('SELECT title AS name, plays AS value FROM piao_song ORDER BY plays DESC LIMIT 10')
    .all().map(function (r) { return { name: r.name, value: Number(r.value) }; });
  const piaoWeeklyNew = piaoDb.prepare(
    "SELECT DATE(created_at) AS day, COUNT(*) AS value FROM piao_user WHERE DATE(created_at) >= DATE('now', '-6 days') GROUP BY DATE(created_at) ORDER BY day"
  ).all().map(function (r) { return { day: r.day, value: Number(r.value) }; });
  piaoOk(piaoRes, { totals: piaoTotals, categoryDist: piaoCategoryDist, topSongs: piaoTopSongs, weeklyNew: piaoWeeklyNew });
});

/* ================= AI 音乐助手（LLM 服务端代理，密钥不暴露前端） ================= */

piaoApp.post('/api/ai/chat', async function (piaoReq, piaoRes) {
  const piaoMessages = (piaoReq.body && piaoReq.body.messages) || [];
  if (!piaoMessages.length) return piaoFail(piaoRes, 400, '消息不能为空');

  const piaoApiKey = process.env.LI_AI_API_KEY;
  // 未配置密钥：离线演示模式，返回本地规则回复（界面与流程完整可演示）
  if (!piaoApiKey) {
    const piaoDb = piaoGetDb();
    const piaoKw = (piaoMessages[piaoMessages.length - 1].content || '').trim();
    const piaoHits = piaoDb.prepare(
      "SELECT title, artist, playlist_name FROM (SELECT s.*, p.name AS playlist_name FROM piao_song s JOIN piao_playlist p ON p.id = s.playlist_id) WHERE title LIKE ? OR artist LIKE ? LIMIT 3"
    ).all('%' + piaoKw + '%', '%' + piaoKw + '%');
    let piaoReply = '【离线演示模式】当前未配置大模型密钥（.env 中设置 LI_AI_API_KEY 后启用真实调用）。';
    if (piaoHits.length) {
      piaoReply += '为你找到与“' + piaoKw + '”相关的歌曲：' +
        piaoHits.map(function (s) { return '《' + s.title + '》-' + s.artist; }).join('、') + '，可以在搜索页收听完整歌曲。';
    } else {
      piaoReply += '也可以试试问我“推荐一些适合跑步的歌”或“华语新歌有哪些”。';
    }
    return piaoOk(piaoRes, { reply: piaoReply, mode: 'offline' });
  }

  // 真实调用大模型（OpenAI 兼容模式，服务端代理转发，密钥不暴露前端）
  // 兼容两种密钥：老版 sk-xxx 默认走 dashscope.aliyuncs.com；
  // 新版工作空间密钥 sk-ws-xxx 需在 .env 配 LI_AI_BASE_URL 为专属接入地址
  try {
    const piaoBaseUrl = (process.env.LI_AI_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1').replace(/\/+$/, '');
    const piaoResp = await fetch(piaoBaseUrl + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + piaoApiKey },
      body: JSON.stringify({
        model: process.env.LI_AI_MODEL || 'qwen-turbo',
        messages: [{ role: 'system', content: '你是咪咕音乐 App 内的 AI 音乐助手，用中文简洁回答音乐相关问题，并适当推荐歌曲。' }].concat(piaoMessages)
      })
    });
    const piaoJson = await piaoResp.json();
    const piaoReply = piaoJson.choices && piaoJson.choices[0] && piaoJson.choices[0].message ? piaoJson.choices[0].message.content : '模型暂未返回内容，请稍后再试。';
    piaoOk(piaoRes, { reply: piaoReply, mode: 'online' });
  } catch (piaoE) {
    piaoFail(piaoRes, 500, '大模型调用失败：' + piaoE.message);
  }
});

/* ================= 兜底 ================= */

piaoApp.use('/api', function (piaoReq, piaoRes) { piaoFail(piaoRes, 404, '接口不存在'); });

piaoApp.listen(PIAO_PORT, function () {
  piaoGetDb(); // 启动即建库 + 种子
  console.log('[piao-migu] 服务已启动：http://localhost:' + PIAO_PORT);
  console.log('[piao-migu] 后台入口：http://localhost:' + PIAO_PORT + '/admin/index.html（piao_admin / piao123456）');
});
