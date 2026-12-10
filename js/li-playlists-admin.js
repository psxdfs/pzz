/**
 * 文件名：li-playlists-admin.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：后台歌单管理页配置——列表/搜索/分页/增删改
 */

(async function liMain() {
  const liUser = await liAdminGuard();
  if (!liUser) return;
  liAdminLayout('playlists.html', '歌单管理');
  document.getElementById('liAdminWho').textContent = '管理员：' + liUser.nickname;

  liAdminTablePage({
    entityName: '歌单',
    listApi: '/api/admin/playlist/list',
    addApi: '/api/admin/playlist/add',
    updateApi: function (liId) { return '/api/admin/playlist/' + liId; },
    delApi: function (liId) { return '/api/admin/playlist/' + liId; },
    pageSize: 8,
    columns: [
      { label: 'ID', render: function (liRow) { return liRow.id; } },
      { label: '封面', render: function (liRow) { return '<img class="li-a-cover" src="' + liRow.cover + '" alt="cover">'; } },
      { label: '歌单名', render: function (liRow) { return '<span class="li-a-ellipsis">' + liRow.name + '</span>'; } },
      { label: '分类', render: function (liRow) { return '<span class="li-a-tag">' + liRow.category + '</span>'; } },
      { label: '歌曲数', render: function (liRow) { return liRow.song_count; } },
      { label: '描述', render: function (liRow) { return '<span class="li-a-ellipsis">' + liRow.description + '</span>'; } }
    ],
    fields: [
      { name: 'name', label: '歌单名称', type: 'text' },
      { name: 'category', label: '分类（如：新歌 / 热歌 / 民谣）', type: 'text' },
      { name: 'cover', label: '封面路径（如 ../images/li-pl-01.svg）', type: 'text', default: '../images/li-pl-01.svg' },
      { name: 'description', label: '歌单描述', type: 'textarea' }
    ]
  });
})();
