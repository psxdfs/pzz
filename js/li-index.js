/**
 * 文件名：li-index.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：首页脚本——轮播图（自动播放+指示点）、tab 选项卡切换榜单、
 *       歌单网格渲染、canvas 粒子背景动画
 */

liPageInit('index.html');

/* ================= 1. 轮播图（自动播放 + 点击指示点切换） ================= */

function liInitCarousel() {
  const liTrack = document.getElementById('liBannerTrack');
  const liDots = document.getElementById('liBannerDots');
  const liTotal = liTrack.children.length;
  let liIndex = 0;
  let liTimer = null;

  function liGo(liTarget) {
    liIndex = (liTarget + liTotal) % liTotal;
    liTrack.style.transform = 'translateX(-' + liIndex * 100 + '%)';
    Array.prototype.forEach.call(liDots.children, function (liDot, liI) {
      liDot.classList.toggle('li-on', liI === liIndex);
    });
  }

  function liStart() {
    clearInterval(liTimer);
    liTimer = setInterval(function () { liGo(liIndex + 1); }, 3000);
  }

  Array.prototype.forEach.call(liDots.children, function (liDot, liI) {
    liDot.addEventListener('click', function () { liGo(liI); liStart(); });
  });

  // 触摸滑动切换
  let liStartX = 0;
  liTrack.addEventListener('touchstart', function (liE) { liStartX = liE.touches[0].clientX; }, { passive: true });
  liTrack.addEventListener('touchend', function (liE) {
    const liDelta = liE.changedTouches[0].clientX - liStartX;
    if (Math.abs(liDelta) > 40) liGo(liIndex + (liDelta < 0 ? 1 : -1));
    liStart();
  }, { passive: true });

  liStart();
}

/* ================= 2. tab 选项卡：切换榜单数据 ================= */

function liInitTabs() {
  const liTabBox = document.getElementById('liHotTabs');
  const liListBox = document.getElementById('liSongList');

  async function liLoadTab(liTab) {
    const liUrl = liTab === 'all' ? '/api/song/list?page=1&size=6' : '/api/song/list?page=1&size=6&playlist_id=' + liTab;
    const liResp = await liFetch(liUrl);
    liResp.data.list.forEach(function (liSong) { liRowLiCache[liSong.id] = liSong; });
    liListBox.innerHTML = liResp.data.list.map(function (liSong, liI) {
      return '<li class="li-song-row" data-id="' + liSong.id + '">' +
        '<span class="li-rank">' + (liI + 1) + '</span>' +
        '<img src="' + liSong.cover + '" alt="' + liSong.title + '">' +
        '<div class="li-song-meta"><p>' + liSong.title + '</p><span>' + liSong.artist + ' · ' + liSong.playlist_name + '</span></div>' +
        liIcon('play').replace('<svg ', '<svg class="li-play-icon" ') +
        '</li>';
    }).join('');
  }

  liTabBox.addEventListener('click', function (liE) {
    const liBtn = liE.target.closest('button');
    if (!liBtn) return;
    liTabBox.querySelectorAll('button').forEach(function (liB) { liB.classList.remove('li-on'); });
    liBtn.classList.add('li-on');
    liLoadTab(liBtn.dataset.tab);
  });
}

// 缓存当前榜单数据供播放使用
const liRowLiCache = {};

/* ================= 3. 歌单精选网格 ================= */

async function liLoadPlaylists() {
  const liResp = await liFetch('/api/playlist/list?page=1&size=6');
  const liBox = document.getElementById('liPlaylistGrid');
  liBox.innerHTML = liResp.data.list.map(function (liPl) {
    return '<li data-id="' + liPl.id + '">' +
      '<a href="detail.html?id=' + liPl.id + '">' +
      '<img src="' + liPl.cover + '" alt="' + liPl.name + '">' +
      '<p class="li-grid-name">' + liPl.name + '</p>' +
      '<span class="li-grid-count">' + liPl.song_count + '首 · ' + liPl.category + '</span>' +
      '</a></li>';
  }).join('');
}

/* ================= 4. canvas 粒子背景动画（requestAnimationFrame） ================= */

function liInitCanvas() {
  const liCanvas = document.getElementById('liCanvasBg');
  if (!liCanvas) return;
  const liCtx = liCanvas.getContext('2d');
  let liWidth, liHeight;

  function liResize() {
    liWidth = liCanvas.width = liCanvas.offsetWidth;
    liHeight = liCanvas.height = liCanvas.offsetHeight;
  }
  liResize();
  window.addEventListener('resize', liResize);

  // 生成漂浮音符粒子
  const liParticles = Array.from({ length: 18 }, function () {
    return {
      x: Math.random() * liWidth,
      y: Math.random() * liHeight,
      r: 1.5 + Math.random() * 3,
      vx: 0.3 + Math.random() * 0.7,
      vy: -0.2 - Math.random() * 0.5,
      alpha: 0.25 + Math.random() * 0.4
    };
  });

  function liDraw() {
    liCtx.clearRect(0, 0, liWidth, liHeight);
    liParticles.forEach(function (liP) {
      liP.x += liP.vx;
      liP.y += liP.vy;
      if (liP.x > liWidth + 10) liP.x = -10;
      if (liP.y < -10) liP.y = liHeight + 10;
      liCtx.beginPath();
      liCtx.arc(liP.x, liP.y, liP.r, 0, Math.PI * 2);
      liCtx.fillStyle = 'rgba(255, 255, 255, ' + liP.alpha + ')';
      liCtx.fill();
    });
    requestAnimationFrame(liDraw);
  }
  liDraw();
}

/* ================= 启动 ================= */

(async function liMain() {
  liInitCarousel();
  liInitTabs();

  // 首次加载“热门”榜并缓存数据
  const liResp = await liFetch('/api/song/list?page=1&size=6');
  const liListBox = document.getElementById('liSongList');
  liResp.data.list.forEach(function (liSong) { liRowLiCache[liSong.id] = liSong; });
  liListBox.innerHTML = liResp.data.list.map(function (liSong, liI) {
    return '<li class="li-song-row" data-id="' + liSong.id + '">' +
      '<span class="li-rank">' + (liI + 1) + '</span>' +
      '<img src="' + liSong.cover + '" alt="' + liSong.title + '">' +
      '<div class="li-song-meta"><p>' + liSong.title + '</p><span>' + liSong.artist + ' · ' + liSong.playlist_name + '</span></div>' +
      liIcon('play').replace('<svg ', '<svg class="li-play-icon" ') +
      '</li>';
  }).join('');

  // 点击歌曲行 → 歌曲详情页（歌词/播放）
  liListBox.addEventListener('click', function (liE) {
    const liRow = liE.target.closest('.li-song-row');
    if (liRow) location.href = 'song.html?id=' + liRow.dataset.id;
  });

  liLoadPlaylists();
  liInitCanvas();
})();
