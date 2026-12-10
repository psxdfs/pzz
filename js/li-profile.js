/**
 * 文件名：li-profile.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：个人中心——登录拦截（未登录跳转登录页）、用户信息接口渲染、
 *       收藏/历史统计（localStorage）、退出登录
 */

liPageInit('profile.html');

// 登录态拦截：无 token 直接跳登录页
if (!liStoreGet('token')) {
  location.replace('login.html');
}

(async function liMain() {
  // 调用用户信息接口（携带 token），失败则被 liFetch 统一拦截
  const liResp = await liFetch('/api/user/info');
  if (liResp.code !== 0) return;
  const liUser = liResp.data;

  document.getElementById('liAvatar').src = liUser.avatar;
  document.getElementById('liNickname').textContent = liUser.nickname;
  document.getElementById('liUserSub').textContent = '账号：' + liUser.username + (liUser.role === 'admin' ? ' · 管理员' : ' · 普通用户');
  if (liUser.role === 'admin') document.getElementById('liMenuAdmin').style.display = 'flex';
  document.getElementById('liLogoutBtn').style.display = 'block';

  // 收藏与播放历史统计（本地存储）
  const liFavs = liStoreGet('favs', []);
  const liHistory = liStoreGet('history', []);
  document.getElementById('liFavCount').textContent = liFavs.length + ' 个歌单';
  document.getElementById('liHistoryCount').textContent = liHistory.length + ' 首';

  // 我的收藏弹层
  document.getElementById('liMenuFav').addEventListener('click', function (liE) {
    liE.preventDefault();
    if (!liFavs.length) return liToast('暂无收藏，去歌单页收藏吧');
    liToast('已收藏 ' + liFavs.length + ' 个歌单：' + liFavs.join('、'));
  });

  // 播放历史弹层
  document.getElementById('liMenuHistory').addEventListener('click', function (liE) {
    liE.preventDefault();
    if (!liHistory.length) return liToast('暂无播放记录');
    liToast('最近播放：《' + liHistory[0].title + '》-' + liHistory[0].artist);
  });

  // 退出登录：调接口删 token，清本地存储
  document.getElementById('liLogoutBtn').addEventListener('click', async function () {
    await liFetch('/api/user/logout', { method: 'POST' });
    liStoreDel('token');
    liStoreDel('user');
    liToast('已退出登录');
    setTimeout(function () { location.href = 'login.html'; }, 600);
  });
})();
