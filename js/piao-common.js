/**
 * 文件名：piao-common.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-10
 * 功能：前台公共脚本——接口封装、SVG 图标 sprite、底部导航、迷你播放条
 *       （Web Audio 本地合成真实发声）、返回顶部（滚动监听）、Toast、localStorage 工具
 */

/* ================= 本地存储工具 ================= */

function piaoStoreGet(piaoKey, piaoDefault) {
  try {
    const piaoVal = localStorage.getItem('piao_' + piaoKey);
    return piaoVal === null ? (piaoDefault || null) : JSON.parse(piaoVal);
  } catch (piaoE) { return piaoDefault || null; }
}
function piaoStoreSet(piaoKey, piaoVal) {
  localStorage.setItem('piao_' + piaoKey, JSON.stringify(piaoVal));
}
function piaoStoreDel(piaoKey) { localStorage.removeItem('piao_' + piaoKey); }

/* ================= 接口封装：自动携带 token，401 统一拦截 ================= */

async function piaoFetch(piaoPath, piaoOptions) {
  piaoOptions = piaoOptions || {};
  const piaoHeaders = Object.assign({ 'Content-Type': 'application/json' }, piaoOptions.headers || {});
  // 存储键可由页面覆盖：后台管理页设 window.piaoAuthKey='adminToken'，与前台登录态独立并存
  const piaoToken = piaoStoreGet(window.piaoAuthKey || 'token');
  if (piaoToken) piaoHeaders['Authorization'] = 'Bearer ' + piaoToken;

  let piaoJson;
  try {
    const piaoResp = await fetch(piaoPath, {
      method: piaoOptions.method || 'GET',
      headers: piaoHeaders,
      body: piaoOptions.body ? JSON.stringify(piaoOptions.body) : undefined
    });
    piaoJson = await piaoResp.json();
  } catch (piaoE) {
    // 网络异常或非 JSON 响应：给出统一错误，避免页面静默失败
    return { code: 500, message: '网络异常，请稍后重试', data: null };
  }

  // 登录态失效：清除 token 并跳转登录页（登录/注册页除外）
  if (piaoJson.code === 401 && !location.pathname.includes('login')) {
    piaoStoreDel('token');
    piaoStoreDel('user');
    location.href = 'login.html';
  }
  return piaoJson;
}

/* ================= SVG 图标 sprite（自定义图标，本地内联） ================= */

