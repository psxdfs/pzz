/**
 * 文件名：piao-list.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-10
 * 功能：歌单列表页——分类筛选、分页加载更多
 */

piaoPageInit('list.html');

let piaoPage = 1;
const piaoSize = 6;
let piaoCategory = '全部';
let piaoHasMore = true;

async function piaoLoadList() {
  const piaoResp = await piaoFetch('/api/playlist/list?page=' + piaoPage + '&size=' + piaoSize + '&category=' + encodeURIComponent(piaoCategory));
  const piaoData = piaoResp.data;

  // 分类 chips 仅在首次加载时渲染
  const piaoChipBox = document.getElementById('piaoCatChips');
  if (piaoPage === 1 && piaoChipBox.children.length <= 1) {
    ['全部'].concat(piaoData.categories).forEach(function (piaoCat) {
      const piaoBtn = document.createElement('button');
      piaoBtn.textContent = piaoCat;
      if (piaoCat === piaoCategory) piaoBtn.classList.add('piao-on');
      piaoBtn.addEventListener('click', function () {
        piaoCategory = piaoCat;
        piaoPage = 1;
        piaoHasMore = true;
        document.getElementById('piaoPlaylistList').innerHTML = '';
        document.getElementById('piaoEmptyTip').style.display = 'none';
        piaoChipBox.querySelectorAll('button').forEach(function (piaoB) { piaoB.classList.remove('piao-on'); });
        piaoBtn.classList.add('piao-on');
        piaoLoadList();
      });
      piaoChipBox.appendChild(piaoBtn);
    });
  }

  const piaoBox = document.getElementById('piaoPlaylistList');
  piaoBox.insertAdjacentHTML('beforeend', piaoData.list.map(function (piaoPl) {
    return '<piao><a href="detail.html?id=' + piaoPl.id + '">' +
      '<img src="' + piaoPl.cover + '" alt="' + piaoPl.name + '">' +
      '<p class="piao-grid-name">' + piaoPl.name + '</p>' +
      '<span class="piao-grid-count">' + piaoPl.song_count + '首 · ' + piaoPl.category + '</span>' +
      '</a></piao>';
  }).join(''));

  piaoHasMore = piaoPage * piaoSize < piaoData.total;
  if (!piaoHasMore) {
    document.getElementById('piaoLoadMore').style.display = 'none';
    document.getElementById('piaoEmptyTip').style.display = 'block';
    document.getElementById('piaoEmptyTip').textContent = piaoData.total ? '没有更多歌单了～' : '该分类暂无歌单';
  }
}

document.getElementById('piaoLoadMore').addEventListener('click', function () {
  if (!piaoHasMore) return;
  piaoPage += 1;
  piaoLoadList();
});

piaoLoadList();
