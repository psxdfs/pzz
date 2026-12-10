-- ============================================================
-- 咪咕音乐三级项目 数据库导出文件
-- 作者：li  学号：20250000
-- 导出时间：2026-12-10
-- 数据库：SQLite（node:sqlite），文件 backend/li_migu.db
-- 说明：按顺序执行本文件即可重建数据库并包含全部测试数据
-- ============================================================
PRAGMA foreign_keys = ON;

-- ---------- li_user 建表 ----------
CREATE TABLE li_user (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      nickname TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      avatar TEXT DEFAULT '../images/li-avatar.svg',
      role TEXT NOT NULL DEFAULT 'user',
      created_at TEXT NOT NULL
    );

-- ---------- li_user 测试数据（4 条） ----------
INSERT INTO li_user (id, username, password, nickname, phone, avatar, role, created_at) VALUES (1, 'li_admin', 'ac0abedd240f890c122d23703bc143a0fd11b3b6bef8928440f69aff12f495f0', '咪咕管理员', '13800000000', '../images/li-avatar.svg', 'admin', '2026-12-10 05:34:50');
INSERT INTO li_user (id, username, password, nickname, phone, avatar, role, created_at) VALUES (2, 'li_demo', 'ac0abedd240f890c122d23703bc143a0fd11b3b6bef8928440f69aff12f495f0', '乐享听友', '13800000001', '../images/li-avatar.svg', 'user', '2026-12-10 05:34:50');
INSERT INTO li_user (id, username, password, nickname, phone, avatar, role, created_at) VALUES (3, 'li_test1', 'a27f32771ec5fc0bd08b5e7e23163ba941462225a335be02f0fa1ce63d174519', 'test', '', '../images/li-avatar.svg', 'user', '2026-12-10 05:35:13');
INSERT INTO li_user (id, username, password, nickname, phone, avatar, role, created_at) VALUES (4, 'li_brow1', '8028b716ced34b0cf975c553fb23316a95cf8d15e1eba176e96ccf296a276385', '浏览器测试', '', '../images/li-avatar.svg', 'user', '2026-12-10 05:47:05');

-- ---------- li_playlist 建表 ----------
CREATE TABLE li_playlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      cover TEXT NOT NULL,
      description TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

-- ---------- li_playlist 测试数据（8 条） ----------
INSERT INTO li_playlist (id, name, category, cover, description, created_at) VALUES (1, '华语新歌首发', '新歌', '../images/li-pl-01.svg', '每周五准时上新，抢先收听最新华语单曲。', '2026-12-10 05:34:50');
INSERT INTO li_playlist (id, name, category, cover, description, created_at) VALUES (2, '热歌金榜', '热歌', '../images/li-pl-02.svg', '全网播放量最高的金曲合集，越听越上头。', '2026-12-10 05:34:50');
INSERT INTO li_playlist (id, name, category, cover, description, created_at) VALUES (3, '经典怀旧', '怀旧', '../images/li-pl-03.svg', '时光倒流，重温那些年单曲循环的旋律。', '2026-12-10 05:34:50');
INSERT INTO li_playlist (id, name, category, cover, description, created_at) VALUES (4, '电音节奏', '电音', '../images/li-pl-04.svg', '澎湃节拍与迷幻音色，运动派对必备。', '2026-12-10 05:34:50');
INSERT INTO li_playlist (id, name, category, cover, description, created_at) VALUES (5, '民谣时光', '民谣', '../images/li-pl-05.svg', '木吉他与故事，把日子唱成诗。', '2026-12-10 05:34:50');
INSERT INTO li_playlist (id, name, category, cover, description, created_at) VALUES (6, '影视原声', '影视OST', '../images/li-pl-06.svg', '大银幕与荧屏上的难忘配乐合集。', '2026-12-10 05:34:50');
INSERT INTO li_playlist (id, name, category, cover, description, created_at) VALUES (7, '说唱嘻哈', '说唱', '../images/li-pl-07.svg', 'Flow 与律动的碰撞，感受街头态度。', '2026-12-10 05:34:50');
INSERT INTO li_playlist (id, name, category, cover, description, created_at) VALUES (8, '轻音纯音乐', '纯音乐', '../images/li-pl-08.svg', '学习工作伴读曲，让心静下来的白噪音。', '2026-12-10 05:34:50');

