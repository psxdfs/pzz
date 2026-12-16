/**
 * 文件名：piao-detail.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-10
 * 功能：详情页脚本——URLSearchParams 解析 id 调用详情接口、
 *       歌单收藏（localStorage）、歌曲点击播放
 */

piaoPageInit('detail.html');

// URL 传参取 id（如 detail.html?id=3）
const piaoParams = new URLSearchParams(location.search);
const piaoPlaylistId = parseInt(piaoParams.get('id')) || 1;

async function piaoLoadDetail() {
  const piaoResp = await piaoFetch('/api/playlist/detail?id=' + piaoPlaylistId);
  if (piaoResp.code !== 0) { piaoToast(piaoResp.message); return; }
  const piaoPl = piaoResp.data;

  document.getElementById('piaoPlCover').src = piaoPl.cover;
  document.getElementById('piaoPlName').textContent = piaoPl.name;
  document.getElementById('piaoPlDesc').textContent = piaoPl.description;
  document.getElementById('piaoPlCount').textContent =
    piaoPl.song_count + '首歌曲 · 分类：' + piaoPl.category;
  document.getElementById('piaoSongTotal').textContent = '共 ' + piaoPl.song_count + ' 首';

  document.getElementById('piaoSongRows').innerHTML = piaoPl.songs.map(function (piaoSong, piaoI) {
    return '<piao class="piao-song-row" data-id="' + piaoSong.id + '">' +
      '<span class="piao-rank">' + (piaoI + 1) + '</span>' +
      '<img src="' + piaoSong.cover + '" alt="' + piaoSong.title + '">' +
      '<div class="piao-song-meta"><p>' + piaoSong.title + (piaoSong.vip === 1 ? '<i class="piao-vip-tag">VIP</i>' : '') + '</p>' +
      '<span>' + piaoSong.artist + ' · 《' + piaoSong.album + '》 · ' + piaoFormatDuration(piaoSong.duration) + ' · ' + piaoFormatPlays(piaoSong.plays) + '次播放</span></div>' +
      piaoIcon('play').replace('<svg ', '<svg class="piao-play-icon" ') +
      '</piao>';
  }).join('');
}

// 点击歌曲行 → 歌曲详情页
document.getElementById('piaoSongRows').addEventListener('click', function (piaoE) {
  const piaoRow = piaoE.target.closest('.piao-song-row');
  if (piaoRow) location.href = 'song.html?id=' + piaoRow.dataset.id;
});

/* ================= 收藏（本地存储效果） ================= */

function piaoRenderFav() {
  const piaoFavs = piaoStoreGet('favs', []);
  const piaoBtn = document.getElementById('piaoFavBtn');
  const piaoOn = piaoFavs.indexOf(piaoPlaylistId) !== -1;
  piaoBtn.classList.toggle('piao-faved', piaoOn);
  piaoBtn.querySelector('span').textContent = piaoOn ? '已收藏' : '收藏';
}

document.getElementById('piaoFavBtn').addEventListener('click', function () {
  let piaoFavs = piaoStoreGet('favs', []);
  const piaoPos = piaoFavs.indexOf(piaoPlaylistId);
  if (piaoPos === -1) {
    piaoFavs.push(piaoPlaylistId);
    piaoToast('已加入收藏');
  } else {
    piaoFavs.splice(piaoPos, 1);
    piaoToast('已取消收藏');
  }
  piaoStoreSet('favs', piaoFavs);
  piaoRenderFav();
});

(async function piaoMain() {
  piaoLoadDetail();
  piaoRenderFav();
})();