function piaoInjectIcons() {
  const piaoSvg = document.createElement('div');
  piaoSvg.style.display = 'none';
  piaoSvg.innerHTML = `
  <svg xmlns="http://www.w3.org/2000/svg">
    <symbol id="piao-i-home" viewBox="0 0 24 24"><path fill="currentColor" d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3z"/></symbol>
    <symbol id="piao-i-list" viewBox="0 0 24 24"><path fill="currentColor" d="M4 6h16v2H4zm0 5h16v2H4zm0 5h10v2H4zm14 0v-3l5 4-5 4z" transform="translate(0 -1)"/></symbol>
    <symbol id="piao-i-search" viewBox="0 0 24 24"><path fill="currentColor" d="M10 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm0 2a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm8.7 12.7l-3.4-3.4-1.4 1.4 3.4 3.4a1 1 0 0 0 1.4-1.4z"/></symbol>
    <symbol id="piao-i-user" viewBox="0 0 24 24"><path fill="currentColor" d="M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm0 10c4.4 0 8 2.2 8 5v1H4v-1c0-2.8 3.6-5 8-5z"/></symbol>
    <symbol id="piao-i-play" viewBox="0 0 24 24"><path fill="currentColor" d="M8 5l11 7-11 7z"/></symbol>
    <symbol id="piao-i-pause" viewBox="0 0 24 24"><path fill="currentColor" d="M7 5h4v14H7zm6 0h4v14h-4z"/></symbol>
    <symbol id="piao-i-heart" viewBox="0 0 24 24"><path fill="currentColor" d="M12 21s-8-5.5-8-11a4.6 4.6 0 0 1 8-3.1A4.6 4.6 0 0 1 20 10c0 5.5-8 11-8 11z"/></symbol>
    <symbol id="piao-i-back" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M15 5l-7 7 7 7"/></symbol>
    <symbol id="piao-i-arrow" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M9 5l7 7-7 7"/></symbol>
    <symbol id="piao-i-top" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M5 14l7-7 7 7M5 20h14"/></symbol>
    <symbol id="piao-i-fire" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2s1 3-1.5 6C8 11 6 12.5 6 15a6 6 0 0 0 12 0c0-2-1-3.5-2-5-.6 1.4-1.6 2-2.5 2 .8-2.6.5-6.5-1.5-10z"/></symbol>
    <symbol id="piao-i-ai" viewBox="0 0 24 24"><path fill="currentColor" d="M12 3l1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7zM19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9zM5 15l.8 1.7L7.5 17.5l-1.7.8L5 20l-.8-1.7L2.5 17.5l1.7-.8z"/></symbol>
    <symbol id="piao-i-music" viewBox="0 0 24 24"><path fill="currentColor" d="M19 3v12.1a3.5 3.5 0 1 1-2-3.2V7.4l-7 1.6v8.1a3.5 3.5 0 1 1-2-3.2V7.5L19 3z"/></symbol>
    <symbol id="piao-i-phone" viewBox="0 0 24 24"><path fill="currentColor" d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm3 16h4v1.5h-4z"/></symbol>
    <symbol id="piao-i-lock" viewBox="0 0 24 24"><path fill="currentColor" d="M12 3a4 4 0 0 1 4 4v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1V7a4 4 0 0 1 4-4zm0 2a2 2 0 0 0-2 2v2h4V7a2 2 0 0 0-2-2z"/></symbol>
    <symbol id="piao-i-trash" viewBox="0 0 24 24"><path fill="currentColor" d="M9 3h6l1 2h4v2H4V5h4zm-3 6h12l-1 12H7z"/></symbol>
    <symbol id="piao-i-info" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-1 8v7h2v-7zm0-4v2h2V6z"/></symbol>
    <symbol id="piao-i-history" viewBox="0 0 24 24"><path fill="currentColor" d="M12 3a9 9 0 1 1-9 9h2a7 7 0 1 0 7-7 7 7 0 0 0-6.3 4H8v2H3V6h2v1.7A9 9 0 0 1 12 3zm-1 5h2v4.6l3 1.8-1 1.7-4-2.4z"/></symbol>
    <symbol id="piao-i-clock" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm-1 3h2v5.6l3.5 2.1-1 1.7L11 13.7z"/></symbol>
    <symbol id="piao-i-bell" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a6.5 6.5 0 0 0-6.5 6.5v3.9L3.6 15.6a1 1 0 0 0 .9 1.4h15a1 1 0 0 0 .9-1.4l-1.9-3.2V8.5A6.5 6.5 0 0 0 12 2zm-2.5 16a2.5 2.5 0 0 0 5 0h-5z"/></symbol>
  </svg>`;
  document.body.appendChild(piaoSvg);
}

// 使用图标的辅助函数：<svg class=".."><use href="#piao-i-play"/></svg>
function piaoIcon(piaoName) {
  return '<svg aria-hidden="true"><use href="#piao-i-' + piaoName + '"/></svg>';
}

/* ================= Toast ================= */

let piaoToastTimer = null;
function piaoToast(piaoMsg) {
  let piaoEl = document.querySelector('.piao-toast');
  if (!piaoEl) {
    piaoEl = document.createElement('div');
    piaoEl.className = 'piao-toast';
    document.body.appendChild(piaoEl);
  }
  piaoEl.textContent = piaoMsg;
  piaoEl.classList.add('piao-show');
  clearTimeout(piaoToastTimer);
  piaoToastTimer = setTimeout(function () { piaoEl.classList.remove('piao-show'); }, 1800);
}

/* ================= 底部导航（页脚） ================= */

function piaoRenderTabbar(piaoActive) {
  // 还原咪咕音乐底部导航：首页 / 彩铃 / 畅听 / 社区 / 我的（五个 tab）
  const piaoItems = [
    ['index.html', 'home', '首页'],
    ['ringtone.html', 'phone', '彩铃'],
    ['vip.html', 'music', '畅听'],
    ['community.html', 'fire', '社区'],
    ['profile.html', 'user', '我的']
  ];
  const piaoNav = document.createElement('nav');
  piaoNav.className = 'piao-tabbar';
  piaoNav.innerHTML = piaoItems.map(function (piaoIt) {
    return '<a href="' + piaoIt[0] + '" class="' + (piaoIt[0] === piaoActive ? 'piao-active' : '') + '">' +
      piaoIcon(piaoIt[1]) + '<span>' + piaoIt[2] + '</span></a>';
  }).join('');
  document.body.appendChild(piaoNav);
}

