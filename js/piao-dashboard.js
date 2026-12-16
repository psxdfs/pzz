/**
 * 文件名：piao-dashboard.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-10
 * 功能：仪表盘脚本——加载统计接口数据，渲染统计卡片与 3 个 ECharts 图表
 */

(async function piaoMain() {
  const piaoUser = await piaoAdminGuard();
  if (!piaoUser) return;
  piaoAdminLayout('index.html', '仪表盘');
  document.getElementById('piaoAdminWho').textContent = '管理员：' + piaoUser.nickname;

  const piaoResp = await piaoFetch('/api/admin/stat/overview');
  if (piaoResp.code !== 0) { piaoToast(piaoResp.message); return; }
  const piaoStat = piaoResp.data;

  // 统计卡片
  document.getElementById('piaoNumSong').textContent = piaoStat.totals.song;
  document.getElementById('piaoNumPlaylist').textContent = piaoStat.totals.playlist;
  document.getElementById('piaoNumUser').textContent = piaoStat.totals.user;
  document.getElementById('piaoNumPlays').textContent = piaoFormatPlays(piaoStat.totals.plays);

  const piaoPink = '#e84c88';

  // 饼图：各分类歌曲数量
  echarts.init(document.getElementById('piaoChartPie')).setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0, itemWidth: 10, itemHeight: 10, textStyle: { fontSize: 11 } },
    series: [{
      type: 'pie',
      radius: ['38%', '62%'],
      center: ['50%', '44%'],
      label: { fontSize: 11 },
      data: piaoStat.categoryDist
    }]
  });

  // 折线图：近 7 天新增用户
  echarts.init(document.getElementById('piaoChartLine')).setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 36, right: 16, top: 24, bottom: 30 },
    xAxis: { type: 'category', data: piaoStat.weeklyNew.map(function (piaoR) { return piaoR.day.slice(5); }) },
    yAxis: { type: 'value', minInterval: 1 },
    series: [{
      type: 'line',
      data: piaoStat.weeklyNew.map(function (piaoR) { return piaoR.value; }),
      smooth: true,
      itemStyle: { color: piaoPink },
      areaStyle: { color: 'rgba(232, 76, 136, 0.12)' }
    }]
  });

  // 柱状图：播放量 Top 10
  echarts.init(document.getElementById('piaoChartBar')).setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 110, right: 40, top: 16, bottom: 30 },
    xAxis: { type: 'value' },
    yAxis: {
      type: 'category',
      data: piaoStat.topSongs.map(function (piaoR) { return piaoR.name; }).reverse(),
      axisLabel: { fontSize: 11 }
    },
    series: [{
      type: 'bar',
      data: piaoStat.topSongs.map(function (piaoR) { return piaoR.value; }).reverse(),
      barWidth: 12,
      itemStyle: { color: piaoPink, borderRadius: [0, 6, 6, 0] }
    }]
  });

  // 窗口尺寸变化时图表自适应
  window.addEventListener('resize', function () {
    document.querySelectorAll('.piao-a-chart').forEach(function (piaoEl) {
      const piaoInst = echarts.getInstanceByDom(piaoEl);
      if (piaoInst) piaoInst.resize();
    });
  });
})();
