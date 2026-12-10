/**
 * 文件名：li-seed.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：种子数据写入——8 个歌单（分类）、24 首歌曲、管理员与演示用户
 */

function liSeed(liDb, liHashPassword) {
  const liNow = new Date().toISOString().slice(0, 19).replace('T', ' ');

  // ---------- 用户 ----------
  const liUserInsert = liDb.prepare(
    'INSERT INTO li_user (username, password, nickname, phone, avatar, role, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
  );
  liUserInsert.run('li_admin', liHashPassword('li123456'), '咪咕管理员', '13800000000', '../images/li-avatar.svg', 'admin', liNow);
  liUserInsert.run('li_demo', liHashPassword('li123456'), '乐享听友', '13800000001', '../images/li-avatar.svg', 'user', liNow);

  // ---------- 歌单（分类） ----------
  const liPlaylists = [
    ['华语新歌首发', '新歌',    'li-pl-01.svg', '每周五准时上新，抢先收听最新华语单曲。'],
    ['热歌金榜',     '热歌',    'li-pl-02.svg', '全网播放量最高的金曲合集，越听越上头。'],
    ['经典怀旧',     '怀旧',    'li-pl-03.svg', '时光倒流，重温那些年单曲循环的旋律。'],
    ['电音节奏',     '电音',    'li-pl-04.svg', '澎湃节拍与迷幻音色，运动派对必备。'],
    ['民谣时光',     '民谣',    'li-pl-05.svg', '木吉他与故事，把日子唱成诗。'],
    ['影视原声',     '影视OST', 'li-pl-06.svg', '大银幕与荧屏上的难忘配乐合集。'],
    ['说唱嘻哈',     '说唱',    'li-pl-07.svg', 'Flow 与律动的碰撞，感受街头态度。'],
    ['轻音纯音乐',   '纯音乐',  'li-pl-08.svg', '学习工作伴读曲，让心静下来的白噪音。']
  ];
  const liPlaylistInsert = liDb.prepare(
    'INSERT INTO li_playlist (name, category, cover, description, created_at) VALUES (?, ?, ?, ?, ?)'
  );
  liPlaylists.forEach(function (liRow) {
    liPlaylistInsert.run(liRow[0], liRow[1], '../images/' + liRow[2], liRow[3], liNow);
  });

  // ---------- 歌曲 ----------
  // [歌名, 歌手, 专辑, 歌单id, 封面, 时长(秒), 播放量, 简介]
  const liSongs = [
    ['晨光地铁站',   '陆知远',   '城市初醒',   1, 'li-cover-01.svg', 214, 98623,  '轻快的钢琴开场，描绘清晨地铁里人来人往的温暖画面。'],
    ['盛夏告白信',   '沐小橙',   '告白信',     1, 'li-cover-02.svg', 233, 156021, '毕业季的限定单曲，唱出青涩而勇敢的夏天。'],
    ['晚风邮局',     '林未眠',   '晚风邮局',   1, 'li-cover-03.svg', 247, 87340,  'City Pop 风格新单，晚风与霓虹交织的浪漫。'],
    ['热浪节拍',     'FLOW乐队', '热浪',       2, 'li-cover-04.svg', 198, 892413, '连续十周霸榜的热歌，副歌旋律极具记忆点。'],
    ['心跳同步',     '周奕辰',   '同步',       2, 'li-cover-05.svg', 221, 764529, '动感鼓点搭配抓耳合成器，榜单常客。'],
    ['路灯下的猫',   '阿喃',     '巷子里',     2, 'li-cover-06.svg', 256, 653872, '慵懒编曲与叙事歌词，播放量破百万的黑马。'],
    ['旧磁带',       '回声合唱团','旧时光',     3, 'li-cover-07.svg', 262, 441205, '复古人声与磁带底噪，一秒回到千禧年。'],
    ['黑白照片',     '苏念慈',   '记忆盒',     3, 'li-cover-08.svg', 275, 389614, '弦乐铺底深情演绎，写给逝去岁月的情书。'],
    ['午夜电台',     '老陈',     '午夜场',     3, 'li-cover-09.svg', 289, 356102, '沙哑嗓音讲述老故事，怀旧金曲代表之作。'],
    ['星轨坠落',     '星尘计划', '宇宙电台',   4, 'li-cover-10.svg', 305, 512034, 'Progressive House 大作，节拍层层推进。'],
    ['霓虹脉冲',     'DJ 沐白',  '脉冲',       4, 'li-cover-11.svg', 292, 478906, '强劲 Bass Line，健身跑步首选 BGM。'],
    ['极光舞池',     'ARIA',     '舞池极光',   4, 'li-cover-12.svg', 311, 402157, '梦幻旋律与硬核节奏的完美平衡。'],
    ['南方的信',     '程野',     '南来北往',   5, 'li-cover-13.svg', 268, 321845, '木吉他伴奏，唱给远方朋友的民谣。'],
    ['麦田风筝',     '小满',     '节气歌',     5, 'li-cover-14.svg', 241, 298340, '质朴歌词描绘田园四季，温柔治愈。'],
    ['夜车慢行',     '陈屿',     '慢行',       5, 'li-cover-15.svg', 279, 276519, '口琴与吉他交织，适合深夜独听。'],
    ['光影之约',     '声弦乐团', '电影原声带', 6, 'li-cover-16.svg', 236, 401238, '热门电影主题曲，弦乐与流行人声结合。'],
    ['长街灯火',     '歌剧方',   '剧集原声',   6, 'li-cover-17.svg', 254, 356872, '热播剧片尾曲，歌词句句戳心。'],
    ['云上之旅',     '风铃工作室','纪录片配乐', 6, 'li-cover-18.svg', 298, 210436, '纪录片配乐代表作，空灵大气。'],
    ['街头宣言',     'MC 江流',  '宣言',       7, 'li-cover-19.svg', 224, 388412, '硬核说唱代表作，Flow 变化丰富。'],
    ['盒子里的梦',   '说书人',   '梦盒子',     7, 'li-cover-20.svg', 235, 302517, '叙事型说唱，采样老唱片营造复古氛围。'],
    ['巷口篮球场',   '半打少年', '半打',       7, 'li-cover-21.svg', 218, 267183, '青春题材嘻哈单曲，律动感十足。'],
    ['雨落书页',     '白露',     '廿四节气',   8, 'li-cover-22.svg', 266, 198452, '钢琴与雨声采样，学习陪伴曲第一名。'],
    ['森林晨雾',     '聆听自然', '自然之息',   8, 'li-cover-23.svg', 342, 175029, '自然环境音与长笛结合，放松必备。'],
    ['月光海边',     '潮汐三人组','海之诗',     8, 'li-cover-24.svg', 318, 160387, '温柔吉他分解和弦，睡前必听。']
  ];
  const liSongInsert = liDb.prepare(
    'INSERT INTO li_song (title, artist, album, playlist_id, cover, duration, plays, intro, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  liSongs.forEach(function (liRow) {
    liSongInsert.run(liRow[0], liRow[1], liRow[2], liRow[3], '../images/' + liRow[4], liRow[5], liRow[6], liRow[7], liNow);
  });

  console.log('[li-seed] 种子数据写入完成：1 管理员 + 1 用户 + 8 歌单 + 24 歌曲');
}

module.exports = { liSeed };
