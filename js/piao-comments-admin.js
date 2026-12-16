/**
 * 文件名：piao-comments-admin.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-13
 * 功能：后台评论管理页配置——列表/搜索/分页/编辑/删除
 */

(async function piaoMain() {
  const piaoUser = await piaoAdminGuard();
  if (!piaoUser) return;
  piaoAdminLayout('comments.html', '评论管理');

  piaoAdminTablePage({
    entityName: '评论',
    listApi: '/api/admin/comment/list',
    updateApi: function (piaoId) { return '/api/admin/comment/' + piaoId; },
    delApi: function (piaoId) { return '/api/admin/comment/' + piaoId; },
    pageSize: 10,
    columns: [
      { label: 'ID', render: function (piaoRow) { return piaoRow.id; } },
      { label: '歌曲', render: function (piaoRow) { return '<span class="piao-a-ellipsis">' + piaoRow.song_title + '</span>'; } },
      { label: '用户', render: function (piaoRow) { return piaoRow.user_nickname; } },
      { label: '评论内容', render: function (piaoRow) { return '<span class="piao-a-ellipsis">' + piaoRow.content + '</span>'; } },
      { label: '点赞数', render: function (piaoRow) { return piaoRow.likes; } },
      { label: '评论时间', render: function (piaoRow) { return piaoRow.created_at; } }
    ],
    fields: [
      { name: 'content', label: '评论内容（最多 200 字）', type: 'textarea' }
    ]
  });
})();
