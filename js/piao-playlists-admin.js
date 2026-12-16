/**
 * 文件名：piao-playlists-admin.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-10
 * 功能：后台歌单管理页配置——列表/搜索/分页/增删改
 */

(async function piaoMain() {
  const piaoUser = await piaoAdminGuard();
  if (!piaoUser) return;
  piaoAdminLayout('playlists.html', '歌单管理');
  document.getElementById('piaoAdminWho').textContent = '管理员：' + piaoUser.nickname;

  piaoAdminTablePage({
    entityName: '歌单',
    listApi: '/api/admin/playlist/list',
    addApi: '/api/admin/playlist/add',
    updateApi: function (piaoId) { return '/api/admin/playlist/' + piaoId; },
    delApi: function (piaoId) { return '/api/admin/playlist/' + piaoId; },
    pageSize: 8,
    columns: [
      { label: 'ID', render: function (piaoRow) { return piaoRow.id; } },
      { label: '封面', render: function (piaoRow) { return '<img class="piao-a-cover" src="' + piaoRow.cover + '" alt="cover">'; } },
      { label: '歌单名', render: function (piaoRow) { return '<span class="piao-a-ellipsis">' + piaoRow.name + '</span>'; } },
      { label: '分类', render: function (piaoRow) { return '<span class="piao-a-tag">' + piaoRow.category + '</span>'; } },
      { label: '歌曲数', render: function (piaoRow) { return piaoRow.song_count; } },
      { label: '描述', render: function (piaoRow) { return '<span class="piao-a-ellipsis">' + piaoRow.description + '</span>'; } }
    ],
    fields: [
      { name: 'name', label: '歌单名称', type: 'text' },
      { name: 'category', label: '分类（如：新歌 / 热歌 / 民谣）', type: 'text' },
      { name: 'cover', label: '封面图片（可选本地 jpg/png 图片，保存时自动上传）', type: 'image', default: '../images/piao-pl-01.jpg' },
      { name: 'description', label: '歌单描述', type: 'textarea' }
    ]
  });
})();
