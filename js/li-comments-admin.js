/**
 * 文件名：li-comments-admin.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-13
 * 功能：后台评论管理页配置——列表/搜索/分页/编辑/删除
 */

(async function liMain() {
  const liUser = await liAdminGuard();
  if (!liUser) return;
  liAdminLayout('comments.html', '评论管理');

  liAdminTablePage({
    entityName: '评论',
    listApi: '/api/admin/comment/list',
    updateApi: function (liId) { return '/api/admin/comment/' + liId; },
    delApi: function (liId) { return '/api/admin/comment/' + liId; },
    pageSize: 10,
    columns: [
      { label: 'ID', render: function (liRow) { return liRow.id; } },
      { label: '歌曲', render: function (liRow) { return '<span class="li-a-ellipsis">' + liRow.song_title + '</span>'; } },
      { label: '用户', render: function (liRow) { return liRow.user_nickname; } },
      { label: '评论内容', render: function (liRow) { return '<span class="li-a-ellipsis">' + liRow.content + '</span>'; } },
      { label: '点赞数', render: function (liRow) { return liRow.likes; } },
      { label: '评论时间', render: function (liRow) { return liRow.created_at; } }
    ],
    fields: [
      { name: 'content', label: '评论内容（最多 200 字）', type: 'textarea' }
    ]
  });
})();
