/**
 * 文件名：piao-users-admin.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-10
 * 功能：后台用户管理页配置——列表/搜索/分页/增删改
 *       新增走专用接口 /api/admin/user/add（服务端 sha256 加密密码）
 */

(async function piaoMain() {
  const piaoUser = await piaoAdminGuard();
  if (!piaoUser) return;
  piaoAdminLayout('users.html', '用户管理');
  document.getElementById('piaoAdminWho').textContent = '管理员：' + piaoUser.nickname;

  piaoAdminTablePage({
    entityName: '用户',
    listApi: '/api/admin/user/list',
    addApi: '/api/admin/user/add',
    updateApi: function (piaoId) { return '/api/admin/user/' + piaoId; },
    delApi: function (piaoId) { return '/api/admin/user/' + piaoId; },
    pageSize: 8,
    columns: [
      { label: 'ID', render: function (piaoRow) { return piaoRow.id; } },
      { label: '用户名', render: function (piaoRow) { return '<span class="piao-a-ellipsis">' + piaoRow.username + '</span>'; } },
      { label: '昵称', render: function (piaoRow) { return piaoRow.nickname; } },
      { label: '手机号', render: function (piaoRow) { return piaoRow.phone || '—'; } },
      { label: '角色', render: function (piaoRow) {
          return piaoRow.role === 'admin'
            ? '<span class="piao-a-tag">管理员</span>'
            : '<span class="piao-a-tag piao-gray">普通用户</span>';
        } },
      { label: '会员', render: function (piaoRow) {
          return piaoRow.is_vip === 1
            ? '<span class="piao-a-tag">VIP</span><small>' + (piaoRow.vip_expire || '') + '</small>'
            : '<span class="piao-a-tag piao-gray">未开通</span>';
        } },
      { label: '注册时间', render: function (piaoRow) { return piaoRow.created_at; } }
    ],
    fields: [
      { name: 'username', label: '用户名（字母开头 4-16 位）', type: 'text' },
      { name: 'password', label: '密码（仅新增时填写，6-20 位）', type: 'text' },
      { name: 'nickname', label: '昵称', type: 'text' },
      { name: 'phone', label: '手机号', type: 'text' },
      { name: 'role', label: '角色', type: 'select', optionsLoader: async function () {
          return [{ value: 'user', label: '普通用户' }, { value: 'admin', label: '管理员' }];
        } },
      { name: 'is_vip', label: '会员状态（1 开通 / 0 取消）', type: 'select', optionsLoader: async function () {
          return [{ value: 0, label: '未开通' }, { value: 1, label: 'VIP 会员' }];
        } },
      { name: 'vip_expire', label: '会员到期日（YYYY-MM-DD）', type: 'text' }
    ]
  });
})();
