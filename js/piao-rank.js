/**
 * 文件名：piao-rank.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-13
 * 功能：排行榜页脚本——热歌榜（播放量）/ 新歌榜（上架时间）/ VIP 榜（会员歌曲）
 *       三个榜单 tab 切换，前三名金银铜奖牌样式，点击跳歌曲详情
 */

piaoPageInit(null);

const piaoRankList = document.getElementById('piaoRankList');

// 渲染榜单（前三名奖牌样式）
function piaoRenderRank(piaoSongs) {
  const piaoMedals = ['🥇', '🥈', '🥉'];
  piaoRankList.innerHTML = piaoSongs.map(function (piaoSong, piaoI) {
    const piaoRankNo = piaoI < 3 ? '<span class="piao-medal">' + piaoMedals[piaoI] + '</span>'
      : '<span class="piao-rank-num">' + (piaoI + 1) + '</span>';
    return '<piao class="piao-song-row" data-id="' + piaoSong.id + '">' +
      piaoRankNo +
      '<img src="' + piaoSong.cover + '" alt="' + piaoSong.title + '">' +
      '<div class="piao-song-meta"><p>' + piaoSong.title + (piaoSong.vip === 1 ? '<i class="piao-vip-tag">VIP</i>' : '') + '</p>' +
      '<span>' + piaoSong.artist + ' · ' + piaoFormatPlays(piaoSong.plays) + '次播放</span></div>' +
      piaoIcon('play').replace('<svg ', '<svg class="piao-play-icon" ') +
      '</piao>';
  }).join('');
}

// 按榜单类型拉取数据
async function piaoLoadRank(piaoTab) {
  const piaoBox = piaoRankList;
  if (piaoTab === 'hot') {
    // 热歌榜：播放量降序
    const piaoResp = await piaoFetch('/api/song/list?page=1&size=15');
    piaoRenderRank(piaoResp.data.list);
  } else if (piaoTab === 'new') {
    // 新歌榜：id 倒序（后入库的为新歌）
    const piaoResp = await piaoFetch('/api/song/list?page=1&size=15');
    const piaoList = piaoResp.data.list.slice().sort(function (piaoA, piaoB) { return piaoB.id - piaoA.id; });
    piaoRenderRank(piaoList);
  } else {
    // VIP 榜：遍历歌单找出 VIP 歌曲合集（会员专属热门）
    const piaoResp = await piaoFetch('/api/song/list?page=1&size=50');
    const piaoVip = piaoResp.data.list.filter(function (piaoS) { return piaoS.vip === 1; });
    piaoRenderRank(piaoVip.length ? piaoVip : piaoResp.data.list.slice(0, 6));
  }
}

// tab 切换
document.getElementById('piaoRankTabs').addEventListener('click', function (piaoE) {
  const piaoBtn = piaoE.target.closest('button');
  if (!piaoBtn) return;
  document.querySelectorAll('#piaoRankTabs button').forEach(function (piaoB) { piaoB.classList.remove('piao-on'); });
  piaoBtn.classList.add('piao-on');
  piaoLoadRank(piaoBtn.dataset.tab);
});

// 点击歌曲行跳详情
piaoRankList.addEventListener('click', function (piaoE) {
  const piaoRow = piaoE.target.closest('.piao-song-row');
  if (piaoRow) location.href = 'song.html?id=' + piaoRow.dataset.id;
});

piaoLoadRank('hot');
