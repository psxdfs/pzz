-- ============================================================
-- 咪咕音乐三级项目 数据库导出文件
-- 作者：朴哲震  学号：24001010606
-- 导出时间：2026-12-10
-- 数据库：SQLite（node:sqlite），文件 backend/piao_migu.db
-- 说明：按顺序执行本文件即可重建数据库并包含全部测试数据
-- ============================================================
PRAGMA foreign_keys = ON;

-- ---------- piao_user 建表 ----------
CREATE TABLE piao_user (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      nickname TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      avatar TEXT DEFAULT '../images/piao-avatar.svg',
      role TEXT NOT NULL DEFAULT 'user',
      is_vip INTEGER NOT NULL DEFAULT 0,  -- 会员状态 0/1
      vip_expire TEXT NOT NULL DEFAULT '',-- 会员到期日 YYYY-MM-DD
      points INTEGER NOT NULL DEFAULT 0,  -- 积分（每日签到 +5）
      sign_date TEXT NOT NULL DEFAULT '', -- 最近签到日 YYYY-MM-DD
      created_at TEXT NOT NULL
    );

-- ---------- piao_user 测试数据（6 条） ----------
INSERT INTO piao_user (id, username, password, nickname, phone, avatar, role, is_vip, vip_expire, points, sign_date, created_at) VALUES (1, 'piao_admin', 'ac0abedd240f890c122d23703bc143a0fd11b3b6bef8928440f69aff12f495f0', '咪咕管理员', '13800000000', '../images/piao-avatar.svg', 'admin', 1, '2027-12-31', 120, '', '2026-12-13 06:05:54');
INSERT INTO piao_user (id, username, password, nickname, phone, avatar, role, is_vip, vip_expire, points, sign_date, created_at) VALUES (2, 'piao_demo', 'ac0abedd240f890c122d23703bc143a0fd11b3b6bef8928440f69aff12f495f0', '乐享听友', '13800000001', '../images/piao-avatar.svg', 'user', 0, '', 40, '2026-12-13', '2026-12-13 06:05:54');
INSERT INTO piao_user (id, username, password, nickname, phone, avatar, role, is_vip, vip_expire, points, sign_date, created_at) VALUES (3, 'piao_fan1', 'ac0abedd240f890c122d23703bc143a0fd11b3b6bef8928440f69aff12f495f0', '乐享小达人', '', '../images/piao-avatar.svg', 'user', 0, '', 10, '', '2026-12-13 06:05:54');
INSERT INTO piao_user (id, username, password, nickname, phone, avatar, role, is_vip, vip_expire, points, sign_date, created_at) VALUES (4, 'piao_fan2', 'ac0abedd240f890c122d23703bc143a0fd11b3b6bef8928440f69aff12f495f0', '耳机不离身', '', '../images/piao-avatar.svg', 'user', 0, '', 15, '', '2026-12-13 06:05:54');
INSERT INTO piao_user (id, username, password, nickname, phone, avatar, role, is_vip, vip_expire, points, sign_date, created_at) VALUES (5, 'piao_fan3', 'ac0abedd240f890c122d23703bc143a0fd11b3b6bef8928440f69aff12f495f0', '深夜电台', '', '../images/piao-avatar.svg', 'user', 0, '', 20, '', '2026-12-13 06:05:54');
INSERT INTO piao_user (id, username, password, nickname, phone, avatar, role, is_vip, vip_expire, points, sign_date, created_at) VALUES (6, 'piao_fan4', 'ac0abedd240f890c122d23703bc143a0fd11b3b6bef8928440f69aff12f495f0', '音浪玩家', '', '../images/piao-avatar.svg', 'user', 0, '', 25, '', '2026-12-13 06:05:54');

-- ---------- piao_playlist 建表 ----------
CREATE TABLE piao_playlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      cover TEXT NOT NULL,
      description TEXT DEFAULT '',
      created_at TEXT NOT NULL
    );

