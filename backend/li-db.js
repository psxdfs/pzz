/**
 * 文件名：li-db.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：数据库初始化（node:sqlite），建表并调用 li-seed.js 写入种子数据
 */

const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const { liSeed } = require('./li-seed');

const LI_DB_PATH = path.join(__dirname, 'li_migu.db');

let liDb = null;

/**
 * 密码加密存储：sha256 + 盐值（高阶功能 1）
 */
function liHashPassword(liPassword) {
  return require('crypto').createHash('sha256').update('li_migu_salt_' + liPassword).digest('hex');
}

function liGetDb() {
  if (liDb) return liDb;

  liDb = new DatabaseSync(LI_DB_PATH);
  liDb.exec('PRAGMA foreign_keys = ON'); // 开启外键约束，删除被引用数据时接口返回失败

  liDb.exec(`
    CREATE TABLE IF NOT EXISTS li_user (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      nickname TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      avatar TEXT DEFAULT '../images/li-avatar.svg',
      role TEXT NOT NULL DEFAULT 'user',
      is_vip INTEGER NOT NULL DEFAULT 0,  -- 会员状态 0/1
      vip_expire TEXT NOT NULL DEFAULT '',-- 会员到期日 YYYY-MM-DD
      points INTEGER NOT NULL DEFAULT 0,  -- 积分（每日签到 +5）
      sign_date TEXT NOT NULL DEFAULT '', -- 最近签到日 YYYY-MM-DD
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS li_playlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      cover TEXT NOT NULL,
      description TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS li_song (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      album TEXT DEFAULT '',
      playlist_id INTEGER NOT NULL REFERENCES li_playlist(id),
      cover TEXT NOT NULL,
      duration INTEGER NOT NULL DEFAULT 0,
      plays INTEGER NOT NULL DEFAULT 0,
      intro TEXT DEFAULT '',
      lyrics TEXT DEFAULT '',
      vip INTEGER DEFAULT 0,              -- VIP 歌曲 0/1（非会员试听）
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS li_comment (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      song_id INTEGER NOT NULL REFERENCES li_song(id),
      user_id INTEGER NOT NULL REFERENCES li_user(id),
      content TEXT NOT NULL,
      likes INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS li_token (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES li_user(id),
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS li_captcha (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // 用户表为空时执行种子数据写入（保证可重复启动）
  const liUserCount = liDb.prepare('SELECT COUNT(*) AS c FROM li_user').get().c;
  if (Number(liUserCount) === 0) {
    liSeed(liDb, liHashPassword);
  }

  return liDb;
}

module.exports = { liGetDb, liHashPassword, LI_DB_PATH };
