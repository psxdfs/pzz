/**
 * 文件名：piao-search.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-10
 * 功能：搜索页——搜索接口调用（防抖）、搜索历史 localStorage 读写、热搜词渲染
 */

piaoPageInit('search.html');

let piaoDebounceTimer = null;

/* ================= 搜索历史（本地存储效果） ================= */

function piaoRenderHistory() {
  const piaoList = piaoStoreGet('searchHistory', []);
  const piaoBox = document.getElementById('piaoHistoryWords');
  document.getElementById('piaoHistorySec').style.display = piaoList.length ? 'block' : 'none';
  piaoBox.innerHTML = piaoList.map(function (piaoKw) {
    return '<button data-kw="' + piaoKw + '">' + piaoKw + '</button>';
  }).join('');
}

function piaoSaveHistory(piaoKw) {
  let piaoList = piaoStoreGet('searchHistory', []);
  piaoList = piaoList.filter(function (piaoK) { return piaoK !== piaoKw; });
  piaoList.unshift(piaoKw);
  piaoStoreSet('searchHistory', piaoList.slice(0, 10));
  piaoRenderHistory();
}

document.getElementById('piaoClearHistory').addEventListener('click', function () {
  piaoStoreDel('searchHistory');
  piaoRenderHistory();
  piaoToast('历史已清空');
});

document.getElementById('piaoHistoryWords').addEventListener('click', function (piaoE) {
  const piaoBtn = piaoE.target.closest('button');
  if (!piaoBtn) return;
  document.getElementById('piaoSearchInput').value = piaoBtn.dataset.kw;
  piaoDoSearch(piaoBtn.dataset.kw);
});

/* ================= 热搜词：取播放量 Top 8 的歌曲名 ================= */

async function piaoLoadHotWords() {
  const piaoResp = await piaoFetch('/api/song/list?page=1&size=8');
  document.getElementById('piaoHotWords').innerHTML = piaoResp.data.list.map(function (piaoSong) {
    return '<button data-kw="' + piaoSong.title + '">' + piaoSong.title + '</button>';
  }).join('');
}
document.getElementById('piaoHotWords').addEventListener('click', function (piaoE) {
  const piaoBtn = piaoE.target.closest('button');
  if (!piaoBtn) return;
  document.getElementById('piaoSearchInput').value = piaoBtn.dataset.kw;
  piaoDoSearch(piaoBtn.dataset.kw);
});

/* ================= 搜索执行 ================= */

async function piaoDoSearch(piaoKw) {
  piaoKw = (piaoKw || '').trim();
  if (!piaoKw) return;
  piaoSaveHistory(piaoKw);

  const piaoResp = await piaoFetch('/api/song/search?kw=' + encodeURIComponent(piaoKw) + '&page=1&size=20');
  const piaoData = piaoResp.data;
  document.getElementById('piaoResultSec').style.display = 'block';
  document.getElementById('piaoResultCount').textContent = '共 ' + piaoData.total + ' 条';

  const piaoBox = document.getElementById('piaoResultList');
  if (!piaoData.list.length) {
    piaoBox.innerHTML = '<piao class="piao-empty">未找到与“' + piaoKw + '”相关的歌曲</piao>';
    return;
  }
  piaoBox.innerHTML = piaoData.list.map(function (piaoSong) {
    return '<piao class="piao-song-row" data-id="' + piaoSong.id + '">' +
      '<span class="piao-rank">' + piaoIcon('music').replace('<svg ', '<svg style="width:1rem;height:1rem" ') + '</span>' +
      '<img src="' + piaoSong.cover + '" alt="' + piaoSong.title + '">' +
      '<div class="piao-song-meta"><p>' + piaoSong.title + (piaoSong.vip === 1 ? '<i class="piao-vip-tag">VIP</i>' : '') + '</p>' +
      '<span>' + piaoSong.artist + ' · 《' + piaoSong.album + '》 · ' + piaoFormatPlays(piaoSong.plays) + '次播放</span></div>' +
      piaoIcon('play').replace('<svg ', '<svg class="piao-play-icon" ') +
      '</piao>';
  }).join('');
}

// 结果点击 → 歌曲详情页
document.getElementById('piaoResultList').addEventListener('click', function (piaoE) {
  const piaoRow = piaoE.target.closest('.piao-song-row');
  if (piaoRow) location.href = 'song.html?id=' + piaoRow.dataset.id;
});

/* ================= 输入事件：防抖 400ms 实时过滤 + 回车立即搜索 ================= */

const piaoInput = document.getElementById('piaoSearchInput');
piaoInput.addEventListener('input', function () {
  clearTimeout(piaoDebounceTimer);
  const piaoKw = piaoInput.value.trim();
  if (!piaoKw) {
    document.getElementById('piaoResultSec').style.display = 'none';
    return;
  }
  piaoDebounceTimer = setTimeout(function () { piaoDoSearch(piaoKw); }, 400);
});
piaoInput.addEventListener('keydown', function (piaoE) {
  if (piaoE.key === 'Enter') {
    clearTimeout(piaoDebounceTimer);
    piaoDoSearch(piaoInput.value);
  }
});

piaoRenderHistory();
piaoLoadHotWords();