-- ---------- piao_playlist 测试数据（8 条） ----------
INSERT INTO piao_playlist (id, name, category, cover, description, created_at) VALUES (1, '华语新歌榜', '新歌', '../images/piao-pl-01.jpg', '每周五准时上新，抢先收听最新华语单曲。', '2026-12-13 06:05:54');
INSERT INTO piao_playlist (id, name, category, cover, description, created_at) VALUES (2, '热歌速递榜', '热歌', '../images/piao-pl-02.jpg', '全网播放量最高的金曲合集，越听越上头。', '2026-12-13 06:05:54');
INSERT INTO piao_playlist (id, name, category, cover, description, created_at) VALUES (3, '经典怀旧榜', '怀旧', '../images/piao-pl-03.jpg', '时光倒流，重温那些年单曲循环的旋律。', '2026-12-13 06:05:54');
INSERT INTO piao_playlist (id, name, category, cover, description, created_at) VALUES (4, '电音舞曲榜', '电音', '../images/piao-pl-04.jpg', '澎湃节拍与迷幻音色，运动派对必备。', '2026-12-13 06:05:54');
INSERT INTO piao_playlist (id, name, category, cover, description, created_at) VALUES (5, '民谣时光榜', '民谣', '../images/piao-pl-05.jpg', '木吉他与故事，把日子唱成诗。', '2026-12-13 06:05:54');
INSERT INTO piao_playlist (id, name, category, cover, description, created_at) VALUES (6, '影视原声榜', '影视OST', '../images/piao-pl-06.jpg', '大银幕与荧屏上的难忘配乐合集。', '2026-12-13 06:05:54');
INSERT INTO piao_playlist (id, name, category, cover, description, created_at) VALUES (7, '说唱嘻哈榜', '说唱', '../images/piao-pl-07.jpg', 'Flow 与律动的碰撞，感受街头态度。', '2026-12-13 06:05:54');
INSERT INTO piao_playlist (id, name, category, cover, description, created_at) VALUES (8, '轻音纯音乐', '纯音乐', '../images/piao-pl-08.jpg', '学习工作伴读曲，让心静下来的白噪音。', '2026-12-13 06:05:54');

-- ---------- piao_song 建表 ----------
CREATE TABLE piao_song (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      artist TEXT NOT NULL,
      album TEXT DEFAULT '',
      playlist_id INTEGER NOT NULL REFERENCES piao_playlist(id),
      cover TEXT NOT NULL,
      duration INTEGER NOT NULL DEFAULT 0,
      plays INTEGER NOT NULL DEFAULT 0,
      intro TEXT DEFAULT '',
      lyrics TEXT DEFAULT '',
      vip INTEGER DEFAULT 0,              -- VIP 歌曲 0/1（非会员试听）
      created_at TEXT NOT NULL
    );

