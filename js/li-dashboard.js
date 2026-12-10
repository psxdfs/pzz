/**
 * 文件名：li-dashboard.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：仪表盘脚本——加载统计接口数据，渲染统计卡片与 3 个 ECharts 图表
 */

(async function liMain() {
  const liUser = await liAdminGuard();
  if (!liUser) return;
  liAdminLayout('index.html', '仪表盘');
  document.getElementById('liAdminWho').textContent = '管理员：' + liUser.nickname;

  const liResp = await liFetch('/api/admin/stat/overview');
  if (liResp.code !== 0) { liToast(liResp.message); return; }
  const liStat = liResp.data;

  // 统计卡片
  document.getElementById('liNumSong').textContent = liStat.totals.song;
  document.getElementById('liNumPlaylist').textContent = liStat.totals.playlist;
  document.getElementById('liNumUser').textContent = liStat.totals.user;
  document.getElementById('liNumPlays').textContent = liFormatPlays(liStat.totals.plays);

  const liPink = '#e84c88';

  // 饼图：各分类歌曲数量
  echarts.init(document.getElementById('liChartPie')).setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, itemWidth: 10, itemHeight: 10, textStyle: { fontSize: 11 } },
    series: [{
      type: 'pie',
      radius: ['38%', '62%'],
      center: ['50%', '44%'],
      label: { fontSize: 11 },
      data: liStat.categoryDist
    }]
  });

  // 折线图：近 7 天新增用户
  echarts.init(document.getElementById('liChartLine')).setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 36, right: 16, top: 24, bottom: 30 },
    xAxis: { type: 'category', data: liStat.weeklyNew.map(function (liR) { return liR.day.slice(5); }) },
    yAxis: { type: 'value', minInterval: 1 },
    series: [{
      type: 'line',
      data: liStat.weeklyNew.map(function (liR) { return liR.value; }),
      smooth: true,
      itemStyle: { color: liPink },
      areaStyle: { color: 'rgba(232, 76, 136, 0.12)' }
    }]
  });

  // 柱状图：播放量 Top 10
  echarts.init(document.getElementById('liChartBar')).setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 110, right: 40, top: 16, bottom: 30 },
    xAxis: { type: 'value' },
    yAxis: {
      type: 'category',
      data: liStat.topSongs.map(function (liR) { return liR.name; }).reverse(),
      axisLabel: { fontSize: 11 }
    },
    series: [{
      type: 'bar',
      data: liStat.topSongs.map(function (liR) { return liR.value; }).reverse(),
      barWidth: 12,
      itemStyle: { color: liPink, borderRadius: [0, 6, 6, 0] }
    }]
  });

  // 窗口尺寸变化时图表自适应
  window.addEventListener('resize', function () {
    document.querySelectorAll('.li-a-chart').forEach(function (liEl) {
      const liInst = echarts.getInstanceByDom(liEl);
      if (liInst) liInst.resize();
    });
  });
})();
