/**
 * 文件名：li-detail.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：详情页脚本——URLSearchParams 解析 id 调用详情接口、
 *       歌单收藏（localStorage）、歌曲点击播放
 */

liPageInit('detail.html');

// URL 传参取 id（如 detail.html?id=3）
const liParams = new URLSearchParams(location.search);
const liPlaylistId = parseInt(liParams.get('id')) || 1;

async function liLoadDetail() {
  const liResp = await liFetch('/api/playlist/detail?id=' + liPlaylistId);
  if (liResp.code !== 0) { liToast(liResp.message); return; }
  const liPl = liResp.data;

  document.getElementById('liPlCover').src = liPl.cover;
  document.getElementById('liPlName').textContent = liPl.name;
  document.getElementById('liPlDesc').textContent = liPl.description;
  document.getElementById('liPlCount').textContent =
    liPl.song_count + '首歌曲 · 分类：' + liPl.category;
  document.getElementById('liSongTotal').textContent = '共 ' + liPl.song_count + ' 首';

  document.getElementById('liSongRows').innerHTML = liPl.songs.map(function (liSong, liI) {
    return '<li class="li-song-row" data-id="' + liSong.id + '">' +
      '<span class="li-rank">' + (liI + 1) + '</span>' +
      '<img src="' + liSong.cover + '" alt="' + liSong.title + '">' +
      '<div class="li-song-meta"><p>' + liSong.title + '</p>' +
      '<span>' + liSong.artist + ' · 《' + liSong.album + '》 · ' + liFormatDuration(liSong.duration) + ' · ' + liFormatPlays(liSong.plays) + '次播放</span></div>' +
      liIcon('play').replace('<svg ', '<svg class="li-play-icon" ') +
      '</li>';
  }).join('');
}

// 点击歌曲行播放（缓存详情数据）
let liSongCache = {};
document.getElementById('liSongRows').addEventListener('click', function (liE) {
  const liRow = liE.target.closest('.li-song-row');
  if (liRow && liSongCache[liRow.dataset.id]) liPlayer.liPlay(liSongCache[liRow.dataset.id]);
});

/* ================= 收藏（本地存储效果） ================= */

function liRenderFav() {
  const liFavs = liStoreGet('favs', []);
  const liBtn = document.getElementById('liFavBtn');
  const liOn = liFavs.indexOf(liPlaylistId) !== -1;
  liBtn.classList.toggle('li-faved', liOn);
  liBtn.querySelector('span').textContent = liOn ? '已收藏' : '收藏';
}

document.getElementById('liFavBtn').addEventListener('click', function () {
  let liFavs = liStoreGet('favs', []);
  const liPos = liFavs.indexOf(liPlaylistId);
  if (liPos === -1) {
    liFavs.push(liPlaylistId);
    liToast('已加入收藏');
  } else {
    liFavs.splice(liPos, 1);
    liToast('已取消收藏');
  }
  liStoreSet('favs', liFavs);
  liRenderFav();
});

(async function liMain() {
  // 先缓存歌曲数据再渲染，供播放使用
  const liResp = await liFetch('/api/playlist/detail?id=' + liPlaylistId);
  if (liResp.code === 0) {
    liResp.data.songs.forEach(function (liSong) { liSongCache[liSong.id] = liSong; });
  }
  liLoadDetail();
  liRenderFav();
})();