-- ---------- piao_song 测试数据（24 条） ----------
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (1, '乌梅子酱', '李荣浩', '纵横四海', 1, '../images/piao-cover-01.jpg', 236, 985012, '2023 年现象级爆款情歌，副歌旋律清新上头，全网播放量破亿。', '你浅浅的微笑 就像乌梅子酱
风轻轻拂过 五月的山岗
我背上行囊 装满了想象
只想奔向你 停靠的地方
甜甜的时光 慢慢地拉长
心跳的频率 和你一个样
乌梅子酱 藏进了我口袋
和你有关的 都值得收藏', 1, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (2, '向云端', '小霞 / 海洋Bo', '向云端', 1, '../images/piao-cover-02.jpg', 202, 764123, '治愈系热门单曲，跟随旋律一起奔向云端，感受夏日微风。', '向云端 山那边 海里面
真实的我在于每一个瞬间
风穿过指尖 吹散了昨天
所有的烦恼 都飘向天边
云朵的形状 像你的笑脸
路上的少年 别怕路太远
向着光奔跑 就会有终点', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (3, '我记得', '赵雷', '我记得', 1, '../images/piao-cover-03.jpg', 288, 543210, '赵雷深情演绎的叙事民谣，讲述关于记忆与轮回的故事。', '我记得这一切 在很远的地方
我带着身体 走进新的时光
前世的水面 映出旧的模样
我一次一次 把你放心上
路过的风景 都像是故乡
如果再相遇 请你别慌张
我记得你 也记得那束光', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (4, '孤勇者', '陈奕迅', '孤勇者', 2, '../images/piao-cover-04.jpg', 268, 1892456, '英雄联盟动画主题曲，唱给平凡英雄的战歌，现象级国民热歌。', '爱你孤身走暗巷 爱你不跪的模样
爱你对峙过绝望 不肯哭一场
致那黑夜中的呜咽与怒吼
谁说站在光里的才算英雄
你的斑驳与众不同
你的沉默震耳欲聋
平凡的人 也有战场
戴着伤 也要向前闯', 1, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (5, '起风了', '买辣椒也用券', '起风了', 2, '../images/piao-cover-05.jpg', 325, 1723894, '翻唱自日本歌曲《ヤキモチ》，副歌「我曾难自拔于世界之大」传唱度极高。', '这一路上走走停停
顺着少年漂流的痕迹
我曾难自拔于世界之大
也沉溺于其中梦话
不得真假 不做挣扎 不惧笑话
起风了 带走少年的勇敢
如今的我 依然心有火焰', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (6, '大风吹', '王赫野 / 刘惜君', '大风吹', 2, '../images/piao-cover-06.jpg', 243, 1204455, '复古 Disco 风格热单，男女声对唱自带年代感氛围。', '大风吹 吹啊吹
吹散旧照片里的灰
谁的心里 没有一场雨
淋湿过青春的彩排
霓虹灯下 影子摇摆
过去的就让它过去
大风吹 吹走伤悲
明天依然值得期待', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (7, '晴天', '周杰伦', '叶惠美', 3, '../images/piao-cover-07.jpg', 269, 2100450, '周杰伦经典代表作，前奏一响便回到校园时代，青春的代名词。', '故事的小黄花 从出生那年就飘着
童年的荡秋千 随记忆一直晃到现在
刮风这天 我试过握着你手
但偏偏雨渐渐 大到我看你不见
还要多久 我才能在你身边
从前从前 有个人爱你很久
但偏偏风渐渐 把距离吹得好远', 1, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (8, '童话', '光良', '童话', 3, '../images/piao-cover-08.jpg', 283, 1587412, '传唱度极高的千禧年金曲，「童话里都是骗人的」深入人心。', '忘了有多久 再没听到你
对我说你最爱的故事
我想了很久 开始慌了
是不是我又做错了什么
你哭着对我说 童话里都是骗人的
我不可能是你的王子
也许你不会懂 从你说爱我以后
我的天空 星星都亮了', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (9, '后来', '刘若英', '我等你', 3, '../images/piao-cover-09.jpg', 271, 1420568, '致敬《真实的故事》的翻唱经典，唱尽遗憾与成长。', '后来 我总算学会了如何去爱
可惜你 早已远去消失在人海
后来终于在眼泪中明白
有些人 一旦错过就不在
栀子花白花瓣 落在我蓝色百褶裙上
那个永恒的夜晚 十七岁仲夏
你吻我的那个夜晚', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (10, 'Faded', 'Alan Walker', 'Different World', 4, '../images/piao-cover-10.jpg', 212, 1956320, '电音制作人 Alan Walker 的成名作，空灵女声与标志性电音席卷全球。', '你在灯火阑珊处熄灭
我变成失焦的光点
Under the lights where we stand
Nobody sees us at all
是我走得太远 忘了出发的起点
 Where are you now
 Atlantis 唤不回的从前
让心跳 再一次点亮世界', 1, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (11, 'Shape of You', 'Ed Sheeran', '÷ (Divide)', 4, '../images/piao-cover-11.jpg', 233, 1876540, 'Ed Sheeran 全球冠单，热带浩室节拍与洗脑旋律完美融合。', '夜色里鼓点正摇摆
I am in love with your body
每一次靠近 都像冒险
Oh I oh I oh I
酒杯碰撞出涟漪
你的舞步让我着迷
这个夜晚 别说再见
让节拍 播放到天明', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (12, 'Unity', 'TheFatRat', 'Unity', 4, '../images/piao-cover-12.jpg', 268, 987654, '史诗级电子音乐，常用于游戏视频 BGM，旋律热血澎湃。', '当旋律穿过夜空
所有心跳同频震动
不同的我们 同一个梦
向着一道光 冲锋
黑夜再长 也挡不住黎明
我们一起 逆风飞行
This is unity
向着终点 永不放弃', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (13, '成都', '赵雷', '无法长大', 5, '../images/piao-cover-13.jpg', 341, 1654320, '《歌手》舞台爆红的城市民谣，玉林路和小酒馆成为成都名片。', '让我掉下眼泪的 不止昨夜的酒
让我依依不舍的 不止你的温柔
余路还要走多久 你攥着我的手
让我感到为难的 是挣扎的自由
和我在成都的街头走一走
直到所有的灯都熄灭了也不停留
你会挽着我的衣袖 我会把手揣进裤兜', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (14, '南山南', '马頔', '南山南', 5, '../images/piao-cover-14.jpg', 295, 1234567, '民谣圈现象级作品，海量的故事感藏在每一句歌词里。', '你在南方的艳阳里 大雪纷飞
我在北方的寒夜里 四季如春
如果天黑之前来得及
我要忘了你的眼睛
穷极一生 做不完一场梦
他不再和谁谈论相逢的孤岛
因为心里早已荒无人烟', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (15, '平凡之路', '朴树', '猎户星座', 5, '../images/piao-cover-15.jpg', 296, 1543210, '韩寒电影《后会无期》主题曲，朴树复出代表作，唱尽平凡人的路。', '徘徊着的 在路上的
你要走吗 via via
易碎的 骄傲着
那也曾是我的模样
我曾经跨过山和大海 也穿过人山人海
我曾经拥有着的一切 转眼都飘散如烟
我曾经失落失望失掉所有方向
直到看见平凡才是唯一的答案', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (16, '光年之外', '邓紫棋', '光年之外', 6, '../images/piao-cover-16.jpg', 237, 1789546, '电影《太空旅客》中文主题曲，邓紫棋高音穿透力十足。', '缘分让我们相遇乱世以外
命运却要我们危难中相爱
也许未来遥远在光年之外
我愿守候未知里为你等待
没想到为了你 我能疯狂到
山崩海啸 没有你根本不想逃
我的大脑早已为你着迷', 1, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (17, '凉凉', '张碧晨 / 杨宗纬', '三生三世十里桃花 电视原声带', 6, '../images/piao-cover-17.jpg', 332, 1567890, '热播剧《三生三世十里桃花》片尾曲，古风对唱经典。', '凉凉夜色为你思念成河
化作春雨滋润着一方浅墨
入梦三生三世 枕上花开几朵
不诉离殇 只把相思说
灼灼桃花 凉凉夜色
三生三世 恍若一梦
若缘分未散 来生再相逢', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (18, '如愿', '王菲', '如愿', 6, '../images/piao-cover-18.jpg', 275, 876543, '电影《我和我的父辈》主题推广曲，王菲空灵嗓音深情演绎家国情怀。', '你是遥遥的路 山野大雾里的灯
我是孩童啊 走在你的眼眸
你是明月清风 我是你照拂的梦
见与不见都一生 与你相拥
而我将爱你所爱的人间
愿你所愿的笑颜 你的手
我会变成你的模样 走你走过的路', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (19, '野狼Disco', '宝石Gem', '野狼Disco', 7, '../images/piao-cover-19.jpg', 264, 1678901, '2019 全网爆红神曲，东北蒸汽波画风自带魔性律动。', '心里的花 我想要带你回家
在那深夜酒吧 哪管它是真是假
请你尽情摇摆 忘记钟意嘅他
你是最好的人 这是最好的时代
来左边 跟我一起画个龙
在你右边 画一道彩虹
来跟我 左边 画一个恐龙', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (20, '华夏', 'GAI周延', '华夏', 7, '../images/piao-cover-20.jpg', 231, 765432, '中文说唱代表作品，将国风元素融入嘻哈，气势磅礴。', '一撇一划 写下华夏
黄皮肤的脸庞 带着不灭的光
长江黄河 是血液在流淌
五千年的骄傲 刻在我胸膛
风雨再大 也吹不弯脊梁
每一步都走得 堂堂正正
这是我的土地 我的家乡', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (21, '兰花草', 'GAI周延', '兰花草', 7, '../images/piao-cover-21.jpg', 202, 654321, '改编自胡适同名诗歌，说唱与传统意象碰撞出独特韵味。', '我从山中来 带着兰花草
种在小园中 盼望花开早
一日看三回 看得花时过
兰花却依然 苞也无一个
风格命不动 如山的年头
野火烧不尽 心里的火种
花开时节 我自向阳而歌', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (22, 'Flower Dance', 'DJ OKAWARI', 'Kaleidoscope', 8, '../images/piao-cover-22.jpg', 255, 654321, '日本制作人 DJ OKAWARI 的标志性钢琴电子曲，花瓣落键的开场riff广为流传，纯音乐经典之作。', '花瓣落在琴键的清晨
旋律开出一朵朵花
指尖绕过 春天的门
风也停下听它说话
旋转吧 跳一支舞吧
影子跟着节拍开花
花之舞 在云端落下
梦醒了 还有余温呀', 1, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (23, 'River Flows in You', '李闰珉', 'First Love', 8, '../images/piao-cover-23.jpg', 163, 543210, '韩国钢琴家 Yiruma 的代表作，温柔的旋律风靡全球。', '河水缓缓地流 像时间的温柔
经过谁的窗口 带走谁的等候
指尖落下琴键 心事有了出口
月光洒在河面 碎成点点星光
不需要言语 旋律已经足够
爱是流经你 也流经我', 0, '2026-12-13 06:05:54');
INSERT INTO piao_song (id, title, artist, album, playlist_id, cover, duration, plays, intro, lyrics, vip, created_at) VALUES (24, '克罗地亚狂想曲', 'Maksim', 'The Piano Player', 8, '../images/piao-cover-24.jpg', 216, 432109, '钢琴家马克西姆的标志性作品，战火废墟上奏响的激昂乐章。', '战火熄灭后的广场
琴声在废墟上回响
指尖跳跃 是不肯认输的光
断壁残垣 挡不住乐章
黑白琴键 旋成战场
生命以狂想 证明它顽强
只要还有琴声 就还有希望', 0, '2026-12-13 06:05:54');

