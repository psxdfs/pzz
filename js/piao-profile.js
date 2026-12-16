/**
 * 文件名：piao-profile.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-10
 * 功能：个人中心——登录拦截（未登录跳转登录页）、用户信息接口渲染、
 *       收藏/历史统计（localStorage）、退出登录
 */

piaoPageInit('profile.html');

// 登录态拦截：无 token 直接跳登录页
if (!piaoStoreGet('token')) {
  location.replace('login.html');
}

(async function piaoMain() {
  // 调用用户信息接口（携带 token），失败则被 piaoFetch 统一拦截
  const piaoResp = await piaoFetch('/api/user/info');
  if (piaoResp.code !== 0) return;
  const piaoUser = piaoResp.data;

  document.getElementById('piaoAvatar').src = piaoUser.avatar;
  document.getElementById('piaoNickname').textContent = piaoUser.nickname;
  document.getElementById('piaoUserSub').textContent = '账号：' + piaoUser.username + (piaoUser.role === 'admin' ? ' · 管理员' : ' · 普通用户');
  if (piaoUser.role === 'admin') document.getElementById('piaoMenuAdmin').style.display = 'flex';
  document.getElementById('piaoLogoutBtn').style.display = 'block';

  // 签到与积分（每日首次 +5）
  const piaoSignCard = document.getElementById('piaoSignCard');
  const piaoSignBtn = document.getElementById('piaoSignBtn');
  const piaoToday = new Date().toISOString().slice(0, 10);
  piaoSignCard.style.display = 'block';
  document.getElementById('piaoSignPoints').textContent = piaoUser.points;
  function piaoSetSignState(piaoSigned) {
    piaoSignBtn.disabled = piaoSigned;
    piaoSignBtn.textContent = piaoSigned ? '已签到' : '签到';
  }
  piaoSetSignState(piaoUser.sign_date === piaoToday);
  piaoSignBtn.addEventListener('click', async function () {
    const piaoSignResp = await piaoFetch('/api/user/sign', { method: 'POST', body: {} });
    piaoToast(piaoSignResp.message);
    if (piaoSignResp.code === 0) {
      document.getElementById('piaoSignPoints').textContent = piaoSignResp.data.points;
      piaoSetSignState(true);
    }
  });

  // 会员中心入口状态
  const piaoUserInfo = piaoStoreGet('user', null);
  if (piaoUserInfo && piaoUserInfo.is_vip === 1) {
    document.getElementById('piaoVipEntryTitle').innerHTML = '咪咕会员 <i class="piao-vip-tag">VIP</i>';
    document.getElementById('piaoVipEntryDesc').textContent = '有效期至 ' + (piaoUserInfo.vip_expire || '') + '，到期自动顺延优惠';
  }

  // 收藏与播放历史统计（本地存储）
  const piaoFavs = piaoStoreGet('favs', []);
  const piaoHistory = piaoStoreGet('history', []);
  const piaoLikedSongs = piaoStoreGet('likedSongs', []);
  document.getElementById('piaoFavCount').textContent = piaoLikedSongs.length + ' 首歌曲';
  document.getElementById('piaoHistoryCount').textContent = piaoHistory.length + ' 首';

  // 渲染歌曲行公共函数
  function piaoRenderSongRows(piaoBox, piaoArr, piaoEmptyTip) {
    if (!piaoArr.length) {
      piaoBox.innerHTML = '<piao class="piao-empty">' + piaoEmptyTip + '</piao>';
      return;
    }
    piaoBox.innerHTML = piaoArr.map(function (piaoSong) {
      return '<piao class="piao-song-row" data-id="' + piaoSong.id + '" data-cover="' + piaoSong.cover + '" data-artist="' + piaoSong.artist + '" data-duration="' + (piaoSong.duration || 200) + '">' +
        '<img src="' + piaoSong.cover + '" alt="' + piaoSong.title + '">' +
        '<div class="piao-song-meta"><p>' + piaoSong.title + '</p><span>' + piaoSong.artist + '</span></div>' +
        piaoIcon('play').replace('<svg ', '<svg class="piao-play-icon" ') +
        '</piao>';
    }).join('');
  }

  // 点击行跳转歌曲详情页
  function piaoBindRowPlay(piaoBox) {
    piaoBox.addEventListener('click', function (piaoE) {
      const piaoRow = piaoE.target.closest('.piao-song-row');
      if (piaoRow) location.href = 'song.html?id=' + piaoRow.dataset.id;
    });
  }

  // 我的喜欢 / 最近播放 展开/收起
  const piaoLikeSec = document.getElementById('piaoLikeSec');
  const piaoHisSec = document.getElementById('piaoHistorySec2');
  document.getElementById('piaoMenuFav').addEventListener('click', function (piaoE) {
    piaoE.preventDefault();
    piaoHisSec.style.display = 'none';
    const piaoShow = piaoLikeSec.style.display === 'none';
    piaoLikeSec.style.display = piaoShow ? 'block' : 'none';
    if (piaoShow) {
      piaoRenderSongRows(document.getElementById('piaoLikeList'), piaoLikedSongs, '还没有喜欢的歌曲，播放时点亮红心吧');
      piaoBindRowPlay(document.getElementById('piaoLikeList'));
    }
  });

  document.getElementById('piaoMenuHistory').addEventListener('click', function (piaoE) {
    piaoE.preventDefault();
    piaoLikeSec.style.display = 'none';
    const piaoShow = piaoHisSec.style.display === 'none';
    piaoHisSec.style.display = piaoShow ? 'block' : 'none';
    if (piaoShow) {
      piaoRenderSongRows(document.getElementById('piaoHistoryList'), piaoHistory, '暂无播放记录');
      piaoBindRowPlay(document.getElementById('piaoHistoryList'));
    }
  });

  // 退出登录：调接口删 token，清本地存储
  document.getElementById('piaoLogoutBtn').addEventListener('click', async function () {
    await piaoFetch('/api/user/logout', { method: 'POST' });
    piaoStoreDel('token');
    piaoStoreDel('user');
    piaoToast('已退出登录');
    setTimeout(function () { location.href = 'login.html'; }, 600);
  });
})();
