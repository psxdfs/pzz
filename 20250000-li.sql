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

-- ---------- li_user 测试数据（2 条） ----------
INSERT INTO li_user (id, username, password, nickname, phone, avatar, role, created_at) VALUES (1, 'li_admin', 'ac0abedd240f890c122d23703bc143a0fd11b3b6bef8928440f69aff12f495f0', '咪咕管理员', '13800000000', '../images/li-avatar.svg', 'admin', '2026-12-10 06:28:29');
INSERT INTO li_user (id, username, password, nickname, phone, avatar, role, created_at) VALUES (2, 'li_demo', 'ac0abedd240f890c122d23703bc143a0fd11b3b6bef8928440f69aff12f495f0', '乐享听友', '13800000001', '../images/li-avatar.svg', 'user', '2026-12-10 06:28:29');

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
INSERT INTO li_playlist (id, name, category, cover, description, created_at) VALUES (1, '华语新歌榜', '新歌', '../images/li-pl-01.jpg', '每周五准时上新，抢先收听最新华语单曲。', '2026-12-10 06:28:29');
INSERT INTO li_playlist (id, name, category, cover, description, created_at) VALUES (2, '热歌速递榜', '热歌', '../images/li-pl-02.jpg', '全网播放量最高的金曲合集，越听越上头。', '2026-12-10 06:28:29');
INSERT INTO li_playlist (id, name, category, cover, description, created_at) VALUES (3, '经典怀旧榜', '怀旧', '../images/li-pl-03.jpg', '时光倒流，重温那些年单曲循环的旋律。', '2026-12-10 06:28:29');
INSERT INTO li_playlist (id, name, category, cover, description, created_at) VALUES (4, '电音舞曲榜', '电音', '../images/li-pl-04.jpg', '澎湃节拍与迷幻音色，运动派对必备。', '2026-12-10 06:28:29');
INSERT INTO li_playlist (id, name, category, cover, description, created_at) VALUES (5, '民谣时光榜', '民谣', '../images/li-pl-05.jpg', '木吉他与故事，把日子唱成诗。', '2026-12-10 06:28:29');
INSERT INTO li_playlist (id, name, category, cover, description, created_at) VALUES (6, '影视原声榜', '影视OST', '../images/li-pl-06.jpg', '大银幕与荧屏上的难忘配乐合集。', '2026-12-10 06:28:29');
INSERT INTO li_playlist (id, name, category, cover, description, created_at) VALUES (7, '说唱嘻哈榜', '说唱', '../images/li-pl-07.jpg', 'Flow 与律动的碰撞，感受街头态度。', '2026-12-10 06:28:29');
INSERT INTO li_playlist (id, name, category, cover, description, created_at) VALUES (8, '轻音纯音乐', '纯音乐', '../images/li-pl-08.jpg', '学习工作伴读曲，让心静下来的白噪音。', '2026-12-10 06:28:29');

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
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (1, '乌梅子酱', '李荣浩', '纵横四海', 1, '../images/li-cover-01.jpg', 236, 985012, '2023 年现象级爆款情歌，副歌旋律清新上头，全网播放量破亿。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (2, '向云端', '小霞 / 海洋Bo', '向云端', 1, '../images/li-cover-02.jpg', 202, 764123, '治愈系热门单曲，跟随旋律一起奔向云端，感受夏日微风。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (3, '我记得', '赵雷', '我记得', 1, '../images/li-cover-03.jpg', 288, 543210, '赵雷深情演绎的叙事民谣，讲述关于记忆与轮回的故事。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (4, '孤勇者', '陈奕迅', '孤勇者', 2, '../images/li-cover-04.jpg', 268, 1892456, '英雄联盟动画主题曲，唱给平凡英雄的战歌，现象级国民热歌。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (5, '起风了', '买辣椒也用券', '起风了', 2, '../images/li-cover-05.jpg', 325, 1723894, '翻唱自日本歌曲《ヤキモチ》，副歌「我曾难自拔于世界之大」传唱度极高。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (6, '大风吹', '王赫野 / 刘惜君', '大风吹', 2, '../images/li-cover-06.jpg', 243, 1204455, '复古 Disco 风格热单，男女声对唱自带年代感氛围。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (7, '晴天', '周杰伦', '叶惠美', 3, '../images/li-cover-07.jpg', 269, 2100450, '周杰伦经典代表作，前奏一响便回到校园时代，青春的代名词。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (8, '童话', '光良', '童话', 3, '../images/li-cover-08.jpg', 283, 1587412, '传唱度极高的千禧年金曲，「童话里都是骗人的」深入人心。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (9, '后来', '刘若英', '我等你', 3, '../images/li-cover-09.jpg', 271, 1420568, '致敬《真实的故事》的翻唱经典，唱尽遗憾与成长。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (10, 'Faded', 'Alan Walker', 'Different World', 4, '../images/li-cover-10.jpg', 212, 1956320, '电音制作人 Alan Walker 的成名作，空灵女声与标志性电音席卷全球。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (11, 'Shape of You', 'Ed Sheeran', '÷ (Divide)', 4, '../images/li-cover-11.jpg', 233, 1876540, 'Ed Sheeran 全球冠单，热带浩室节拍与洗脑旋律完美融合。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (12, 'Unity', 'TheFatRat', 'Unity', 4, '../images/li-cover-12.jpg', 268, 987654, '史诗级电子音乐，常用于游戏视频 BGM，旋律热血澎湃。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (13, '成都', '赵雷', '无法长大', 5, '../images/li-cover-13.jpg', 341, 1654320, '《歌手》舞台爆红的城市民谣，玉林路和小酒馆成为成都名片。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (14, '南山南', '马頔', '南山南', 5, '../images/li-cover-14.jpg', 295, 1234567, '民谣圈现象级作品，海量的故事感藏在每一句歌词里。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (15, '平凡之路', '朴树', '猎户星座', 5, '../images/li-cover-15.jpg', 296, 1543210, '韩寒电影《后会无期》主题曲，朴树复出代表作，唱尽平凡人的路。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (16, '光年之外', '邓紫棋', '光年之外', 6, '../images/li-cover-16.jpg', 237, 1789546, '电影《太空旅客》中文主题曲，邓紫棋高音穿透力十足。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (17, '凉凉', '张碧晨 / 杨宗纬', '三生三世十里桃花 电视原声带', 6, '../images/li-cover-17.jpg', 332, 1567890, '热播剧《三生三世十里桃花》片尾曲，古风对唱经典。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (18, '如愿', '王菲', '如愿', 6, '../images/li-cover-18.jpg', 275, 876543, '电影《我和我的父辈》主题推广曲，王菲空灵嗓音深情演绎家国情怀。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (19, '野狼Disco', '宝石Gem', '野狼Disco', 7, '../images/li-cover-19.jpg', 264, 1678901, '2019 全网爆红神曲，东北蒸汽波画风自带魔性律动。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (20, '华夏', 'GAI周延', '华夏', 7, '../images/li-cover-20.jpg', 231, 765432, '中文说唱代表作品，将国风元素融入嘻哈，气势磅礴。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (21, '兰花草', 'GAI周延', '兰花草', 7, '../images/li-cover-21.jpg', 202, 654321, '改编自胡适同名诗歌，说唱与传统意象碰撞出独特韵味。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (22, '夜的钢琴曲五', '石进', '夜的钢琴曲', 8, '../images/li-cover-22.jpg', 245, 654321, '网络时代最具影响力的原创钢琴曲之一，安静而治愈。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (23, 'River Flows in You', '李闰珉', 'First Love', 8, '../images/li-cover-23.jpg', 163, 543210, '韩国钢琴家 Yiruma 的代表作，温柔的旋律风靡全球。', '2026-12-10 06:28:29');
INSERT INTO li_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (24, '克罗地亚狂想曲', 'Maksim', 'The Piano Player', 8, '../images/li-cover-24.jpg', 216, 432109, '钢琴家马克西姆的标志性作品，战火废墟上奏响的激昂乐章。', '2026-12-10 06:28:29');