/* ================= 返回顶部（scroll 滚动监听效果） ================= */

function piaoBindBackTop() {
  const piaoBtn = document.createElement('button');
  piaoBtn.className = 'piao-backtop';
  piaoBtn.innerHTML = piaoIcon('top');
  piaoBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  document.body.appendChild(piaoBtn);

  window.addEventListener('scroll', function () {
    if (window.scrollY > 300) piaoBtn.classList.add('piao-show');
    else piaoBtn.classList.remove('piao-show');
  }, { passive: true });
}

/* ================= Web Audio 音频引擎（浏览器本地实时合成，无音频文件、无 CDN） =================
 * 每首歌按 id 作随机种子生成固定旋律（五声音阶 + 低音声部），
 * 同一首歌每次播放曲调一致，模拟真实点播体验。
 */

const piaoAudioEngine = {
  piaoCtx: null,
  piaoAnalyser: null,     // 频谱分析节点（实时可视化数据源）
  piaoSeq: null,          // 音符序列 [{t, f, d}]，t 为乐句内相对秒
  piaoLoopLen: 0,         // 一轮乐句长度（秒）
  piaoStartCtxTime: 0,    // 本轮起始的 AudioContext 时间
  piaoNoteIdx: 0,
  piaoSchedTimer: null,

  piaoEnsure: function () {
    if (!this.piaoCtx) {
      this.piaoCtx = new (window.AudioContext || window.webkitAudioContext)();
      // 分析节点：所有音频先经过它再到输出，供频谱可视化取数据
      this.piaoAnalyser = this.piaoCtx.createAnalyser();
      this.piaoAnalyser.fftSize = 128;
      this.piaoAnalyser.smoothingTimeConstant = 0.82;
      this.piaoAnalyser.connect(this.piaoCtx.destination);
    }
    if (this.piaoCtx.state === 'suspended') this.piaoCtx.resume();
    return this.piaoCtx;
  },

  // 简单可复现伪随机
  piaoRng: function (piaoSeed) {
    let piaoA = piaoSeed | 0;
    return function () {
      piaoA |= 0; piaoA = (piaoA + 0x6D2B79F5) | 0;
      let piaoT = Math.imul(piaoA ^ (piaoA >>> 15), 1 | piaoA);
      piaoT = (piaoT + Math.imul(piaoT ^ (piaoT >>> 7), 61 | piaoT)) ^ piaoT;
      return ((piaoT ^ (piaoT >>> 14)) >>> 0) / 4294967296;
    };
  },

  // 音名转频率（如 'C#5'）
  piaoNoteFreq: function (piaoName) {
    const piaoMap = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const piaoSemi = piaoMap[piaoName[0]] + (piaoName[1] === '#' ? 1 : 0);
    const piaoOctave = parseInt(piaoName[piaoName.length - 1], 10);
    const piaoMidi = (piaoOctave + 1) * 12 + piaoSemi;
    return 440 * Math.pow(2, (piaoMidi - 69) / 12);
  },

  // 每首歌的标志性旋律 hook（[音名, 拍数]，贴原曲主旋律，循环播放）
  piaoMelodyTable: {
    1:  [['G4',.5],['G4',.5],['A4',.5],['G4',.5],['E4',1],['D4',.5],['E4',1],['G4',.5],['E4',.5],['D4',.5],['C4',1]],      // 乌梅子酱
    2:  [['C4',.5],['D4',.5],['E4',.5],['G4',.5],['A4',1],['G4',.5],['E4',.5],['D4',.5],['C4',.5],['D4',.5],['E4',1]],      // 向云端
    3:  [['A4',1],['G4',.5],['E4',.5],['D4',1],['C4',.5],['D4',.5],['E4',1],['C4',1.5]],                                     // 我记得
    4:  [['E4',.5],['E4',.5],['E4',.5],['D4',.5],['E4',1],['G4',1],['G4',.5],['E4',.5],['D4',.5],['C4',.5],['D4',.5],['E4',1]], // 孤勇者
    5:  [['A4',.5],['B4',.5],['C5',1],['B4',.5],['A4',.5],['G4',1],['A4',1],['E4',1.5]],                                     // 起风了
    6:  [['D4',.5],['D4',.5],['E4',.5],['D4',.5],['C4',1],['A3',.5],['C4',.5],['D4',1.5]],                                   // 大风吹
    7:  [['E4',.5],['E4',.5],['F#4',.5],['E4',.5],['B3',1],['C#4',.5],['E4',.5],['D4',.5],['C#4',.5],['B3',1]],              // 晴天（前奏riff）
    8:  [['G4',.5],['G4',.5],['A4',.5],['G4',.5],['E4',1],['D4',.5],['C4',.5],['D4',.5],['E4',1.5]],                         // 童话
    9:  [['C4',.5],['D4',.5],['E4',1],['G4',1],['E4',.5],['D4',.5],['C4',.5],['D4',.5],['E4',.5],['D4',.5],['C4',1]],        // 后来
    10: [['C#5',.5],['B4',.5],['A4',.5],['B4',.5],['C#5',1],['A4',.5],['B4',.5],['G#4',1.5]],                                // Faded（电音drop）
    11: [['G#4',.5],['F#4',.5],['E4',.5],['F#4',.5],['G#4',.5],['B4',.5],['A4',.5],['G#4',.5],['F#4',1]],                    // Shape of You（riff）
    12: [['E4',.5],['B4',.5],['C5',.5],['B4',.5],['A4',1],['B4',.5],['G#4',.5],['E4',1.5]],                                  // Unity
    13: [['E4',.5],['E4',.5],['E4',.5],['D4',.5],['C4',.5],['D4',.5],['E4',1],['D4',.5],['C4',.5],['A3',1.5]],               // 成都
    14: [['A4',.5],['A4',.5],['B4',.5],['A4',.5],['G4',1],['E4',.5],['G4',.5],['E4',.5],['D4',1.5]],                         // 南山南
    15: [['E4',.5],['E4',.5],['E4',1],['D4',.5],['C4',.5],['B3',.5],['C4',.5],['D4',.5],['E4',1.5]],                         // 平凡之路
    16: [['G4',.5],['A4',.5],['B4',1],['D5',1],['B4',.5],['A4',.5],['G4',.5],['A4',.5],['B4',.5],['A4',.5],['G4',1]],       // 光年之外
    17: [['D4',.5],['E4',.5],['G4',1],['A4',1],['G4',.5],['E4',.5],['D4',.5],['E4',.5],['C4',.5],['D4',1.5]],                // 凉凉
    18: [['E4',.5],['G4',.5],['A4',1],['G4',.5],['E4',.5],['D4',.5],['C4',.5],['D4',1.5]],                                   // 如愿
    19: [['E4',.5],['E4',.5],['G4',.5],['E4',.5],['D4',1],['C4',.5],['D4',.5],['E4',.5],['C4',1.5]],                         // 野狼Disco
    20: [['A4',.5],['A4',.5],['G4',.5],['E4',.5],['G4',1],['A4',.5],['C5',.5],['A4',.5],['G4',.5],['E4',1]],                 // 华夏
    21: [['E4',.5],['E4',.5],['D4',.5],['E4',.5],['G4',1],['A4',.5],['G4',.5],['E4',.5],['D4',.5],['C4',.5],['D4',.5],['E4',1]], // 兰花草
    22: [['E5',.25],['B4',.25],['G#4',.25],['B4',.25],['E5',.25],['B4',.25],['G#4',.25],['B4',.5],['A5',.25],['E5',.25],['C#5',.25],['E5',.25],['A5',.25],['E5',.25],['C#5',.25],['E5',.5]], // Flower Dance
    23: [['E5',.5],['D5',.5],['C#5',.5],['D5',.5],['E5',1],['B4',.5],['A4',.5],['B4',.5],['C#5',1.5]],                       // River Flows in You
    24: [['E5',.25],['D#5',.25],['E5',.25],['F#5',.25],['G#5',.5],['F#5',.25],['E5',.25],['D#5',.25],['E5',1]]               // 克罗地亚狂想曲
  },

  // 构建播放序列：优先使用歌曲专属旋律，无则按种子生成
  piaoBuildSeq: function (piaoSong) {
    const piaoMelody = this.piaoMelodyTable[piaoSong.id];
    const piaoRand = this.piaoRng(piaoSong.id * 7919 + 11);
    const piaoBpm = 66 + Math.floor(piaoRand() * 42);
    const piaoBeat = 60 / piaoBpm;
    const piaoSeq = [];
    let piaoT = 0;

    if (piaoMelody) {
      piaoMelody.forEach(function (piaoN) {
        piaoSeq.push({ t: piaoT, f: piaoAudioEngine.piaoNoteFreq(piaoN[0]), d: piaoBeat * piaoN[1] * 0.92 });
        piaoT += piaoBeat * piaoN[1];
      });
    } else {
      const piaoScales = [
        [261.63, 293.66, 329.63, 392.00, 440.00],
        [220.00, 246.94, 261.63, 329.63, 392.00],
        [293.66, 329.63, 392.00, 440.00, 523.25]
      ];
      const piaoScale = piaoScales[Math.floor(piaoRand() * piaoScales.length)];
      for (let piaoBar = 0; piaoBar < 4; piaoBar++) {
        for (let piaoStep = 0; piaoStep < 8; piaoStep++) {
          if (piaoRand() < 0.12) { piaoT += piaoBeat / 2; continue; }
          const piaoOctave = piaoRand() < 0.2 ? 2 : 1;
          piaoSeq.push({
            t: piaoT,
            f: piaoScale[Math.floor(piaoRand() * piaoScale.length)] * piaoOctave,
            d: piaoBeat * (piaoRand() < 0.3 ? 1 : 0.5)
          });
          piaoT += piaoBeat / 2;
        }
      }
    }
    this.piaoSeq = piaoSeq;
    this.piaoLoopLen = piaoT;
  },

  // 单音符：三角波主旋律
  piaoNote: function (piaoFreq, piaoDur, piaoVol) {
    const piaoCtx = this.piaoCtx;
    const piaoOsc = piaoCtx.createOscillator();
    const piaoGain = piaoCtx.createGain();
    piaoOsc.type = 'triangle';
    piaoOsc.frequency.value = piaoFreq;
    const piaoT0 = piaoCtx.currentTime;
    piaoGain.gain.setValueAtTime(0, piaoT0);
    piaoGain.gain.linearRampToValueAtTime(piaoVol, piaoT0 + 0.02);
    piaoGain.gain.exponentialRampToValueAtTime(0.001, piaoT0 + piaoDur);
    piaoOsc.connect(piaoGain);
    piaoGain.connect(this.piaoAnalyser);
    piaoOsc.start(piaoT0);
    piaoOsc.stop(piaoT0 + piaoDur + 0.05);
    // 低音声部：根音低两个八度
    const piaoBass = piaoCtx.createOscillator();
    const piaoBassGain = piaoCtx.createGain();
    piaoBass.type = 'sine';
    piaoBass.frequency.value = piaoFreq / 4;
    piaoBassGain.gain.setValueAtTime(0, piaoT0);
    piaoBassGain.gain.linearRampToValueAtTime(piaoVol * 0.5, piaoT0 + 0.03);
    piaoBassGain.gain.exponentialRampToValueAtTime(0.001, piaoT0 + piaoDur * 2);
    piaoBass.connect(piaoBassGain);
    piaoBassGain.connect(this.piaoAnalyser);
    piaoBass.start(piaoT0);
    piaoBass.stop(piaoT0 + piaoDur * 2 + 0.05);
  },

  piaoStart: function (piaoSong) {
    this.piaoStop();
    this.piaoEnsure();
    this.piaoBuildSeq(piaoSong);
    this.piaoStartCtxTime = this.piaoCtx.currentTime;
    this.piaoNoteIdx = 0;
    const piaoSelf = this;
    this.piaoSchedTimer = setInterval(function () { piaoSelf.piaoSchedule(); }, 200);
  },

  // 前瞻式调度：每 200ms 把未来 0.6s 内的音符加入播放队列，乐句结束自动循环
  piaoSchedule: function () {
    const piaoCtx = this.piaoCtx;
    const piaoAhead = piaoCtx.currentTime + 0.6;
    while (true) {
      const piaoNote = this.piaoSeq[this.piaoNoteIdx];
      const piaoAbs = this.piaoStartCtxTime + piaoNote.t;
      if (piaoAbs >= piaoAhead) break;
      if (piaoAbs >= piaoCtx.currentTime - 0.05) this.piaoNote(piaoNote.f, piaoNote.d, 0.12);
      this.piaoNoteIdx++;
      if (this.piaoNoteIdx >= this.piaoSeq.length) {
        this.piaoNoteIdx = 0;
        this.piaoStartCtxTime += this.piaoLoopLen;
      }
      if (this.piaoStartCtxTime + this.piaoSeq[0].t > piaoAhead) break;
    }
  },

  piaoPause: function () {
    clearInterval(this.piaoSchedTimer);
    this.piaoSchedTimer = null;
    if (this.piaoCtx && this.piaoCtx.state === 'running') this.piaoCtx.suspend();
  },

  piaoResume: function () {
    if (this.piaoCtx && this.piaoCtx.state === 'suspended') this.piaoCtx.resume();
    const piaoSelf = this;
    clearInterval(this.piaoSchedTimer);
    this.piaoSchedTimer = setInterval(function () { piaoSelf.piaoSchedule(); }, 200);
  },

  piaoStop: function () {
    clearInterval(this.piaoSchedTimer);
    this.piaoSchedTimer = null;
    if (this.piaoCtx && this.piaoCtx.state === 'suspended') this.piaoCtx.resume();
  }
};

