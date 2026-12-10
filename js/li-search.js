/**
 * 文件名：li-search.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：搜索页——搜索接口调用（防抖）、搜索历史 localStorage 读写、热搜词渲染
 */

liPageInit('search.html');

let liDebounceTimer = null;

/* ================= 搜索历史（本地存储效果） ================= */

function liRenderHistory() {
  const liList = liStoreGet('searchHistory', []);
  const liBox = document.getElementById('liHistoryWords');
  document.getElementById('liHistorySec').style.display = liList.length ? 'block' : 'none';
  liBox.innerHTML = liList.map(function (liKw) {
    return '<button data-kw="' + liKw + '">' + liKw + '</button>';
  }).join('');
}

function liSaveHistory(liKw) {
  let liList = liStoreGet('searchHistory', []);
  liList = liList.filter(function (liK) { return liK !== liKw; });
  liList.unshift(liKw);
  liStoreSet('searchHistory', liList.slice(0, 10));
  liRenderHistory();
}

document.getElementById('liClearHistory').addEventListener('click', function () {
  liStoreDel('searchHistory');
  liRenderHistory();
  liToast('历史已清空');
});

document.getElementById('liHistoryWords').addEventListener('click', function (liE) {
  const liBtn = liE.target.closest('button');
  if (!liBtn) return;
  document.getElementById('liSearchInput').value = liBtn.dataset.kw;
  liDoSearch(liBtn.dataset.kw);
});

/* ================= 热搜词：取播放量 Top 8 的歌曲名 ================= */

async function liLoadHotWords() {
  const liResp = await liFetch('/api/song/list?page=1&size=8');
  document.getElementById('liHotWords').innerHTML = liResp.data.list.map(function (liSong) {
    return '<button data-kw="' + liSong.title + '">' + liSong.title + '</button>';
  }).join('');
}
document.getElementById('liHotWords').addEventListener('click', function (liE) {
  const liBtn = liE.target.closest('button');
  if (!liBtn) return;
  document.getElementById('liSearchInput').value = liBtn.dataset.kw;
  liDoSearch(liBtn.dataset.kw);
});

/* ================= 搜索执行 ================= */

async function liDoSearch(liKw) {
  liKw = (liKw || '').trim();
  if (!liKw) return;
  liSaveHistory(liKw);

  const liResp = await liFetch('/api/song/search?kw=' + encodeURIComponent(liKw) + '&page=1&size=20');
  const liData = liResp.data;
  document.getElementById('liResultSec').style.display = 'block';
  document.getElementById('liResultCount').textContent = '共 ' + liData.total + ' 条';

  const liBox = document.getElementById('liResultList');
  if (!liData.list.length) {
    liBox.innerHTML = '<li class="li-empty">未找到与“' + liKw + '”相关的歌曲</li>';
    return;
  }
  liBox.innerHTML = liData.list.map(function (liSong) {
    return '<li class="li-song-row" data-id="' + liSong.id + '">' +
      '<span class="li-rank">' + liIcon('music').replace('<svg ', '<svg style="width:1rem;height:1rem" ') + '</span>' +
      '<img src="' + liSong.cover + '" alt="' + liSong.title + '">' +
      '<div class="li-song-meta"><p>' + liSong.title + '</p>' +
      '<span>' + liSong.artist + ' · 《' + liSong.album + '》 · ' + liFormatPlays(liSong.plays) + '次播放</span></div>' +
      liIcon('play').replace('<svg ', '<svg class="li-play-icon" ') +
      '</li>';
  }).join('');
}

// 结果点击播放
let liResultCache = {};
document.getElementById('liResultList').addEventListener('click', async function (liE) {
  const liRow = liE.target.closest('.li-song-row');
  if (!liRow) return;
  const liId = liRow.dataset.id;
  if (!liResultCache[liId]) {
    const liResp = await liFetch('/api/song/detail?id=' + liId);
    if (liResp.code === 0) liResultCache[liId] = liResp.data;
  }
  if (liResultCache[liId]) liPlayer.liPlay(liResultCache[liId]);
});

/* ================= 输入事件：防抖 400ms 实时过滤 + 回车立即搜索 ================= */

const liInput = document.getElementById('liSearchInput');
liInput.addEventListener('input', function () {
  clearTimeout(liDebounceTimer);
  const liKw = liInput.value.trim();
  if (!liKw) {
    document.getElementById('liResultSec').style.display = 'none';
    return;
  }
  liDebounceTimer = setTimeout(function () { liDoSearch(liKw); }, 400);
});
liInput.addEventListener('keydown', function (liE) {
  if (liE.key === 'Enter') {
    clearTimeout(liDebounceTimer);
    liDoSearch(liInput.value);
  }
});

liRenderHistory();
liLoadHotWords();
