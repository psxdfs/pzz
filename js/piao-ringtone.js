/**
 * 文件名：piao-ringtone.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-19
 * 功能：彩铃页脚本（还原咪咕音乐 App「彩铃」tab）——音频彩铃分类 tab 切换
 *       （接口获取歌曲列表）、设彩铃交互（Toast 提示）、制作彩铃入口
 */

piaoPageInit('ringtone.html');

/* ================= 音频彩铃列表（接口获取 + 分类 tab 切换） ================= */

let piaoRingSongs = [];   // 全量歌曲缓存
const piaoRingSize = 4;   // 每个 tab 展示条数

// 按分类取歌：彩铃新声/飙升热榜/免费专区/国风雅韵
function piaoPickRing(piaoTabText) {
  const piaoAll = piaoRingSongs.slice();
  if (piaoTabText === '飙升热榜') {
    return piaoAll.sort(function (piaoA, piaoB) { return piaoB.plays - piaoA.plays; }).slice(0, piaoRingSize);
  }
  if (piaoTabText === '免费专区') {
    return piaoAll.filter(function (piaoS) { return piaoS.vip !== 1; }).slice(0, piaoRingSize);
  }
  if (piaoTabText === '国风雅韵') {
    const piaoMatch = piaoAll.filter(function (piaoS) {
      return /国风|古风|华夏|兰亭|江南/.test(piaoS.title + piaoS.playlist_name + piaoS.artist);
    });
    return (piaoMatch.length >= 2 ? piaoMatch : piaoAll.slice(10)).slice(0, piaoRingSize);
  }
  return piaoAll.slice(6, 6 + piaoRingSize); // 彩铃新声
}

function piaoRenderRingList(piaoTabText) {
  const piaoBox = document.getElementById('piaoRingList');
  const piaoList = piaoPickRing(piaoTabText);
  piaoBox.innerHTML = piaoList.map(function (piaoSong) {
    return '<piao class="piao-ring-row" data-id="' + piaoSong.id + '">' +
      '<img src="' + piaoSong.cover + '" alt="' + piaoSong.title + '">' +
      '<div class="piao-ring-meta"><p>' + piaoSong.title + '</p><span>' + piaoSong.artist + '</span></div>' +
      '<button class="piao-set-btn" data-set="' + piaoSong.id + '" type="button">设彩铃</button>' +
      '</piao>';
  }).join('');
}

/* ================= 事件绑定 ================= */

(async function piaoRingMain() {
  const piaoResp = await piaoFetch('/api/song/list?page=1&size=30');
  piaoRingSongs = piaoResp.code === 0 ? piaoResp.data.list : [];
  piaoRenderRingList('彩铃新声');

  // 分类 tab：选项卡切换效果
  const piaoTabs = document.getElementById('piaoRingTabs');
  piaoTabs.addEventListener('click', function (piaoE) {
    const piaoBtn = piaoE.target.closest('button');
    if (!piaoBtn) return;
    piaoTabs.querySelectorAll('button').forEach(function (piaoB) { piaoB.classList.remove('piao-on'); });
    piaoBtn.classList.add('piao-on');
    piaoRenderRingList(piaoBtn.textContent);
  });

  // 设彩铃（列表）+ 视频彩铃卡片：统一 Toast 演示
  document.querySelector('.piao-ring-main').addEventListener('click', function (piaoE) {
    const piaoSet = piaoE.target.closest('[data-set]');
    if (piaoSet) {
      const piaoSong = piaoRingSongs.filter(function (piaoS) { return String(piaoS.id) === piaoSet.dataset.set; })[0];
      piaoToast('「' + (piaoSong ? piaoSong.title : '该彩铃') + '」已设为您的彩铃（演示）');
      return;
    }
    const piaoCard = piaoE.target.closest('.piao-video-card');
    if (piaoCard) piaoToast('「' + piaoCard.dataset.name + '」已设为您的视频彩铃（演示）');
  });

  // 制作彩铃入口
  document.getElementById('piaoRingMake').addEventListener('click', function () {
    piaoToast('彩铃制作功能演示：选择片段并上传即可生成专属彩铃');
  });
})();