/* ================= 迷你播放条（Web Audio 真实发声 + 唱片旋转动画） ================= */

// 当前用户是否为会员（登录后 user 缓存于 localStorage）
function piaoIsVip() {
  const piaoUser = piaoStoreGet('user', null);
  return !!(piaoUser && piaoUser.is_vip === 1);
}

const piaoPlayer = {
  piaoCurrent: null,
  piaoTimer: null,
  piaoProgress: 0,

  piaoInit: function () {
    if (document.querySelector('.piao-player')) return;
    this.piaoEl = document.createElement('div');
    this.piaoEl.className = 'piao-player';
    this.piaoEl.innerHTML =
      '<div class="piao-disc"><img src="" alt="cover"></div>' +
      '<div class="piao-song-info"><p class="piao-p-title"></p><i class="piao-vip-tag" style="display:none">VIP</i><span class="piao-p-artist"></span>' +
      '<canvas class="piao-viz" width="280" height="26"></canvas>' +
      '<div class="piao-progress"><i></i></div></div>' +
      '<button class="piao-p-btn" data-act="like" aria-label="喜欢">' + piaoIcon('heart') + '</button>' +
      '<button class="piao-p-btn" data-act="prev" aria-label="上一首">' + piaoIcon('back') + '</button>' +
      '<button class="piao-play-btn" data-act="toggle">' + piaoIcon('play') + piaoIcon('pause') + '</button>' +
      '<button class="piao-p-btn" data-act="next" aria-label="下一首">' + piaoIcon('arrow') + '</button>';
    document.body.appendChild(this.piaoEl);

    this.piaoEl.addEventListener('click', function (piaoE) {
      const piaoBtn = piaoE.target.closest('[data-act]');
      if (!piaoBtn) return;
      const piaoAct = piaoBtn.dataset.act;
      if (piaoAct === 'toggle') piaoPlayer.piaoToggle();
      if (piaoAct === 'like') piaoPlayer.piaoToggleLike();
      if (piaoAct === 'prev') piaoPlayer.piaoSwitch(-1);
      if (piaoAct === 'next') piaoPlayer.piaoSwitch(1);
    });
  },

  // 播放队列：懒加载全量歌曲列表，供上一首/下一首切换
  piaoGetQueue: async function () {
    if (!this.piaoQueue || !this.piaoQueue.length) {
      const piaoResp = await piaoFetch('/api/song/list?page=1&size=50');
      this.piaoQueue = piaoResp.code === 0 ? piaoResp.data.list : [];
    }
    return this.piaoQueue;
  },

  piaoSwitch: async function (piaoDir) {
    const piaoQueue = await this.piaoGetQueue();
    if (!piaoQueue.length) return;
    let piaoPos = piaoQueue.findIndex(function (piaoS) { return piaoS.id === piaoPlayer.piaoCurrent.id; });
    if (piaoPos === -1) piaoPos = 0;
    piaoPos = (piaoPos + piaoDir + piaoQueue.length) % piaoQueue.length;
    piaoPlayer.piaoPlay(piaoQueue[piaoPos]);
  },

  // 红心收藏歌曲（localStorage，个人中心可见）
  piaoToggleLike: function () {
    if (!this.piaoCurrent) return;
    let piaoLiked = piaoStoreGet('likedSongs', []);
    const piaoPos = piaoLiked.findIndex(function (piaoS) { return piaoS.id === piaoPlayer.piaoCurrent.id; });
    if (piaoPos === -1) {
      piaoLiked.unshift(this.piaoCurrent);
      piaoToast('已喜欢《' + this.piaoCurrent.title + '》');
    } else {
      piaoLiked.splice(piaoPos, 1);
      piaoToast('已取消喜欢');
    }
    piaoStoreSet('likedSongs', piaoLiked.slice(0, 50));
    this.piaoEl.querySelector('[data-act="like"]').classList.toggle('piao-liked', piaoPos === -1);
  },

  // 根据当前歌曲刷新红心状态
  piaoRefreshLike: function () {
    const piaoLiked = piaoStoreGet('likedSongs', []);
    const piaoOn = piaoLiked.some(function (piaoS) { return piaoS.id === piaoPlayer.piaoCurrent.id; });
    this.piaoEl.querySelector('[data-act="like"]').classList.toggle('piao-liked', piaoOn);
  },

  piaoPlay: function (piaoSong) {
    this.piaoInit();
    this.piaoCurrent = piaoSong;
    this.piaoProgress = 0;
    this.piaoEl.querySelector('.piao-disc img').src = piaoSong.cover;
    this.piaoEl.querySelector('.piao-p-title').textContent = piaoSong.title;
    this.piaoEl.querySelector('.piao-p-artist').textContent = piaoSong.artist + ' · ' + piaoFormatDuration(piaoSong.duration);
    this.piaoEl.querySelector('.piao-progress i').style.width = '0%';
    this.piaoEl.classList.add('piao-show', 'piao-playing');
    this.piaoEl.querySelector('.piao-vip-tag').style.display = piaoSong.vip === 1 ? 'inline-block' : 'none';
    this.piaoRefreshLike();

    // VIP 歌曲非会员试听：15 秒后暂停并引导开通
    clearTimeout(this.piaoTrialTimer);
    if (piaoSong.vip === 1 && !piaoIsVip()) {
      this.piaoTrialTimer = setTimeout(function () {
        if (piaoPlayer.piaoCurrent && piaoPlayer.piaoCurrent.id === piaoSong.id && piaoPlayer.piaoEl.classList.contains('piao-playing')) {
          piaoPlayer.piaoToggle(); // 暂停试听
          if (confirm('VIP 歌曲试听结束（15 秒）\n开通咪咕会员可畅听完整歌曲，是否前往会员中心？')) {
            location.href = 'vip.html';
          }
        }
      }, 15000);
    }

    // Web Audio 本地合成播放
    piaoAudioEngine.piaoStart(piaoSong);

    // 播放量自增（静默上报，仪表盘数据真实联动）
    piaoFetch('/api/song/play/' + piaoSong.id, { method: 'POST', body: {} });

    // 写入播放历史（本地存储效果）
    const piaoHistory = piaoStoreGet('history', []);
    piaoHistory.unshift({ id: piaoSong.id, title: piaoSong.title, artist: piaoSong.artist, cover: piaoSong.cover, time: Date.now() });
    piaoStoreSet('history', piaoHistory.slice(0, 30));

    this.piaoStartProgress();
  },

  piaoStartProgress: function () {
    clearInterval(this.piaoTimer);
    const piaoSelf = this;
    const piaoSong = this.piaoCurrent;
    this.piaoTimer = setInterval(function () {
      piaoSelf.piaoProgress += 0.5;
      if (piaoSelf.piaoProgress >= piaoSong.duration) { piaoSelf.piaoStopSelf(); return; }
      piaoSelf.piaoEl.querySelector('.piao-progress i').style.width =
        (piaoSelf.piaoProgress / piaoSong.duration * 100).toFixed(1) + '%';
    }, 500);
  },

  piaoToggle: function () {
    if (this.piaoEl.classList.contains('piao-playing')) {      // 暂停
      clearInterval(this.piaoTimer);
      piaoAudioEngine.piaoPause();
      this.piaoEl.classList.remove('piao-playing');
    } else {
      // 继续播放
      piaoAudioEngine.piaoResume();
      this.piaoEl.classList.add('piao-playing');
      this.piaoStartProgress();
    }
  },

  piaoStopSelf: function () {
    clearInterval(this.piaoTimer);
    piaoAudioEngine.piaoStop();
    if (this.piaoEl) {
      this.piaoEl.classList.remove('piao-playing');
      this.piaoEl.querySelector('.piao-progress i').style.width = '0%';
    }
    this.piaoProgress = 0;
    this.piaoStartProgress(); // 循环播放：进度归零后继续
    piaoAudioEngine.piaoStart(this.piaoCurrent);
    if (this.piaoEl) this.piaoEl.classList.add('piao-playing');
  }
};

