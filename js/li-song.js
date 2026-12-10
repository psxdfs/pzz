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

async function liLoadDetail() {
  const liResp = await liFetch('/api/song/detail?id=' + liSongId);
  if (liResp.code !== 0) { liToast(liResp.message); return; }
  liSongData = liResp.data;

  document.getElementById('liSongCover').src = liSongData.cover;
  document.getElementById('liSongTitle').textContent = liSongData.title;
  document.getElementById('liSongArtist').textContent = liSongData.artist + ' · 《' + liSongData.album + '》';
  document.getElementById('liSongMeta').textContent =
    '所属歌单：' + liSongData.playlist_name + ' · ' + liFormatPlays(liSongData.plays) + '次播放';
  document.getElementById('liSongIntro').textContent = liSongData.intro;
  document.getElementById('liTimeAll').textContent = liFormatDuration(liSongData.duration);
  document.title = '咪咕音乐 - ' + liSongData.title;

  // 渲染歌词行（数据库 lyrics 字段，\n 分隔）
  const liLyrics = (liSongData.lyrics || '').split('\n').filter(function (liL) { return liL.trim(); });
  const liBox = document.getElementById('liLyricsBox');
  if (liLyrics.length) {
    liBox.innerHTML = liLyrics.map(function (liLine, liI) {
      return '<p class="li-line" data-i="' + liI + '">' + liLine + '</p>';
    }).join('');
  }

  // 相关推荐
  document.getElementById('liRelatedList').innerHTML = liSongData.related.map(function (liSong) {
    return '<li class="li-song-row" data-href="song.html?id=' + liSong.id + '">' +
      '<img src="' + liSong.cover + '" alt="' + liSong.title + '">' +
      '<div class="li-song-meta"><p>' + liSong.title + '</p><span>' + liSong.artist + ' · ' + liFormatDuration(liSong.duration) + '</span></div>' +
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

  // 歌词逐行同步（按行数均分播放时长，随播放推进）
  const liLines = document.querySelectorAll('#liLyricsBox .li-line');
  if (liLines.length) {
    const liActive = Math.min(liLines.length - 1, Math.floor(liCur / liDur * liLines.length));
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
})();
