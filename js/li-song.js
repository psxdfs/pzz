/**
 * 文件名：li-song.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：歌曲详情页脚本——URL 传参加载详情与歌词、播放控制与歌词逐行滚动同步、
 *       红心喜欢、相关推荐跳转
 */

liPageInit(null);

const liParams = new URLSearchParams(location.search);
const liSongId = parseInt(liParams.get('id')) || 1;
let liSongData = null;
let liLrcLines = []; // 歌词时间轴 [{t(秒), text}]

// 解析 LRC 格式歌词：[mm:ss.xx] → 秒，一行多个时间标签均支持
function liParseLrc(liRaw) {
  const liResult = [];
  liRaw.split('\n').forEach(function (liL) {
    const liTags = liL.match(/\[\d{1,2}:\d{1,2}([.:]\d{1,3})?\]/g);
    if (!liTags) return;
    const liText = liL.replace(/\[\d{1,2}:\d{1,2}([.:]\d{1,3})?\]/g, '').trim();
    if (!liText) return;
    liTags.forEach(function (liTag) {
      const liM = liTag.match(/\[(\d{1,2}):(\d{1,2})(?:[.:](\d{1,3}))?\]/);
      const liSec = parseInt(liM[1]) * 60 + parseInt(liM[2]) + (liM[3] ? parseFloat('0.' + liM[3]) : 0);
      liResult.push({ t: liSec, text: liText });
    });
  });
  return liResult.sort(function (liA, liB) { return liA.t - liB.t; });
}

async function liLoadDetail() {
  const liResp = await liFetch('/api/song/detail?id=' + liSongId);
  if (liResp.code !== 0) { liToast(liResp.message); return; }
  liSongData = liResp.data;

  document.getElementById('liSongCover').src = liSongData.cover;
  document.getElementById('liSongTitle').innerHTML = liSongData.title + (liSongData.vip === 1 ? '<i class="li-vip-tag">VIP</i>' : '');
  document.getElementById('liSongArtist').textContent = liSongData.artist + ' · 《' + liSongData.album + '》';
  document.getElementById('liSongMeta').textContent =
    '所属歌单：' + liSongData.playlist_name + ' · ' + liFormatPlays(liSongData.plays) + '次播放';
  document.getElementById('liSongIntro').textContent = liSongData.intro;
  document.getElementById('liTimeAll').textContent = liFormatDuration(liSongData.duration);
  document.title = '咪咕音乐 - ' + liSongData.title;

  // VIP 试听提示（VIP 歌曲且当前非会员）
  if (liSongData.vip === 1 && !liIsVip()) {
    document.getElementById('liTrialTip').style.display = 'block';
  }

  // 渲染歌词行：支持 LRC 时间轴格式（[mm:ss.xx]）与纯文本（按时长均分）
  const liRaw = liSongData.lyrics || '';
  const liBox = document.getElementById('liLyricsBox');
  const liIsLrc = /\[\d{1,2}:\d{1,2}([.:]\d{1,3})?\]/.test(liRaw);

  liLrcLines = liIsLrc ? liParseLrc(liRaw) : (function () {
    // 纯文本歌词：按行均分播放时长生成时间轴
    const liPlain = liRaw.split('\n').filter(function (liL) { return liL.trim(); });
    const liStep = liSongData.duration / Math.max(1, liPlain.length);
    return liPlain.map(function (liLine, liI) {
      return { t: liI * liStep, text: liLine };
    });
  })();

  if (liLrcLines.length) {
    liBox.innerHTML = liLrcLines.map(function (liLine, liI) {
      return '<p class="li-line" data-i="' + liI + '">' + liLine.text + '</p>';
    }).join('');
  } else {
    liBox.innerHTML = '<p class="li-empty">暂无歌词</p>';
  }

  // 相关推荐
  document.getElementById('liRelatedList').innerHTML = liSongData.related.map(function (liSong) {
    return '<li class="li-song-row" data-href="song.html?id=' + liSong.id + '">' +
      '<img src="' + liSong.cover + '" alt="' + liSong.title + '">' +
      '<div class="li-song-meta"><p>' + liSong.title + (liSong.vip === 1 ? '<i class="li-vip-tag">VIP</i>' : '') + '</p><span>' + liSong.artist + ' · ' + liFormatDuration(liSong.duration) + '</span></div>' +
      liIcon('play').replace('<svg ', '<svg class="li-play-icon" ') +
      '</li>';
  }).join('');
}

// 相关推荐行点击跳转
document.getElementById('liRelatedList').addEventListener('click', function (liE) {
  const liRow = liE.target.closest('[data-href]');
  if (liRow) location.href = liRow.dataset.href;
});

/* ================= 播放控制与歌词同步 ================= */

const liBigPlay = document.getElementById('liBigPlay');

liBigPlay.addEventListener('click', function () {
  if (!liSongData) return;
  const liPlaying = liPlayer.liEl && liPlayer.liEl.classList.contains('li-playing') &&
    liPlayer.liCurrent && liPlayer.liCurrent.id === liSongData.id;
  if (liPlaying) {
    liPlayer.liToggle(); // 暂停
  } else {
    liPlayer.liPlay(liSongData); // 播放（迷你播放条同步出现）
  }
});

