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

  // 签到与积分（每日首次 +5）
  const liSignCard = document.getElementById('liSignCard');
  const liSignBtn = document.getElementById('liSignBtn');
  const liToday = new Date().toISOString().slice(0, 10);
  liSignCard.style.display = 'block';
  document.getElementById('liSignPoints').textContent = liUser.points;
  function liSetSignState(liSigned) {
    liSignBtn.disabled = liSigned;
    liSignBtn.textContent = liSigned ? '已签到' : '签到';
  }
  liSetSignState(liUser.sign_date === liToday);
  liSignBtn.addEventListener('click', async function () {
    const liSignResp = await liFetch('/api/user/sign', { method: 'POST', body: '{}' });
    liToast(liSignResp.message);
    if (liSignResp.code === 0) {
      document.getElementById('liSignPoints').textContent = liSignResp.data.points;
      liSetSignState(true);
    }
  });

  // 会员中心入口状态
  const liUserInfo = liStoreGet('user', null);
  if (liUserInfo && liUserInfo.is_vip === 1) {
    document.getElementById('liVipEntryTitle').innerHTML = '咪咕会员 <i class="li-vip-tag">VIP</i>';
    document.getElementById('liVipEntryDesc').textContent = '有效期至 ' + (liUserInfo.vip_expire || '') + '，到期自动顺延优惠';
  }

  // 收藏与播放历史统计（本地存储）
  const liFavs = liStoreGet('favs', []);
  const liHistory = liStoreGet('history', []);
  const liLikedSongs = liStoreGet('likedSongs', []);
  document.getElementById('liFavCount').textContent = liLikedSongs.length + ' 首歌曲';
  document.getElementById('liHistoryCount').textContent = liHistory.length + ' 首';

  // 渲染歌曲行公共函数
  function liRenderSongRows(liBox, liArr, liEmptyTip) {
    if (!liArr.length) {
      liBox.innerHTML = '<li class="li-empty">' + liEmptyTip + '</li>';
      return;
    }
    liBox.innerHTML = liArr.map(function (liSong) {
      return '<li class="li-song-row" data-id="' + liSong.id + '" data-cover="' + liSong.cover + '" data-artist="' + liSong.artist + '" data-duration="' + (liSong.duration || 200) + '">' +
        '<img src="' + liSong.cover + '" alt="' + liSong.title + '">' +
        '<div class="li-song-meta"><p>' + liSong.title + '</p><span>' + liSong.artist + '</span></div>' +
        liIcon('play').replace('<svg ', '<svg class="li-play-icon" ') +
        '</li>';
    }).join('');
  }

  // 点击行跳转歌曲详情页
  function liBindRowPlay(liBox) {
    liBox.addEventListener('click', function (liE) {
      const liRow = liE.target.closest('.li-song-row');
      if (liRow) location.href = 'song.html?id=' + liRow.dataset.id;
    });
  }

  // 我的喜欢 / 最近播放 展开/收起
  const liLikeSec = document.getElementById('liLikeSec');
  const liHisSec = document.getElementById('liHistorySec2');
  document.getElementById('liMenuFav').addEventListener('click', function (liE) {
    liE.preventDefault();
    liHisSec.style.display = 'none';
    const liShow = liLikeSec.style.display === 'none';
    liLikeSec.style.display = liShow ? 'block' : 'none';
    if (liShow) {
      liRenderSongRows(document.getElementById('liLikeList'), liLikedSongs, '还没有喜欢的歌曲，播放时点亮红心吧');
      liBindRowPlay(document.getElementById('liLikeList'));
    }
  });

  document.getElementById('liMenuHistory').addEventListener('click', function (liE) {
    liE.preventDefault();
    liLikeSec.style.display = 'none';
    const liShow = liHisSec.style.display === 'none';
    liHisSec.style.display = liShow ? 'block' : 'none';
    if (liShow) {
      liRenderSongRows(document.getElementById('liHistoryList'), liHistory, '暂无播放记录');
      liBindRowPlay(document.getElementById('liHistoryList'));
    }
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