// 频谱可视化：AnalyserNode 实时数据 → 渐变柱状条（播放时起伏，暂停时回落）
let piaoVizRunning = false;
function piaoStartViz() {
  if (piaoVizRunning || !piaoAudioEngine.piaoAnalyser) return;
  piaoVizRunning = true;
  const piaoCanvas = piaoPlayer.piaoEl.querySelector('.piao-viz');
  const piaoCtx2d = piaoCanvas.getContext('2d');
  const piaoData = new Uint8Array(piaoAudioEngine.piaoAnalyser.frequencyBinCount);
  const piaoBars = 28;
  const piaoPeak = new Array(piaoBars).fill(0);

  function piaoDraw() {
    const piaoW = piaoCanvas.width, piaoH = piaoCanvas.height;
    piaoCtx2d.clearRect(0, 0, piaoW, piaoH);
    const piaoPlaying = piaoPlayer.piaoEl.classList.contains('piao-playing');
    piaoAudioEngine.piaoAnalyser.getByteFrequencyData(piaoData);

    const piaoStep = Math.floor(piaoData.length / piaoBars);
    for (let piaoI = 0; piaoI < piaoBars; piaoI++) {
      let piaoV = 0;
      for (let piaoJ = 0; piaoJ < piaoStep; piaoJ++) piaoV = Math.max(piaoV, piaoData[piaoI * piaoStep + piaoJ]);
      // 播放中取实时频谱，暂停时目标值归零自然回落
      const piaoTarget = piaoPlaying ? piaoV / 255 : 0;
      piaoPeak[piaoI] = Math.max(piaoTarget, piaoPeak[piaoI] * 0.86);
      const piaoBarH = piaoPeak[piaoI] * (piaoH - 2);
      if (piaoBarH < 1) continue;
      const piaoX = piaoI * (piaoW / piaoBars) + 1;
      const piaoGrad = piaoCtx2d.createLinearGradient(0, piaoH, 0, piaoH - piaoBarH);
      piaoGrad.addColorStop(0, 'rgba(240,56,78,0.55)');
      piaoGrad.addColorStop(1, 'rgba(255,146,86,0.95)');
      piaoCtx2d.fillStyle = piaoGrad;
      piaoCtx2d.fillRect(piaoX, piaoH - piaoBarH, piaoW / piaoBars - 2, piaoBarH);
    }
    requestAnimationFrame(piaoDraw);
  }
  requestAnimationFrame(piaoDraw);
}

// 在 piaoPlay 后启动频谱渲染（装饰器方式，不改原函数）
piaoPlayer.piaoPlay = (function (piaoOrig) {
  return function (piaoSong) {
    piaoOrig.call(this, piaoSong);
    piaoStartViz();
  };
})(piaoPlayer.piaoPlay);

/* ================= 公共工具 ================= */

// 秒 → mm:ss
function piaoFormatDuration(piaoSec) {
  piaoSec = parseInt(piaoSec) || 0;
  const piaoM = Math.floor(piaoSec / 60), piaoS = piaoSec % 60;
  return piaoM + ':' + String(piaoS).padStart(2, '0');
}

// 播放量格式化（98623 → 9.8万）
function piaoFormatPlays(piaoN) {
  piaoN = parseInt(piaoN) || 0;
  if (piaoN >= 100000000) return (piaoN / 100000000).toFixed(1) + '亿';
  if (piaoN >= 10000) return (piaoN / 10000).toFixed(1) + '万';
  return String(piaoN);
}

// 页面初始化统一入口
function piaoPageInit(piaoActive) {
  piaoInjectIcons();
  piaoRenderTabbar(piaoActive);
  piaoBindBackTop();
}