// 每秒同步：进度条 + 歌词高亮滚动
setInterval(function () {
  if (!liSongData || !liPlayer.liCurrent || liPlayer.liCurrent.id !== liSongData.id) return;
  const liCur = liPlayer.liProgress;
  const liDur = liSongData.duration;

  document.getElementById('liPlayBar').style.width = (liCur / liDur * 100).toFixed(1) + '%';
  document.getElementById('liTimeCur').textContent = liFormatDuration(Math.floor(liCur));

  // 歌词逐行同步：LRC 时间轴精确对位 / 纯文本按行均分
  const liLines = document.querySelectorAll('#liLyricsBox .li-line');
  if (liLines.length && liLrcLines.length) {
    let liActive = 0;
    for (let liI = 0; liI < liLrcLines.length; liI++) {
      if (liLrcLines[liI].t <= liCur) liActive = liI; else break;
    }
    liLines.forEach(function (liP, liI) {
      liP.classList.toggle('li-on', liI === liActive);
    });
    const liOnEl = liLines[liActive];
    if (liOnEl && liOnEl.classList.contains('li-on')) liOnEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}, 1000);

// 播放按钮状态随迷你播放条变化
setInterval(function () {
  if (!liSongData) return;
  const liPlaying = liPlayer.liEl && liPlayer.liEl.classList.contains('li-playing') &&
    liPlayer.liCurrent && liPlayer.liCurrent.id === liSongData.id;
  liBigPlay.querySelector('span').textContent = liPlaying ? '暂停' : '播放';
  liBigPlay.classList.toggle('li-playing', !!liPlaying);
}, 500);

/* ================= 评论 ================= */

// 渲染评论列表
async function liLoadComments() {
  const liResp = await liFetch('/api/comment/list?song_id=' + liSongId + '&size=20');
  if (liResp.code !== 0) return;
  document.getElementById('liCommentCount').textContent = liResp.data.total + ' 条';
  const liList = liResp.data.list;
  const liBox = document.getElementById('liCommentList');
  if (!liList.length) {
    liBox.innerHTML = '<li class="li-empty">还没有评论，快来抢沙发</li>';
    return;
  }
  const liLikedIds = liStoreGet('likedComments', []);
  liBox.innerHTML = liList.map(function (liC) {
    const liLiked = liLikedIds.indexOf(liC.id) !== -1;
    return '<li class="li-comment">' +
      '<img src="' + liC.avatar + '" alt="头像">' +
      '<div class="li-comment-body">' +
      '<p class="li-comment-name">' + liC.nickname + (liC.is_vip === 1 ? '<i class="li-vip-tag">VIP</i>' : '') +
      '<span class="li-comment-time">' + liC.created_at.slice(0, 10) + '</span></p>' +
      '<p class="li-comment-text">' + liC.content + '</p>' +
      '<button class="li-comment-like' + (liLiked ? ' li-liked' : '') + '" data-id="' + liC.id + '">' +
      '♥ ' + (liC.likes + (liLiked ? 1 : 0)) + '</button>' +
      '</div></li>';
  }).join('');
}

// 发表评论（需登录）
document.getElementById('liCommentSubmit').addEventListener('click', async function () {
  const liInput = document.getElementById('liCommentInput');
  const liContent = liInput.value.trim();
  if (!liContent) return liToast('评论内容不能为空');
  if (!liStoreGet('token', '')) {
    if (confirm('发表评论需要先登录，是否前往登录页？')) location.href = 'login.html';
    return;
  }
  const liResp = await liFetch('/api/comment/add', {
    method: 'POST',
    body: JSON.stringify({ song_id: liSongId, content: liContent })
  });
  if (liResp.code === 0) {
    liToast('评论发表成功');
    liInput.value = '';
    liLoadComments();
  } else {
    liToast(liResp.message);
  }
});

// 评论点赞（本地记录防重复刷新）
document.getElementById('liCommentList').addEventListener('click', async function (liE) {
  const liBtn = liE.target.closest('.li-comment-like');
  if (!liBtn || liBtn.classList.contains('li-liked')) return;
  const liResp = await liFetch('/api/comment/like', {
    method: 'POST',
    body: JSON.stringify({ comment_id: parseInt(liBtn.dataset.id) })
  });
  if (liResp.code === 0) {
    const liLikedIds = liStoreGet('likedComments', []);
    liLikedIds.push(parseInt(liBtn.dataset.id));
    liStoreSet('likedComments', liLikedIds);
    liBtn.classList.add('li-liked');
    liBtn.textContent = '♥ ' + liResp.data.likes;
  }
});

/* ================= 红心喜欢 ================= */

function liRenderLike() {
  const liLiked = liStoreGet('likedSongs', []);
  const liOn = liLiked.some(function (liS) { return liS.id === liSongId; });
  const liBtn = document.getElementById('liLikeBtn');
  liBtn.classList.toggle('li-faved', liOn);
  liBtn.querySelector('span').textContent = liOn ? '已喜欢' : '喜欢';
}

document.getElementById('liLikeBtn').addEventListener('click', function () {
  if (!liSongData) return;
  let liLiked = liStoreGet('likedSongs', []);
  const liPos = liLiked.findIndex(function (liS) { return liS.id === liSongId; });
  if (liPos === -1) {
    liLiked.unshift({ id: liSongData.id, title: liSongData.title, artist: liSongData.artist, cover: liSongData.cover, duration: liSongData.duration });
    liToast('已喜欢《' + liSongData.title + '》');
  } else {
    liLiked.splice(liPos, 1);
    liToast('已取消喜欢');
  }
  liStoreSet('likedSongs', liLiked.slice(0, 50));
  liRenderLike();
  if (liPlayer.liEl) liPlayer.liRefreshLike();
});

(async function liMain() {
  await liLoadDetail();
  liRenderLike();
  liLoadComments();
})();
