/**
 * 文件名：piao-community.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-19
 * 功能：社区页脚本（还原咪咕音乐 App「社区」tab）——分类 tab 切换、
 *       动态卡片渲染（数据取自歌曲接口，作者取歌手名）、点赞（localStorage）、
 *       发布/铃铛交互
 */

piaoPageInit('community.html');

let piaoCommSongs = [];
const piaoCommSize = 8; // 每个分类展示条数

/* ================= 动态卡片渲染 ================= */

function piaoLikedSet() {
  return new Set(piaoStoreGet('communityLikes', []));
}

// 关注 tab：优先展示已收藏/喜欢的歌曲作者的动态，无则回退到最新
function piaoPickPosts(piaoTabText) {
  const piaoAll = piaoCommSongs.slice();
  if (piaoTabText === '关注') {
    const piaoLikedSongs = piaoStoreGet('likedSongs', []).map(function (piaoS) { return piaoS.id; });
    const piaoFollow = piaoAll.filter(function (piaoS) { return piaoLikedSongs.indexOf(piaoS.id) !== -1; });
    return (piaoFollow.length ? piaoFollow : piaoAll).slice(0, piaoCommSize);
  }
  if (piaoTabText === '国风') {
    const piaoMatch = piaoAll.filter(function (piaoS) {
      return /国风|古风|华夏|兰亭|江南|凉凉|红昭/.test(piaoS.title + piaoS.playlist_name + piaoS.artist);
    });
    return (piaoMatch.length >= 2 ? piaoMatch : piaoAll.slice(8)).slice(0, piaoCommSize);
  }
  if (piaoTabText === '流行') return piaoAll.slice(0, piaoCommSize);
  if (piaoTabText === '校园') return piaoAll.slice(4, 4 + piaoCommSize);
  if (piaoTabText === 'AI') return piaoAll.slice(12, 12 + piaoCommSize);
  return piaoAll.slice(2, 2 + piaoCommSize); // 推荐
}

function piaoRenderPosts(piaoTabText) {
  const piaoBox = document.getElementById('piaoCommGrid');
  const piaoLiked = piaoLikedSet();
  const piaoPosts = piaoPickPosts(piaoTabText);
  piaoBox.innerHTML = piaoPosts.map(function (piaoSong) {
    const piaoOn = piaoLiked.has(piaoSong.id);
    const piaoLikeNum = Math.max(10, Math.round(piaoSong.plays / 800)) + (piaoOn ? 1 : 0);
    return '<piao class="piao-comm-card" data-id="' + piaoSong.id + '">' +
      '<div class="piao-comm-cover"><img src="' + piaoSong.cover + '" alt="' + piaoSong.title + '">' +
      '<span class="piao-comm-play"><svg aria-hidden="true"><use href="#piao-i-play"></use></svg></span></div>' +
      '<h3>' + piaoSong.title + '</h3>' +
      '<div class="piao-comm-foot">' +
      '<span class="piao-comm-author"><img src="images/piao-avatar.svg" alt="头像">' + piaoSong.artist + '</span>' +
      '<button class="piao-comm-like' + (piaoOn ? ' piao-liked' : '') + '" data-like="' + piaoSong.id + '" type="button">' +
      '<svg aria-hidden="true"><use href="#piao-i-heart"></use></svg><i>' + piaoLikeNum + '</i></button>' +
      '</div></piao>';
  }).join('');
}

/* ================= 事件绑定 ================= */

(async function piaoCommMain() {
  const piaoResp = await piaoFetch('/api/song/list?page=1&size=30');
  piaoCommSongs = piaoResp.code === 0 ? piaoResp.data.list : [];
  piaoRenderPosts('推荐');

  // 分类 tab：选项卡切换效果
  const piaoTabs = document.getElementById('piaoCommTabs');
  piaoTabs.addEventListener('click', function (piaoE) {
    const piaoBtn = piaoE.target.closest('button');
    if (!piaoBtn) return;
    piaoTabs.querySelectorAll('button').forEach(function (piaoB) { piaoB.classList.remove('piao-on'); });
    piaoBtn.classList.add('piao-on');
    piaoRenderPosts(piaoBtn.textContent);
  });

  // 卡片：点击进歌曲详情；点赞按钮切换（localStorage 持久化）
  document.getElementById('piaoCommGrid').addEventListener('click', function (piaoE) {
    const piaoLikeBtn = piaoE.target.closest('[data-like]');
    if (piaoLikeBtn) {
      const piaoId = Number(piaoLikeBtn.dataset.like);
      const piaoLiked = piaoStoreGet('communityLikes', []);
      const piaoPos = piaoLiked.indexOf(piaoId);
      if (piaoPos === -1) {
        piaoLiked.push(piaoId);
        piaoToast('点赞成功');
      } else {
        piaoLiked.splice(piaoPos, 1);
        piaoToast('已取消点赞');
      }
      piaoStoreSet('communityLikes', piaoLiked);
      piaoLikeBtn.classList.toggle('piao-liked', piaoPos === -1);
      piaoLikeBtn.querySelector('i').textContent =
        Math.max(10, Math.round(piaoCommSongs.filter(function (piaoS) { return piaoS.id === piaoId; })[0].plays / 800)) + (piaoPos === -1 ? 1 : 0);
      return;
    }
    const piaoCard = piaoE.target.closest('.piao-comm-card');
    if (piaoCard) location.href = 'song.html?id=' + piaoCard.dataset.id;
  });

  // 发布按钮
  document.getElementById('piaoFab').addEventListener('click', function () {
    piaoToast('发布动态功能演示：支持图文与短视频');
  });

  // 消息铃铛
  document.getElementById('piaoBell').addEventListener('click', function () {
    piaoToast('暂无新消息');
  });
})();
