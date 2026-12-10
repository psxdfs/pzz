/**
 * 文件名：li-list.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：歌单列表页——分类筛选、分页加载更多
 */

liPageInit('list.html');

let liPage = 1;
const liSize = 6;
let liCategory = '全部';
let liHasMore = true;

async function liLoadList() {
  const liResp = await liFetch('/api/playlist/list?page=' + liPage + '&size=' + liSize + '&category=' + encodeURIComponent(liCategory));
  const liData = liResp.data;

  // 分类 chips 仅在首次加载时渲染
  const liChipBox = document.getElementById('liCatChips');
  if (liPage === 1 && liChipBox.children.length <= 1) {
    ['全部'].concat(liData.categories).forEach(function (liCat) {
      const liBtn = document.createElement('button');
      liBtn.textContent = liCat;
      if (liCat === liCategory) liBtn.classList.add('li-on');
      liBtn.addEventListener('click', function () {
        liCategory = liCat;
        liPage = 1;
        liHasMore = true;
        document.getElementById('liPlaylistList').innerHTML = '';
        document.getElementById('liEmptyTip').style.display = 'none';
        liChipBox.querySelectorAll('button').forEach(function (liB) { liB.classList.remove('li-on'); });
        liBtn.classList.add('li-on');
        liLoadList();
      });
      liChipBox.appendChild(liBtn);
    });
  }

  const liBox = document.getElementById('liPlaylistList');
  liBox.insertAdjacentHTML('beforeend', liData.list.map(function (liPl) {
    return '<li><a href="detail.html?id=' + liPl.id + '">' +
      '<img src="' + liPl.cover + '" alt="' + liPl.name + '">' +
      '<p class="li-grid-name">' + liPl.name + '</p>' +
      '<span class="li-grid-count">' + liPl.song_count + '首 · ' + liPl.category + '</span>' +
      '</a></li>';
  }).join(''));

  liHasMore = liPage * liSize < liData.total;
  if (!liHasMore) {
    document.getElementById('liLoadMore').style.display = 'none';
    document.getElementById('liEmptyTip').style.display = 'block';
    document.getElementById('liEmptyTip').textContent = liData.total ? '没有更多歌单了～' : '该分类暂无歌单';
  }
}

document.getElementById('liLoadMore').addEventListener('click', function () {
  if (!liHasMore) return;
  liPage += 1;
  liLoadList();
});

liLoadList();
