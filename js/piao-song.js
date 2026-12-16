/**
 * 文件名：piao-song.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-10
 * 功能：歌曲详情页脚本——URL 传参加载详情与歌词、播放控制与歌词逐行滚动同步、
 *       红心喜欢、相关推荐跳转
 */

piaoPageInit(null);

const piaoParams = new URLSearchParams(location.search);
const piaoSongId = parseInt(piaoParams.get('id')) || 1;
let piaoSongData = null;
let piaoLrcLines = []; // 歌词时间轴 [{t(秒), text}]

// 解析 LRC 格式歌词：[mm:ss.xx] → 秒，一行多个时间标签均支持
function piaoParseLrc(piaoRaw) {
  const piaoResult = [];
  piaoRaw.split('\n').forEach(function (piaoL) {
    const piaoTags = piaoL.match(/\[\d{1,2}:\d{1,2}([.:]\d{1,3})?\]/g);
    if (!piaoTags) return;
    const piaoText = piaoL.replace(/\[\d{1,2}:\d{1,2}([.:]\d{1,3})?\]/g, '').trim();
    if (!piaoText) return;
    piaoTags.forEach(function (piaoTag) {
      const piaoM = piaoTag.match(/\[(\d{1,2}):(\d{1,2})(?:[.:](\d{1,3}))?\]/);
      const piaoSec = parseInt(piaoM[1]) * 60 + parseInt(piaoM[2]) + (piaoM[3] ? parseFloat('0.' + piaoM[3]) : 0);
      piaoResult.push({ t: piaoSec, text: piaoText });
    });
  });
  return piaoResult.sort(function (piaoA, piaoB) { return piaoA.t - piaoB.t; });
}

async function piaoLoadDetail() {
  const piaoResp = await piaoFetch('/api/song/detail?id=' + piaoSongId);
  if (piaoResp.code !== 0) { piaoToast(piaoResp.message); return; }
  piaoSongData = piaoResp.data;

  document.getElementById('piaoSongCover').src = piaoSongData.cover;
  document.getElementById('piaoSongTitle').innerHTML = piaoSongData.title + (piaoSongData.vip === 1 ? '<i class="piao-vip-tag">VIP</i>' : '');
  document.getElementById('piaoSongArtist').textContent = piaoSongData.artist + ' · 《' + piaoSongData.album + '》';
  document.getElementById('piaoSongMeta').textContent =
    '所属歌单：' + piaoSongData.playlist_name + ' · ' + piaoFormatPlays(piaoSongData.plays) + '次播放';
  document.getElementById('piaoSongIntro').textContent = piaoSongData.intro;
  document.getElementById('piaoTimeAll').textContent = piaoFormatDuration(piaoSongData.duration);
  document.title = '咪咕音乐 - ' + piaoSongData.title;

  // VIP 试听提示（VIP 歌曲且当前非会员）
  if (piaoSongData.vip === 1 && !piaoIsVip()) {
    document.getElementById('piaoTrialTip').style.display = 'block';
  }

  // 渲染歌词行：支持 LRC 时间轴格式（[mm:ss.xx]）与纯文本（按时长均分）
  const piaoRaw = piaoSongData.lyrics || '';
  const piaoBox = document.getElementById('piaoLyricsBox');
  const piaoIsLrc = /\[\d{1,2}:\d{1,2}([.:]\d{1,3})?\]/.test(piaoRaw);

  piaoLrcLines = piaoIsLrc ? piaoParseLrc(piaoRaw) : (function () {
    // 纯文本歌词：按行均分播放时长生成时间轴
    const piaoPlain = piaoRaw.split('\n').filter(function (piaoL) { return piaoL.trim(); });
    const piaoStep = piaoSongData.duration / Math.max(1, piaoPlain.length);
    return piaoPlain.map(function (piaoLine, piaoI) {
      return { t: piaoI * piaoStep, text: piaoLine };
    });
  })();

  if (piaoLrcLines.length) {
    piaoBox.innerHTML = piaoLrcLines.map(function (piaoLine, piaoI) {
      return '<p class="piao-line" data-i="' + piaoI + '">' + piaoLine.text + '</p>';
    }).join('');
  } else {
    piaoBox.innerHTML = '<p class="piao-empty">暂无歌词</p>';
  }

  // 相关推荐
  document.getElementById('piaoRelatedList').innerHTML = piaoSongData.related.map(function (piaoSong) {
    return '<piao class="piao-song-row" data-href="song.html?id=' + piaoSong.id + '">' +
      '<img src="' + piaoSong.cover + '" alt="' + piaoSong.title + '">' +
      '<div class="piao-song-meta"><p>' + piaoSong.title + (piaoSong.vip === 1 ? '<i class="piao-vip-tag">VIP</i>' : '') + '</p><span>' + piaoSong.artist + ' · ' + piaoFormatDuration(piaoSong.duration) + '</span></div>' +
      piaoIcon('play').replace('<svg ', '<svg class="piao-play-icon" ') +
      '</piao>';
  }).join('');
}

