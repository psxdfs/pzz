/**
 * 文件名：li-songs-admin.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：后台歌曲管理页配置——列表/搜索/分页/增删改
 */

(async function liMain() {
  const liUser = await liAdminGuard();
  if (!liUser) return;
  liAdminLayout('songs.html', '歌曲管理');
  document.getElementById('liAdminWho').textContent = '管理员：' + liUser.nickname;

  // 歌单下拉选项（异步加载）
  async function liLoadPlaylistOptions() {
    const liResp = await liFetch('/api/playlist/list?page=1&size=50');
    return liResp.data.list.map(function (liPl) {
      return { value: liPl.id, label: liPl.name };
    });
  }

  liAdminTablePage({
    entityName: '歌曲',
    listApi: '/api/admin/song/list',
    addApi: '/api/admin/song/add',
    updateApi: function (liId) { return '/api/admin/song/' + liId; },
    delApi: function (liId) { return '/api/admin/song/' + liId; },
    pageSize: 8,
    columns: [
      { label: 'ID', render: function (liRow) { return liRow.id; } },
      { label: '封面', render: function (liRow) { return '<img class="li-a-cover" src="' + liRow.cover + '" alt="cover">'; } },
      { label: '歌名', render: function (liRow) { return '<span class="li-a-ellipsis">' + liRow.title + '</span>'; } },
      { label: '歌手', render: function (liRow) { return liRow.artist; } },
      { label: '专辑', render: function (liRow) { return liRow.album; } },
      { label: '所属歌单', render: function (liRow) { return '<span class="li-a-tag">' + liRow.playlist_name + '</span>'; } },
      { label: '时长', render: function (liRow) { return liFormatDuration(liRow.duration); } },
      { label: '播放量', render: function (liRow) { return liFormatPlays(liRow.plays); } }
    ],
    fields: [
      { name: 'title', label: '歌名', type: 'text' },
      { name: 'artist', label: '歌手', type: 'text' },
      { name: 'album', label: '专辑', type: 'text' },
      { name: 'playlist_id', label: '所属歌单', type: 'select', optionsLoader: liLoadPlaylistOptions },
      { name: 'cover', label: '封面路径（如 ../images/li-cover-01.svg）', type: 'text', default: '../images/li-cover-01.svg' },
      { name: 'duration', label: '时长（秒）', type: 'number', default: 240 },
      { name: 'plays', label: '初始播放量', type: 'number', default: 0 },
      { name: 'intro', label: '歌曲简介', type: 'textarea' },
      { name: 'lyrics', label: '歌词（每行一句，演示填词）', type: 'textarea' }
    ]
  });
})();
