/**
 * 文件名：li-users-admin.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：后台用户管理页配置——列表/搜索/分页/增删改
 *       新增走专用接口 /api/admin/user/add（服务端 sha256 加密密码）
 */

(async function liMain() {
  const liUser = await liAdminGuard();
  if (!liUser) return;
  liAdminLayout('users.html', '用户管理');
  document.getElementById('liAdminWho').textContent = '管理员：' + liUser.nickname;

  liAdminTablePage({
    entityName: '用户',
    listApi: '/api/admin/user/list',
    addApi: '/api/admin/user/add',
    updateApi: function (liId) { return '/api/admin/user/' + liId; },
    delApi: function (liId) { return '/api/admin/user/' + liId; },
    pageSize: 8,
    columns: [
      { label: 'ID', render: function (liRow) { return liRow.id; } },
      { label: '用户名', render: function (liRow) { return '<span class="li-a-ellipsis">' + liRow.username + '</span>'; } },
      { label: '昵称', render: function (liRow) { return liRow.nickname; } },
      { label: '手机号', render: function (liRow) { return liRow.phone || '—'; } },
      { label: '角色', render: function (liRow) {
          return liRow.role === 'admin'
            ? '<span class="li-a-tag">管理员</span>'
            : '<span class="li-a-tag li-gray">普通用户</span>';
        } },
      { label: '会员', render: function (liRow) {
          return liRow.is_vip === 1
            ? '<span class="li-a-tag">VIP</span><small>' + (liRow.vip_expire || '') + '</small>'
            : '<span class="li-a-tag li-gray">未开通</span>';
        } },
      { label: '注册时间', render: function (liRow) { return liRow.created_at; } }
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
