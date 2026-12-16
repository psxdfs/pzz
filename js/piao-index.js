/**
 * 文件名：piao-index.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-10
 * 功能：首页脚本（还原咪咕音乐音乐页）——轮播图（自动播放+指示点+触摸滑动）、
 *       推荐歌单网格、排行榜、你可能喜欢、canvas 粒子背景动画
 */

piaoPageInit('index.html');

/* ================= 1. 轮播图（自动播放 + 点击指示点 + 触摸滑动） ================= */

function piaoInitCarousel() {
  const piaoTrack = document.getElementById('piaoBannerTrack');
  const piaoDots = document.getElementById('piaoBannerDots');
  const piaoTotal = piaoTrack.children.length;
  let piaoIndex = 0;
  let piaoTimer = null;

  function piaoGo(piaoTarget) {
    piaoIndex = (piaoTarget + piaoTotal) % piaoTotal;
    piaoTrack.style.transform = 'translateX(-' + piaoIndex * 100 + '%)';
    Array.prototype.forEach.call(piaoDots.children, function (piaoDot, piaoI) {
      piaoDot.classList.toggle('piao-on', piaoI === piaoIndex);
    });
  }

  function piaoStart() {
    clearInterval(piaoTimer);
    piaoTimer = setInterval(function () { piaoGo(piaoIndex + 1); }, 3000);
  }

  Array.prototype.forEach.call(piaoDots.children, function (piaoDot, piaoI) {
    piaoDot.addEventListener('click', function () { piaoGo(piaoI); piaoStart(); });
  });

  let piaoStartX = 0;
  piaoTrack.addEventListener('touchstart', function (piaoE) { piaoStartX = piaoE.touches[0].clientX; }, { passive: true });
  piaoTrack.addEventListener('touchend', function (piaoE) {
    const piaoDelta = piaoE.changedTouches[0].clientX - piaoStartX;
    if (Math.abs(piaoDelta) > 40) piaoGo(piaoIndex + (piaoDelta < 0 ? 1 : -1));
    piaoStart();
  }, { passive: true });

  piaoStart();
}

/* ================= 2. 歌曲行渲染（排行榜 / 你可能喜欢共用） ================= */

function piaoRenderSongRows(piaoBox, piaoList, piaoStart) {
  piaoBox.innerHTML = piaoList.map(function (piaoSong, piaoI) {
    return '<piao class="piao-song-row" data-id="' + piaoSong.id + '">' +
      '<span class="piao-rank">' + (piaoStart + piaoI) + '</span>' +
      '<img src="' + piaoSong.cover + '" alt="' + piaoSong.title + '">' +
      '<div class="piao-song-meta"><p>' + piaoSong.title + (piaoSong.vip === 1 ? '<i class="piao-vip-tag">VIP</i>' : '') + '</p><span>' + piaoSong.artist + ' · ' + piaoSong.playlist_name + '</span></div>' +
      piaoIcon('play').replace('<svg ', '<svg class="piao-play-icon" ') +
      '</piao>';
  }).join('');
}

function piaoBindRowNav(piaoBox) {
  // 点击歌曲行 → 歌曲详情页（歌词/播放）
  piaoBox.addEventListener('click', function (piaoE) {
    const piaoRow = piaoE.target.closest('.piao-song-row');
    if (piaoRow) location.href = 'song.html?id=' + piaoRow.dataset.id;
  });
}

/* ================= 3. 推荐歌单网格 ================= */

async function piaoLoadPlaylists() {
  const piaoResp = await piaoFetch('/api/playlist/list?page=1&size=6');
  const piaoBox = document.getElementById('piaoPlaylistGrid');
  piaoBox.innerHTML = piaoResp.data.list.map(function (piaoPl) {
    return '<piao data-id="' + piaoPl.id + '">' +
      '<a href="detail.html?id=' + piaoPl.id + '">' +
      '<img src="' + piaoPl.cover + '" alt="' + piaoPl.name + '">' +
      '<p class="piao-grid-name">' + piaoPl.name + '</p>' +
      '<span class="piao-grid-count">' + piaoPl.song_count + '首 · ' + piaoPl.category + '</span>' +
      '</a></piao>';
  }).join('');
}

/* ================= 4. canvas 粒子背景动画（requestAnimationFrame） ================= */

function piaoInitCanvas() {
  const piaoCanvas = document.getElementById('piaoCanvasBg');
  if (!piaoCanvas) return;
  const piaoCtx = piaoCanvas.getContext('2d');
  let piaoWidth, piaoHeight;

  function piaoResize() {
    piaoWidth = piaoCanvas.width = piaoCanvas.offsetWidth;
    piaoHeight = piaoCanvas.height = piaoCanvas.offsetHeight;
  }
  piaoResize();
  window.addEventListener('resize', piaoResize);

  const piaoParticles = Array.from({ length: 18 }, function () {
    return {
      x: Math.random() * piaoWidth,
      y: Math.random() * piaoHeight,
      r: 1.5 + Math.random() * 3,
      vx: 0.3 + Math.random() * 0.7,
      vy: -0.2 - Math.random() * 0.5,
      alpha: 0.25 + Math.random() * 0.4
    };
  });

  function piaoDraw() {
    piaoCtx.clearRect(0, 0, piaoWidth, piaoHeight);
    piaoParticles.forEach(function (piaoP) {
      piaoP.x += piaoP.vx;
      piaoP.y += piaoP.vy;
      if (piaoP.x > piaoWidth + 10) piaoP.x = -10;
      if (piaoP.y < -10) piaoP.y = piaoHeight + 10;
      piaoCtx.beginPath();
      piaoCtx.arc(piaoP.x, piaoP.y, piaoP.r, 0, Math.PI * 2);
      piaoCtx.fillStyle = 'rgba(255, 255, 255, ' + piaoP.alpha + ')';
      piaoCtx.fill();
    });
    requestAnimationFrame(piaoDraw);
  }
  piaoDraw();
}

/* ================= 启动 ================= */

(async function piaoMain() {
  piaoInitCarousel();

  // 排行榜（播放量 Top 6）与你可能喜欢（第 7-12 名）
  const piaoResp = await piaoFetch('/api/song/list?page=1&size=12');
  const piaoRankBox = document.getElementById('piaoRankList');
  const piaoLikeBox = document.getElementById('piaoLikeList');
  const piaoAll = piaoResp.data.list;

  piaoRenderSongRows(piaoRankBox, piaoAll.slice(0, 6), 1);
  piaoBindRowNav(piaoRankBox);
  piaoRenderSongRows(piaoLikeBox, piaoAll.slice(6, 12), 7);
  piaoBindRowNav(piaoLikeBox);

  piaoLoadPlaylists();
  piaoInitCanvas();
})();
