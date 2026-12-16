/**
 * 文件名：piao-songs-admin.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-10
 * 功能：后台歌曲管理页配置——列表/搜索/分页/增删改
 */

(async function piaoMain() {
  const piaoUser = await piaoAdminGuard();
  if (!piaoUser) return;
  piaoAdminLayout('songs.html', '歌曲管理');
  document.getElementById('piaoAdminWho').textContent = '管理员：' + piaoUser.nickname;

  // 歌单下拉选项（异步加载）
  async function piaoLoadPlaylistOptions() {
    const piaoResp = await piaoFetch('/api/playlist/list?page=1&size=50');
    return piaoResp.data.list.map(function (piaoPl) {
      return { value: piaoPl.id, label: piaoPl.name };
    });
  }

  piaoAdminTablePage({
    entityName: '歌曲',
    listApi: '/api/admin/song/list',
    addApi: '/api/admin/song/add',
    updateApi: function (piaoId) { return '/api/admin/song/' + piaoId; },
    delApi: function (piaoId) { return '/api/admin/song/' + piaoId; },
    pageSize: 8,
    columns: [
      { label: 'ID', render: function (piaoRow) { return piaoRow.id; } },
      { label: '封面', render: function (piaoRow) { return '<img class="piao-a-cover" src="' + piaoRow.cover + '" alt="cover">'; } },
      { label: '歌名', render: function (piaoRow) { return '<span class="piao-a-ellipsis">' + piaoRow.title + '</span>'; } },
      { label: '歌手', render: function (piaoRow) { return piaoRow.artist; } },
      { label: '专辑', render: function (piaoRow) { return piaoRow.album; } },
      { label: '所属歌单', render: function (piaoRow) { return '<span class="piao-a-tag">' + piaoRow.playlist_name + '</span>'; } },
      { label: '时长', render: function (piaoRow) { return piaoFormatDuration(piaoRow.duration); } },
      { label: '播放量', render: function (piaoRow) { return piaoFormatPlays(piaoRow.plays); } }
    ],
    fields: [
      { name: 'title', label: '歌名', type: 'text' },
      { name: 'artist', label: '歌手', type: 'text' },
      { name: 'album', label: '专辑', type: 'text' },
      { name: 'playlist_id', label: '所属歌单', type: 'select', optionsLoader: piaoLoadPlaylistOptions },
      { name: 'cover', label: '封面图片（可选本地 jpg/png 图片，保存时自动上传）', type: 'image', default: '../images/piao-cover-01.jpg' },
      { name: 'duration', label: '时长（秒）', type: 'number', default: 240 },
      { name: 'plays', label: '初始播放量', type: 'number', default: 0 },
      { name: 'intro', label: '歌曲简介', type: 'textarea' },
      { name: 'lyrics', label: '歌词（每行一句，演示填词）', type: 'textarea' }
    ]
  });
})();
