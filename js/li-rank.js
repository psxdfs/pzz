/**
 * 文件名：li-rank.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-13
 * 功能：排行榜页脚本——热歌榜（播放量）/ 新歌榜（上架时间）/ VIP 榜（会员歌曲）
 *       三个榜单 tab 切换，前三名金银铜奖牌样式，点击跳歌曲详情
 */

liPageInit(null);

const liRankList = document.getElementById('liRankList');

// 渲染榜单（前三名奖牌样式）
function liRenderRank(liSongs) {
  const liMedals = ['🥇', '🥈', '🥉'];
  liRankList.innerHTML = liSongs.map(function (liSong, liI) {
    const liRankNo = liI < 3 ? '<span class="li-medal">' + liMedals[liI] + '</span>'
      : '<span class="li-rank-num">' + (liI + 1) + '</span>';
    return '<li class="li-song-row" data-id="' + liSong.id + '">' +
      liRankNo +
      '<img src="' + liSong.cover + '" alt="' + liSong.title + '">' +
      '<div class="li-song-meta"><p>' + liSong.title + (liSong.vip === 1 ? '<i class="li-vip-tag">VIP</i>' : '') + '</p>' +
      '<span>' + liSong.artist + ' · ' + liFormatPlays(liSong.plays) + '次播放</span></div>' +
      liIcon('play').replace('<svg ', '<svg class="li-play-icon" ') +
      '</li>';
  }).join('');
}

// 按榜单类型拉取数据
async function liLoadRank(liTab) {
  const liBox = liRankList;
  if (liTab === 'hot') {
    // 热歌榜：播放量降序
    const liResp = await liFetch('/api/song/list?page=1&size=15');
    liRenderRank(liResp.data.list);
  } else if (liTab === 'new') {
    // 新歌榜：id 倒序（后入库的为新歌）
    const liResp = await liFetch('/api/song/list?page=1&size=15');
    const liList = liResp.data.list.slice().sort(function (liA, liB) { return liB.id - liA.id; });
    liRenderRank(liList);
  } else {
    // VIP 榜：遍历歌单找出 VIP 歌曲合集（会员专属热门）
    const liResp = await liFetch('/api/song/list?page=1&size=50');
    const liVip = liResp.data.list.filter(function (liS) { return liS.vip === 1; });
    liRenderRank(liVip.length ? liVip : liResp.data.list.slice(0, 6));
  }
}

// tab 切换
document.getElementById('liRankTabs').addEventListener('click', function (liE) {
  const liBtn = liE.target.closest('button');
  if (!liBtn) return;
  document.querySelectorAll('#liRankTabs button').forEach(function (liB) { liB.classList.remove('li-on'); });
  liBtn.classList.add('li-on');
  liLoadRank(liBtn.dataset.tab);
});

// 点击歌曲行跳详情
liRankList.addEventListener('click', function (liE) {
  const liRow = liE.target.closest('.li-song-row');
  if (liRow) location.href = 'song.html?id=' + liRow.dataset.id;
});

liLoadRank('hot');
