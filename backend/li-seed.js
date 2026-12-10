/**
 * 文件名：li-seed.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：种子数据写入——8 个歌单（咪咕风格榜单）、24 首真实热门歌曲信息、管理员与演示用户
 *       说明：歌曲/歌手/专辑名称与封面图取自公开互联网，仅用于课程学习界面还原演示
 */

function liSeed(liDb, liHashPassword) {
  const liNow = new Date().toISOString().slice(0, 19).replace('T', ' ');

  // ---------- 用户 ----------
  const liUserInsert = liDb.prepare(
    'INSERT INTO li_user (username, password, nickname, phone, avatar, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  liUserInsert.run('li_admin', liHashPassword('li123456'), '咪咕管理员', '13800000000', '../images/li-avatar.svg', 'admin', liNow);
  liUserInsert.run('li_demo', liHashPassword('li123456'), '乐享听友', '13800000001', '../images/li-avatar.svg', 'user', liNow);

  // ---------- 歌单（分类，模仿咪咕音乐榜单栏目） ----------
  const liPlaylists = [
    ['华语新歌榜', '新歌',    'li-pl-01.jpg', '每周五准时上新，抢先收听最新华语单曲。'],
    ['热歌速递榜', '热歌',    'li-pl-02.jpg', '全网播放量最高的金曲合集，越听越上头。'],
    ['经典怀旧榜', '怀旧',    'li-pl-03.jpg', '时光倒流，重温那些年单曲循环的旋律。'],
    ['电音舞曲榜', '电音',    'li-pl-04.jpg', '澎湃节拍与迷幻音色，运动派对必备。'],
    ['民谣时光榜', '民谣',    'li-pl-05.jpg', '木吉他与故事，把日子唱成诗。'],
    ['影视原声榜', '影视OST', 'li-pl-06.jpg', '大银幕与荧屏上的难忘配乐合集。'],
    ['说唱嘻哈榜', '说唱',    'li-pl-07.jpg', 'Flow 与律动的碰撞，感受街头态度。'],
    ['轻音纯音乐', '纯音乐',  'li-pl-08.jpg', '学习工作伴读曲，让心静下来的白噪音。']
  ];
  const liPlaylistInsert = liDb.prepare(
    'INSERT INTO li_playlist (name, category, cover, description, created_at) VALUES (?, ?, ?, ?, ?)'
  );
  liPlaylists.forEach(function (liRow) {
    liPlaylistInsert.run(liRow[0], liRow[1], '../images/' + liRow[2], liRow[3], liNow);
  });

  // ---------- 歌曲（真实热门歌曲信息） ----------
  // [歌名, 歌手, 专辑, 歌单id, 封面, 时长(秒), 播放量, 简介]
  const liSongs = [
    ['乌梅子酱',       '李荣浩',            '纵横四海',              1, 'li-cover-01.jpg', 236, 985012, '2023 年现象级爆款情歌，副歌旋律清新上头，全网播放量破亿。'],
    ['向云端',         '小霞 / 海洋Bo',     '向云端',                1, 'li-cover-02.jpg', 202, 764123, '治愈系热门单曲，跟随旋律一起奔向云端，感受夏日微风。'],
    ['我记得',         '赵雷',              '我记得',                1, 'li-cover-03.jpg', 288, 543210, '赵雷深情演绎的叙事民谣，讲述关于记忆与轮回的故事。'],
    ['孤勇者',         '陈奕迅',            '孤勇者',                2, 'li-cover-04.jpg', 268, 1892456, '英雄联盟动画主题曲，唱给平凡英雄的战歌，现象级国民热歌。'],
    ['起风了',         '买辣椒也用券',       '起风了',                2, 'li-cover-05.jpg', 325, 1723894, '翻唱自日本歌曲《ヤキモチ》，副歌「我曾难自拔于世界之大」传唱度极高。'],
    ['大风吹',         '王赫野 / 刘惜君',   '大风吹',                2, 'li-cover-06.jpg', 243, 1204455, '复古 Disco 风格热单，男女声对唱自带年代感氛围。'],
    ['晴天',           '周杰伦',            '叶惠美',                3, 'li-cover-07.jpg', 269, 2100450, '周杰伦经典代表作，前奏一响便回到校园时代，青春的代名词。'],
    ['童话',           '光良',              '童话',                  3, 'li-cover-08.jpg', 283, 1587412, '传唱度极高的千禧年金曲，「童话里都是骗人的」深入人心。'],
    ['后来',           '刘若英',            '我等你',                3, 'li-cover-09.jpg', 271, 1420568, '致敬《真实的故事》的翻唱经典，唱尽遗憾与成长。'],
    ['Faded',          'Alan Walker',       'Different World',       4, 'li-cover-10.jpg', 212, 1956320, '电音制作人 Alan Walker 的成名作，空灵女声与标志性电音席卷全球。'],
    ['Shape of You',   'Ed Sheeran',        '÷ (Divide)',            4, 'li-cover-11.jpg', 233, 1876540, 'Ed Sheeran 全球冠单，热带浩室节拍与洗脑旋律完美融合。'],
    ['Unity',          'TheFatRat',         'Unity',                 4, 'li-cover-12.jpg', 268, 987654, '史诗级电子音乐，常用于游戏视频 BGM，旋律热血澎湃。'],
    ['成都',           '赵雷',              '无法长大',              5, 'li-cover-13.jpg', 341, 1654320, '《歌手》舞台爆红的城市民谣，玉林路和小酒馆成为成都名片。'],
    ['南山南',         '马頔',              '南山南',                5, 'li-cover-14.jpg', 295, 1234567, '民谣圈现象级作品，海量的故事感藏在每一句歌词里。'],
    ['平凡之路',       '朴树',              '猎户星座',              5, 'li-cover-15.jpg', 296, 1543210, '韩寒电影《后会无期》主题曲，朴树复出代表作，唱尽平凡人的路。'],
    ['光年之外',       '邓紫棋',            '光年之外',              6, 'li-cover-16.jpg', 237, 1789546, '电影《太空旅客》中文主题曲，邓紫棋高音穿透力十足。'],
    ['凉凉',           '张碧晨 / 杨宗纬',   '三生三世十里桃花 电视原声带', 6, 'li-cover-17.jpg', 332, 1567890, '热播剧《三生三世十里桃花》片尾曲，古风对唱经典。'],
    ['如愿',           '王菲',              '如愿',                  6, 'li-cover-18.jpg', 275, 876543, '电影《我和我的父辈》主题推广曲，王菲空灵嗓音深情演绎家国情怀。'],
    ['野狼Disco',      '宝石Gem',           '野狼Disco',             7, 'li-cover-19.jpg', 264, 1678901, '2019 全网爆红神曲，东北蒸汽波画风自带魔性律动。'],
    ['华夏',           'GAI周延',           '华夏',                  7, 'li-cover-20.jpg', 231, 765432, '中文说唱代表作品，将国风元素融入嘻哈，气势磅礴。'],
    ['兰花草',         'GAI周延',           '兰花草',                7, 'li-cover-21.jpg', 202, 654321, '改编自胡适同名诗歌，说唱与传统意象碰撞出独特韵味。'],
    ['夜的钢琴曲五',   '石进',              '夜的钢琴曲',            8, 'li-cover-22.jpg', 245, 654321, '网络时代最具影响力的原创钢琴曲之一，安静而治愈。'],
    ['River Flows in You', '李闰珉',        'First Love',            8, 'li-cover-23.jpg', 163, 543210, '韩国钢琴家 Yiruma 的代表作，温柔的旋律风靡全球。'],
    ['克罗地亚狂想曲', 'Maksim',            'The Piano Player',      8, 'li-cover-24.jpg', 216, 432109, '钢琴家马克西姆的标志性作品，战火废墟上奏响的激昂乐章。']
  ];
  const liSongInsert = liDb.prepare(
    'INSERT INTO li_song (title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  liSongs.forEach(function (liRow) {
    liSongInsert.run(liRow[0], liRow[1], liRow[2], liRow[3], '../images/' + liRow[4], liRow[5], liRow[6], liRow[7], liNow);
  });

  console.log('[li-seed] 种子数据写入完成：1 管理员 + 1 用户 + 8 歌单 + 24 歌曲（真实歌曲信息与真实封面）');
}

module.exports = { liSeed };