-- ---------- li_song 建表 ----------
CREATE TABLE li_song (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      album TEXT DEFAULT '',
      playlist_id INTEGER NOT NULL REFERENCES li_playlist(id),
      cover TEXT NOT NULL,
      duration INTEGER NOT NULL DEFAULT 0,
      plays INTEGER NOT NULL DEFAULT 0,
      intro TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

-- ---------- li_song 测试数据（24 条） ----------
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (1, '晨光地铁站', '陆知远', '城市初醒', 1, '../images/li-cover-01.svg', 214, 98623, '轻快的钢琴开场，描绘清晨地铁里人来人往的温暖画面。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (2, '盛夏告白信', '沐小橙', '告白信', 1, '../images/li-cover-02.svg', 233, 156021, '毕业季的限定单曲，唱出青涩而勇敢的夏天。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (3, '晚风邮局', '林未眠', '晚风邮局', 1, '../images/li-cover-03.svg', 247, 87340, 'City Pop 风格新单，晚风与霓虹交织的浪漫。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (4, '热浪节拍', 'FLOW乐队', '热浪', 2, '../images/li-cover-04.svg', 198, 892413, '连续十周霸榜的热歌，副歌旋律极具记忆点。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (5, '心跳同步', '周奕辰', '同步', 2, '../images/li-cover-05.svg', 221, 764529, '动感鼓点搭配抓耳合成器，榜单常客。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (6, '路灯下的猫', '阿喃', '巷子里', 2, '../images/li-cover-06.svg', 256, 653872, '慵懒编曲与叙事歌词，播放量破百万的黑马。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (7, '旧磁带', '回声合唱团', '旧时光', 3, '../images/li-cover-07.svg', 262, 441205, '复古人声与磁带底噪，一秒回到千禧年。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (8, '黑白照片', '苏念慈', '记忆盒', 3, '../images/li-cover-08.svg', 275, 389614, '弦乐铺底深情演绎，写给逝去岁月的情书。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (9, '午夜电台', '老陈', '午夜场', 3, '../images/li-cover-09.svg', 289, 356102, '沙哑嗓音讲述老故事，怀旧金曲代表之作。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (10, '星轨坠落', '星尘计划', '宇宙电台', 4, '../images/li-cover-10.svg', 305, 512034, 'Progressive House 大作，节拍层层推进。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (11, '霓虹脉冲', 'DJ 沐白', '脉冲', 4, '../images/li-cover-11.svg', 292, 478906, '强劲 Bass Line，健身跑步首选 BGM。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (12, '极光舞池', 'ARIA', '舞池极光', 4, '../images/li-cover-12.svg', 311, 402157, '梦幻旋律与硬核节奏的完美平衡。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (13, '南方的信', '程野', '南来北往', 5, '../images/li-cover-13.svg', 268, 321845, '木吉他伴奏，唱给远方朋友的民谣。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (14, '麦田风筝', '小满', '节气歌', 5, '../images/li-cover-14.svg', 241, 298340, '质朴歌词描绘田园四季，温柔治愈。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (15, '夜车慢行', '陈屿', '慢行', 5, '../images/li-cover-15.svg', 279, 276519, '口琴与吉他交织，适合深夜独听。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (16, '光影之约', '声弦乐团', '电影原声带', 6, '../images/li-cover-16.svg', 236, 401238, '热门电影主题曲，弦乐与流行人声结合。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (17, '长街灯火', '歌剧方', '剧集原声', 6, '../images/li-cover-17.svg', 254, 356872, '热播剧片尾曲，歌词句句戳心。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (18, '云上之旅', '风铃工作室', '纪录片配乐', 6, '../images/li-cover-18.svg', 298, 210436, '纪录片配乐代表作，空灵大气。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (19, '街头宣言', 'MC 江流', '宣言', 7, '../images/li-cover-19.svg', 224, 388412, '硬核说唱代表作，Flow 变化丰富。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (20, '盒子里的梦', '说书人', '梦盒子', 7, '../images/li-cover-20.svg', 235, 302517, '叙事型说唱，采样老唱片营造复古氛围。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (21, '巷口篮球场', '半打少年', '半打', 7, '../images/li-cover-21.svg', 218, 267183, '青春题材嘻哈单曲，律动感十足。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (22, '雨落书页', '白露', '廿四节气', 8, '../images/li-cover-22.svg', 266, 198452, '钢琴与雨声采样，学习陪伴曲第一名。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (23, '森林晨雾', '聆听自然', '自然之息', 8, '../images/li-cover-23.svg', 342, 175029, '自然环境音与长笛结合，放松必备。', '2026-12-10 05:34:50');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (24, '月光海边', '潮汐三人组', '海之诗', 8, '../images/li-cover-24.svg', 318, 160387, '温柔吉他分解和弦，睡前必听。', '2026-12-10 05:34:50');