// 相关推荐行点击跳转
document.getElementById('piaoRelatedList').addEventListener('click', function (piaoE) {
  const piaoRow = piaoE.target.closest('[data-href]');
  if (piaoRow) location.href = piaoRow.dataset.href;
});

/* ================= 播放控制与歌词同步 ================= */

const piaoBigPlay = document.getElementById('piaoBigPlay');

piaoBigPlay.addEventListener('click', function () {
  if (!piaoSongData) return;
  const piaoPlaying = piaoPlayer.piaoEl && piaoPlayer.piaoEl.classList.contains('piao-playing') &&
    piaoPlayer.piaoCurrent && piaoPlayer.piaoCurrent.id === piaoSongData.id;
  if (piaoPlaying) {
    piaoPlayer.piaoToggle(); // 暂停
  } else {
    piaoPlayer.piaoPlay(piaoSongData); // 播放（迷你播放条同步出现）
  }
});

// 每秒同步：进度条 + 歌词高亮滚动
setInterval(function () {
  if (!piaoSongData || !piaoPlayer.piaoCurrent || piaoPlayer.piaoCurrent.id !== piaoSongData.id) return;
  const piaoCur = piaoPlayer.piaoProgress;
  const piaoDur = piaoSongData.duration;

  document.getElementById('piaoPlayBar').style.width = (piaoCur / piaoDur * 100).toFixed(1) + '%';
  document.getElementById('piaoTimeCur').textContent = piaoFormatDuration(Math.floor(piaoCur));

  // 歌词逐行同步：LRC 时间轴精确对位 / 纯文本按行均分
  const piaoLines = document.querySelectorAll('#piaoLyricsBox .piao-line');
  if (piaoLines.length && piaoLrcLines.length) {
    let piaoActive = 0;
    for (let piaoI = 0; piaoI < piaoLrcLines.length; piaoI++) {
      if (piaoLrcLines[piaoI].t <= piaoCur) piaoActive = piaoI; else break;
    }
    piaoLines.forEach(function (piaoP, piaoI) {
      piaoP.classList.toggle('piao-on', piaoI === piaoActive);
    });
    const piaoOnEl = piaoLines[piaoActive];
    if (piaoOnEl && piaoOnEl.classList.contains('piao-on')) piaoOnEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}, 1000);

// 播放按钮状态随迷你播放条变化
setInterval(function () {
  if (!piaoSongData) return;
  const piaoPlaying = piaoPlayer.piaoEl && piaoPlayer.piaoEl.classList.contains('piao-playing') &&
    piaoPlayer.piaoCurrent && piaoPlayer.piaoCurrent.id === piaoSongData.id;
  piaoBigPlay.querySelector('span').textContent = piaoPlaying ? '暂停' : '播放';
  piaoBigPlay.classList.toggle('piao-playing', !!piaoPlaying);
}, 500);

/* ================= 评论 ================= */

// 渲染评论列表
async function piaoLoadComments() {
  const piaoResp = await piaoFetch('/api/comment/list?song_id=' + piaoSongId + '&size=20');
  if (piaoResp.code !== 0) return;
  document.getElementById('piaoCommentCount').textContent = piaoResp.data.total + ' 条';
  const piaoList = piaoResp.data.list;
  const piaoBox = document.getElementById('piaoCommentList');
  if (!piaoList.length) {
    piaoBox.innerHTML = '<piao class="piao-empty">还没有评论，快来抢沙发</piao>';
    return;
  }
  const piaoLikedIds = piaoStoreGet('likedComments', []);
  piaoBox.innerHTML = piaoList.map(function (piaoC) {
    const piaoLiked = piaoLikedIds.indexOf(piaoC.id) !== -1;
    return '<piao class="piao-comment">' +
      '<img src="' + piaoC.avatar + '" alt="头像">' +
      '<div class="piao-comment-body">' +
      '<p class="piao-comment-name">' + piaoC.nickname + (piaoC.is_vip === 1 ? '<i class="piao-vip-tag">VIP</i>' : '') +
      '<span class="piao-comment-time">' + piaoC.created_at.slice(0, 10) + '</span></p>' +
      '<p class="piao-comment-text">' + piaoC.content + '</p>' +
      '<button class="piao-comment-like' + (piaoLiked ? ' piao-liked' : '') + '" data-id="' + piaoC.id + '">' +
      '♥ ' + (piaoC.likes + (piaoLiked ? 1 : 0)) + '</button>' +
      '</div></piao>';
  }).join('');
}

// 发表评论（需登录）
document.getElementById('piaoCommentSubmit').addEventListener('click', async function () {
  const piaoInput = document.getElementById('piaoCommentInput');
  const piaoContent = piaoInput.value.trim();
  if (!piaoContent) return piaoToast('评论内容不能为空');
  if (!piaoStoreGet('token', '')) {
    if (confirm('发表评论需要先登录，是否前往登录页？')) location.href = 'login.html';
    return;
  }
  const piaoResp = await piaoFetch('/api/comment/add', {
    method: 'POST',
    body: { song_id: piaoSongId, content: piaoContent }
  });
  if (piaoResp.code === 0) {
    piaoToast('评论发表成功');
    piaoInput.value = '';
    piaoLoadComments();
  } else {
    piaoToast(piaoResp.message);
  }
});

// 评论点赞（本地记录防重复刷新）
document.getElementById('piaoCommentList').addEventListener('click', async function (piaoE) {
  const piaoBtn = piaoE.target.closest('.piao-comment-like');
  if (!piaoBtn || piaoBtn.classList.contains('piao-liked')) return;
  const piaoResp = await piaoFetch('/api/comment/like', {
    method: 'POST',
    body: { comment_id: parseInt(piaoBtn.dataset.id) }
  });
  if (piaoResp.code === 0) {
    const piaoLikedIds = piaoStoreGet('likedComments', []);
    piaoLikedIds.push(parseInt(piaoBtn.dataset.id));
    piaoStoreSet('likedComments', piaoLikedIds);
    piaoBtn.classList.add('piao-liked');
    piaoBtn.textContent = '♥ ' + piaoResp.data.likes;
  }
});

/* ================= 红心喜欢 ================= */

function piaoRenderLike() {
  const piaoLiked = piaoStoreGet('likedSongs', []);
  const piaoOn = piaoLiked.some(function (piaoS) { return piaoS.id === piaoSongId; });
  const piaoBtn = document.getElementById('piaoLikeBtn');
  piaoBtn.classList.toggle('piao-faved', piaoOn);
  piaoBtn.querySelector('span').textContent = piaoOn ? '已喜欢' : '喜欢';
}

document.getElementById('piaoLikeBtn').addEventListener('click', function () {
  if (!piaoSongData) return;
  let piaoLiked = piaoStoreGet('likedSongs', []);
  const piaoPos = piaoLiked.findIndex(function (piaoS) { return piaoS.id === piaoSongId; });
  if (piaoPos === -1) {
    piaoLiked.unshift({ id: piaoSongData.id, title: piaoSongData.title, artist: piaoSongData.artist, cover: piaoSongData.cover, duration: piaoSongData.duration });
    piaoToast('已喜欢《' + piaoSongData.title + '》');
  } else {
    piaoLiked.splice(piaoPos, 1);
    piaoToast('已取消喜欢');
  }
  piaoStoreSet('likedSongs', piaoLiked.slice(0, 50));
  piaoRenderLike();
  if (piaoPlayer.piaoEl) piaoPlayer.piaoRefreshLike();
});

(async function piaoMain() {
  await piaoLoadDetail();
  piaoRenderLike();
  piaoLoadComments();
})();
