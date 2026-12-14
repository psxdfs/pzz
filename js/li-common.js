/**
 * 文件名：li-common.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：前台公共脚本——接口封装、SVG 图标 sprite、底部导航、迷你播放条
 *       （Web Audio 本地合成真实发声）、返回顶部（滚动监听）、Toast、localStorage 工具
 */

/* ================= 本地存储工具 ================= */

function liStoreGet(liKey, liDefault) {
  try {
    const liVal = localStorage.getItem('li_' + liKey);
    return liVal === null ? (liDefault || null) : JSON.parse(liVal);
  } catch (liE) { return liDefault || null; }
}
function liStoreSet(liKey, liVal) {
  localStorage.setItem('li_' + liKey, JSON.stringify(liVal));
}
function liStoreDel(liKey) { localStorage.removeItem('li_' + liKey); }

/* ================= 接口封装：自动携带 token，401 统一拦截 ================= */

async function liFetch(liPath, liOptions) {
  liOptions = liOptions || {};
  const liHeaders = Object.assign({ 'Content-Type': 'application/json' }, liOptions.headers || {});
  // 存储键可由页面覆盖：后台管理页设 window.liAuthKey='adminToken'，与前台登录态独立并存
  const liToken = liStoreGet(window.liAuthKey || 'token');
  if (liToken) liHeaders['Authorization'] = 'Bearer ' + liToken;

  let liJson;
  try {
    const liResp = await fetch(liPath, {
      method: liOptions.method || 'GET',
      headers: liHeaders,
      body: liOptions.body ? JSON.stringify(liOptions.body) : undefined
    });
    liJson = await liResp.json();
  } catch (liE) {
    // 网络异常或非 JSON 响应：给出统一错误，避免页面静默失败
    return { code: 500, message: '网络异常，请稍后重试', data: null };
  }

  // 登录态失效：清除 token 并跳转登录页（登录/注册页除外）
  if (liJson.code === 401 && !location.pathname.includes('login')) {
    liStoreDel('token');
    liStoreDel('user');
    location.href = 'login.html';
  }
  return liJson;
}

/* ================= SVG 图标 sprite（自定义图标，本地内联） ================= */

function liInjectIcons() {
  const liSvg = document.createElement('div');
  liSvg.style.display = 'none';
  liSvg.innerHTML = `
  <svg xmlns="http://www.w3.org/2000/svg">
    <symbol id="li-i-home" viewBox="0 0 24 24"><path fill="currentColor" d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3z"/></symbol>
    <symbol id="li-i-list" viewBox="0 0 24 24"><path fill="currentColor" d="M4 6h16v2H4zm0 5h16v2H4zm0 5h10v2H4zm14 0v-3l5 4-5 4z" transform="translate(0 -1)"/></symbol>
    <symbol id="li-i-search" viewBox="0 0 24 24"><path fill="currentColor" d="M10 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12zm0 2a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm8.7 12.7l-3.4-3.4-1.4 1.4 3.4 3.4a1 1 0 0 0 1.4-1.4z"/></symbol>
    <symbol id="li-i-user" viewBox="0 0 24 24"><path fill="currentColor" d="M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm0 10c4.4 0 8 2.2 8 5v1H4v-1c0-2.8 3.6-5 8-5z"/></symbol>
    <symbol id="li-i-play" viewBox="0 0 24 24"><path fill="currentColor" d="M8 5l11 7-11 7z"/></symbol>
    <symbol id="li-i-pause" viewBox="0 0 24 24"><path fill="currentColor" d="M7 5h4v14H7zm6 0h4v14h-4z"/></symbol>
    <symbol id="li-i-heart" viewBox="0 0 24 24"><path fill="currentColor" d="M12 21s-8-5.5-8-11a4.6 4.6 0 0 1 8-3.1A4.6 4.6 0 0 1 20 10c0 5.5-8 11-8 11z"/></symbol>
    <symbol id="li-i-back" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M15 5l-7 7 7 7"/></symbol>
    <symbol id="li-i-arrow" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M9 5l7 7-7 7"/></symbol>
    <symbol id="li-i-top" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M5 14l7-7 7 7M5 20h14"/></symbol>
    <symbol id="li-i-fire" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2s1 3-1.5 6C8 11 6 12.5 6 15a6 6 0 0 0 12 0c0-2-1-3.5-2-5-.6 1.4-1.6 2-2.5 2 .8-2.6.5-6.5-1.5-10z"/></symbol>
    <symbol id="li-i-ai" viewBox="0 0 24 24"><path fill="currentColor" d="M12 3l1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7zM19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9zM5 15l.8 1.7L7.5 17.5l-1.7.8L5 20l-.8-1.7L2.5 17.5l1.7-.8z"/></symbol>
    <symbol id="li-i-music" viewBox="0 0 24 24"><path fill="currentColor" d="M19 3v12.1a3.5 3.5 0 1 1-2-3.2V7.4l-7 1.6v8.1a3.5 3.5 0 1 1-2-3.2V7.5L19 3z"/></symbol>
    <symbol id="li-i-phone" viewBox="0 0 24 24"><path fill="currentColor" d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm3 16h4v1.5h-4z"/></symbol>
    <symbol id="li-i-lock" viewBox="0 0 24 24"><path fill="currentColor" d="M12 3a4 4 0 0 1 4 4v2h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1V7a4 4 0 0 1 4-4zm0 2a2 2 0 0 0-2 2v2h4V7a2 2 0 0 0-2-2z"/></symbol>
    <symbol id="li-i-trash" viewBox="0 0 24 24"><path fill="currentColor" d="M9 3h6l1 2h4v2H4V5h4zm-3 6h12l-1 12H7z"/></symbol>
    <symbol id="li-i-info" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-1 8v7h2v-7zm0-4v2h2V6z"/></symbol>
    <symbol id="li-i-history" viewBox="0 0 24 24"><path fill="currentColor" d="M12 3a9 9 0 1 1-9 9h2a7 7 0 1 0 7-7 7 7 0 0 0-6.3 4H8v2H3V6h2v1.7A9 9 0 0 1 12 3zm-1 5h2v4.6l3 1.8-1 1.7-4-2.4z"/></symbol>
    <symbol id="li-i-clock" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16zm-1 3h2v5.6l3.5 2.1-1 1.7L11 13.7z"/></symbol>
  </svg>`;
  document.body.appendChild(liSvg);
}

// 使用图标的辅助函数：<svg class=".."><use href="#li-i-play"/></svg>
function liIcon(liName) {
  return '<svg aria-hidden="true"><use href="#li-i-' + liName + '"/></svg>';
}

/* ================= Toast ================= */

let liToastTimer = null;
function liToast(liMsg) {
  let liEl = document.querySelector('.li-toast');
  if (!liEl) {
    liEl = document.createElement('div');
    liEl.className = 'li-toast';
    document.body.appendChild(liEl);
  }
  liEl.textContent = liMsg;
  liEl.classList.add('li-show');
  clearTimeout(liToastTimer);
  liToastTimer = setTimeout(function () { liEl.classList.remove('li-show'); }, 1800);
}

/* ================= 底部导航（页脚） ================= */

function liRenderTabbar(liActive) {
  // 还原咪咕音乐底部导航：音乐 / 我的（居中）/ 现场
  const liItems = [
    ['index.html', 'music', '音乐', ''],
    ['profile.html', 'user', '我的', 'li-center'],
    ['ai.html', 'fire', '现场', '']
  ];
  const liNav = document.createElement('nav');
  liNav.className = 'li-tabbar';
  liNav.innerHTML = liItems.map(function (liIt) {
    const liIconHtml = liIt[3] === 'li-center'
      ? '<span class="li-q-badge">' + liIcon(liIt[1]) + '</span>'
      : liIcon(liIt[1]);
    return '<a href="' + liIt[0] + '" class="' + (liIt[0] === liActive ? 'li-active ' : '') + liIt[3] + '">' +
      liIconHtml + '<span>' + liIt[2] + '</span></a>';
  }).join('');
  document.body.appendChild(liNav);
}

/* ================= 返回顶部（scroll 滚动监听效果） ================= */

function liBindBackTop() {
  const liBtn = document.createElement('button');
  liBtn.className = 'li-backtop';
  liBtn.innerHTML = liIcon('top');
  liBtn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  document.body.appendChild(liBtn);

  window.addEventListener('scroll', function () {
    if (window.scrollY > 300) liBtn.classList.add('li-show');
    else liBtn.classList.remove('li-show');
  }, { passive: true });
}

/* ================= Web Audio 音频引擎（浏览器本地实时合成，无音频文件、无 CDN） =================
 * 每首歌按 id 作随机种子生成固定旋律（五声音阶 + 低音声部），
 * 同一首歌每次播放曲调一致，模拟真实点播体验。
 */

const liAudioEngine = {
  liCtx: null,
  liAnalyser: null,     // 频谱分析节点（实时可视化数据源）
  liSeq: null,          // 音符序列 [{t, f, d}]，t 为乐句内相对秒
  liLoopLen: 0,         // 一轮乐句长度（秒）
  liStartCtxTime: 0,    // 本轮起始的 AudioContext 时间
  liNoteIdx: 0,
  liSchedTimer: null,

  liEnsure: function () {
    if (!this.liCtx) {
      this.liCtx = new (window.AudioContext || window.webkitAudioContext)();
      // 分析节点：所有音频先经过它再到输出，供频谱可视化取数据
      this.liAnalyser = this.liCtx.createAnalyser();
      this.liAnalyser.fftSize = 128;
      this.liAnalyser.smoothingTimeConstant = 0.82;
      this.liAnalyser.connect(this.liCtx.destination);
    }
    if (this.liCtx.state === 'suspended') this.liCtx.resume();
    return this.liCtx;
  },

  // 简单可复现伪随机
  liRng: function (liSeed) {
    let liA = liSeed | 0;
    return function () {
      liA |= 0; liA = (liA + 0x6D2B79F5) | 0;
      let liT = Math.imul(liA ^ (liA >>> 15), 1 | liA);
      liT = (liT + Math.imul(liT ^ (liT >>> 7), 61 | liT)) ^ liT;
      return ((liT ^ (liT >>> 14)) >>> 0) / 4294967296;
    };
  },

  // 音名转频率（如 'C#5'）
  liNoteFreq: function (liName) {
    const liMap = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
    const liSemi = liMap[liName[0]] + (liName[1] === '#' ? 1 : 0);
    const liOctave = parseInt(liName[liName.length - 1], 10);
    const liMidi = (liOctave + 1) * 12 + liSemi;
    return 440 * Math.pow(2, (liMidi - 69) / 12);
  },

  // 每首歌的标志性旋律 hook（[音名, 拍数]，贴原曲主旋律，循环播放）
  liMelodyTable: {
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
  liBuildSeq: function (liSong) {
    const liMelody = this.liMelodyTable[liSong.id];
    const liRand = this.liRng(liSong.id * 7919 + 11);
    const liBpm = 66 + Math.floor(liRand() * 42);
    const liBeat = 60 / liBpm;
    const liSeq = [];
    let liT = 0;

    if (liMelody) {
      liMelody.forEach(function (liN) {
        liSeq.push({ t: liT, f: liAudioEngine.liNoteFreq(liN[0]), d: liBeat * liN[1] * 0.92 });
        liT += liBeat * liN[1];
      });
    } else {
      const liScales = [
        [261.63, 293.66, 329.63, 392.00, 440.00],
        [220.00, 246.94, 261.63, 329.63, 392.00],
        [293.66, 329.63, 392.00, 440.00, 523.25]
      ];
      const liScale = liScales[Math.floor(liRand() * liScales.length)];
      for (let liBar = 0; liBar < 4; liBar++) {
        for (let liStep = 0; liStep < 8; liStep++) {
          if (liRand() < 0.12) { liT += liBeat / 2; continue; }
          const liOctave = liRand() < 0.2 ? 2 : 1;
          liSeq.push({
            t: liT,
            f: liScale[Math.floor(liRand() * liScale.length)] * liOctave,
            d: liBeat * (liRand() < 0.3 ? 1 : 0.5)
          });
          liT += liBeat / 2;
        }
      }
    }
    this.liSeq = liSeq;
    this.liLoopLen = liT;
  },

  // 单音符：三角波主旋律
  liNote: function (liFreq, liDur, liVol) {
    const liCtx = this.liCtx;
    const liOsc = liCtx.createOscillator();
    const liGain = liCtx.createGain();
    liOsc.type = 'triangle';
    liOsc.frequency.value = liFreq;
    const liT0 = liCtx.currentTime;
    liGain.gain.setValueAtTime(0, liT0);
    liGain.gain.linearRampToValueAtTime(liVol, liT0 + 0.02);
    liGain.gain.exponentialRampToValueAtTime(0.001, liT0 + liDur);
    liOsc.connect(liGain);
    liGain.connect(this.liAnalyser);
    liOsc.start(liT0);
    liOsc.stop(liT0 + liDur + 0.05);
    // 低音声部：根音低两个八度
    const liBass = liCtx.createOscillator();
    const liBassGain = liCtx.createGain();
    liBass.type = 'sine';
    liBass.frequency.value = liFreq / 4;
    liBassGain.gain.setValueAtTime(0, liT0);
    liBassGain.gain.linearRampToValueAtTime(liVol * 0.5, liT0 + 0.03);
    liBassGain.gain.exponentialRampToValueAtTime(0.001, liT0 + liDur * 2);
    liBass.connect(liBassGain);
    liBassGain.connect(this.liAnalyser);
    liBass.start(liT0);
    liBass.stop(liT0 + liDur * 2 + 0.05);
  },

  liStart: function (liSong) {
    this.liStop();
    this.liEnsure();
    this.liBuildSeq(liSong);
    this.liStartCtxTime = this.liCtx.currentTime;
    this.liNoteIdx = 0;
    const liSelf = this;
    this.liSchedTimer = setInterval(function () { liSelf.liSchedule(); }, 200);
  },

  // 前瞻式调度：每 200ms 把未来 0.6s 内的音符加入播放队列，乐句结束自动循环
  liSchedule: function () {
    const liCtx = this.liCtx;
    const liAhead = liCtx.currentTime + 0.6;
    while (true) {
      const liNote = this.liSeq[this.liNoteIdx];
      const liAbs = this.liStartCtxTime + liNote.t;
      if (liAbs >= liAhead) break;
      if (liAbs >= liCtx.currentTime - 0.05) this.liNote(liNote.f, liNote.d, 0.12);
      this.liNoteIdx++;
      if (this.liNoteIdx >= this.liSeq.length) {
        this.liNoteIdx = 0;
        this.liStartCtxTime += this.liLoopLen;
      }
      if (this.liStartCtxTime + this.liSeq[0].t > liAhead) break;
    }
  },

  liPause: function () {
    clearInterval(this.liSchedTimer);
    this.liSchedTimer = null;
    if (this.liCtx && this.liCtx.state === 'running') this.liCtx.suspend();
  },

  liResume: function () {
    if (this.liCtx && this.liCtx.state === 'suspended') this.liCtx.resume();
    const liSelf = this;
    clearInterval(this.liSchedTimer);
    this.liSchedTimer = setInterval(function () { liSelf.liSchedule(); }, 200);
  },

  liStop: function () {
    clearInterval(this.liSchedTimer);
    this.liSchedTimer = null;
    if (this.liCtx && this.liCtx.state === 'suspended') this.liCtx.resume();
  }
};

/* ================= 迷你播放条（Web Audio 真实发声 + 唱片旋转动画） ================= */

// 当前用户是否为会员（登录后 user 缓存于 localStorage）
function liIsVip() {
  const liUser = liStoreGet('user', null);
  return !!(liUser && liUser.is_vip === 1);
}

const liPlayer = {
  liCurrent: null,
  liTimer: null,
  liProgress: 0,

  liInit: function () {
    if (document.querySelector('.li-player')) return;
    this.liEl = document.createElement('div');
    this.liEl.className = 'li-player';
    this.liEl.innerHTML =
      '<div class="li-disc"><img src="" alt="cover"></div>' +
      '<div class="li-song-info"><p class="li-p-title"></p><i class="li-vip-tag" style="display:none">VIP</i><span class="li-p-artist"></span>' +
      '<canvas class="li-viz" width="280" height="26"></canvas>' +
      '<div class="li-progress"><i></i></div></div>' +
      '<button class="li-p-btn" data-act="like" aria-label="喜欢">' + liIcon('heart') + '</button>' +
      '<button class="li-p-btn" data-act="prev" aria-label="上一首">' + liIcon('back') + '</button>' +
      '<button class="li-play-btn" data-act="toggle">' + liIcon('play') + liIcon('pause') + '</button>' +
      '<button class="li-p-btn" data-act="next" aria-label="下一首">' + liIcon('arrow') + '</button>';
    document.body.appendChild(this.liEl);

    this.liEl.addEventListener('click', function (liE) {
      const liBtn = liE.target.closest('[data-act]');
      if (!liBtn) return;
      const liAct = liBtn.dataset.act;
      if (liAct === 'toggle') liPlayer.liToggle();
      if (liAct === 'like') liPlayer.liToggleLike();
      if (liAct === 'prev') liPlayer.liSwitch(-1);
      if (liAct === 'next') liPlayer.liSwitch(1);
    });
  },

  // 播放队列：懒加载全量歌曲列表，供上一首/下一首切换
  liGetQueue: async function () {
    if (!this.liQueue || !this.liQueue.length) {
      const liResp = await liFetch('/api/song/list?page=1&size=50');
      this.liQueue = liResp.code === 0 ? liResp.data.list : [];
    }
    return this.liQueue;
  },

  liSwitch: async function (liDir) {
    const liQueue = await this.liGetQueue();
    if (!liQueue.length) return;
    let liPos = liQueue.findIndex(function (liS) { return liS.id === liPlayer.liCurrent.id; });
    if (liPos === -1) liPos = 0;
    liPos = (liPos + liDir + liQueue.length) % liQueue.length;
    liPlayer.liPlay(liQueue[liPos]);
  },

  // 红心收藏歌曲（localStorage，个人中心可见）
  liToggleLike: function () {
    if (!this.liCurrent) return;
    let liLiked = liStoreGet('likedSongs', []);
    const liPos = liLiked.findIndex(function (liS) { return liS.id === liPlayer.liCurrent.id; });
    if (liPos === -1) {
      liLiked.unshift(this.liCurrent);
      liToast('已喜欢《' + this.liCurrent.title + '》');
    } else {
      liLiked.splice(liPos, 1);
      liToast('已取消喜欢');
    }
    liStoreSet('likedSongs', liLiked.slice(0, 50));
    this.liEl.querySelector('[data-act="like"]').classList.toggle('li-liked', liPos === -1);
  },

  // 根据当前歌曲刷新红心状态
  liRefreshLike: function () {
    const liLiked = liStoreGet('likedSongs', []);
    const liOn = liLiked.some(function (liS) { return liS.id === liPlayer.liCurrent.id; });
    this.liEl.querySelector('[data-act="like"]').classList.toggle('li-liked', liOn);
  },

  liPlay: function (liSong) {
    this.liInit();
    this.liCurrent = liSong;
    this.liProgress = 0;
    this.liEl.querySelector('.li-disc img').src = liSong.cover;
    this.liEl.querySelector('.li-p-title').textContent = liSong.title;
    this.liEl.querySelector('.li-p-artist').textContent = liSong.artist + ' · ' + liFormatDuration(liSong.duration);
    this.liEl.querySelector('.li-progress i').style.width = '0%';
    this.liEl.classList.add('li-show', 'li-playing');
    this.liEl.querySelector('.li-vip-tag').style.display = liSong.vip === 1 ? 'inline-block' : 'none';
    this.liRefreshLike();

    // VIP 歌曲非会员试听：15 秒后暂停并引导开通
    clearTimeout(this.liTrialTimer);
    if (liSong.vip === 1 && !liIsVip()) {
      this.liTrialTimer = setTimeout(function () {
        if (liPlayer.liCurrent && liPlayer.liCurrent.id === liSong.id && liPlayer.liEl.classList.contains('li-playing')) {
          liPlayer.liToggle(); // 暂停试听
          if (confirm('VIP 歌曲试听结束（15 秒）\n开通咪咕会员可畅听完整歌曲，是否前往会员中心？')) {
            location.href = 'vip.html';
          }
        }
      }, 15000);
    }

    // Web Audio 本地合成播放
    liAudioEngine.liStart(liSong);

    // 播放量自增（静默上报，仪表盘数据真实联动）
    liFetch('/api/song/play/' + liSong.id, { method: 'POST', body: {} });

    // 写入播放历史（本地存储效果）
    const liHistory = liStoreGet('history', []);
    liHistory.unshift({ id: liSong.id, title: liSong.title, artist: liSong.artist, cover: liSong.cover, time: Date.now() });
    liStoreSet('history', liHistory.slice(0, 30));

    this.liStartProgress();
  },

  liStartProgress: function () {
    clearInterval(this.liTimer);
    const liSelf = this;
    const liSong = this.liCurrent;
    this.liTimer = setInterval(function () {
      liSelf.liProgress += 0.5;
      if (liSelf.liProgress >= liSong.duration) { liSelf.liStopSelf(); return; }
      liSelf.liEl.querySelector('.li-progress i').style.width =
        (liSelf.liProgress / liSong.duration * 100).toFixed(1) + '%';
    }, 500);
  },

  liToggle: function () {
    if (this.liEl.classList.contains('li-playing')) {      // 暂停
      clearInterval(this.liTimer);
      liAudioEngine.liPause();
      this.liEl.classList.remove('li-playing');
    } else {
      // 继续播放
      liAudioEngine.liResume();
      this.liEl.classList.add('li-playing');
      this.liStartProgress();
    }
  },

  liStopSelf: function () {
    clearInterval(this.liTimer);
    liAudioEngine.liStop();
    if (this.liEl) {
      this.liEl.classList.remove('li-playing');
      this.liEl.querySelector('.li-progress i').style.width = '0%';
    }
    this.liProgress = 0;
    this.liStartProgress(); // 循环播放：进度归零后继续
    liAudioEngine.liStart(this.liCurrent);
    if (this.liEl) this.liEl.classList.add('li-playing');
  }
};

// 频谱可视化：AnalyserNode 实时数据 → 渐变柱状条（播放时起伏，暂停时回落）
let liVizRunning = false;
function liStartViz() {
  if (liVizRunning || !liAudioEngine.liAnalyser) return;
  liVizRunning = true;
  const liCanvas = liPlayer.liEl.querySelector('.li-viz');
  const liCtx2d = liCanvas.getContext('2d');
  const liData = new Uint8Array(liAudioEngine.liAnalyser.frequencyBinCount);
  const liBars = 28;
  const liPeak = new Array(liBars).fill(0);

  function liDraw() {
    const liW = liCanvas.width, liH = liCanvas.height;
    liCtx2d.clearRect(0, 0, liW, liH);
    const liPlaying = liPlayer.liEl.classList.contains('li-playing');
    liAudioEngine.liAnalyser.getByteFrequencyData(liData);

    const liStep = Math.floor(liData.length / liBars);
    for (let liI = 0; liI < liBars; liI++) {
      let liV = 0;
      for (let liJ = 0; liJ < liStep; liJ++) liV = Math.max(liV, liData[liI * liStep + liJ]);
      // 播放中取实时频谱，暂停时目标值归零自然回落
      const liTarget = liPlaying ? liV / 255 : 0;
      liPeak[liI] = Math.max(liTarget, liPeak[liI] * 0.86);
      const liBarH = liPeak[liI] * (liH - 2);
      if (liBarH < 1) continue;
      const liX = liI * (liW / liBars) + 1;
      const liGrad = liCtx2d.createLinearGradient(0, liH, 0, liH - liBarH);
      liGrad.addColorStop(0, 'rgba(240,56,78,0.55)');
      liGrad.addColorStop(1, 'rgba(255,146,86,0.95)');
      liCtx2d.fillStyle = liGrad;
      liCtx2d.fillRect(liX, liH - liBarH, liW / liBars - 2, liBarH);
    }
    requestAnimationFrame(liDraw);
  }
  requestAnimationFrame(liDraw);
}

// 在 liPlay 后启动频谱渲染（装饰器方式，不改原函数）
liPlayer.liPlay = (function (liOrig) {
  return function (liSong) {
    liOrig.call(this, liSong);
    liStartViz();
  };
})(liPlayer.liPlay);

/* ================= 公共工具 ================= */

// 秒 → mm:ss
function liFormatDuration(liSec) {
  liSec = parseInt(liSec) || 0;
  const liM = Math.floor(liSec / 60), liS = liSec % 60;
  return liM + ':' + String(liS).padStart(2, '0');
}

// 播放量格式化（98623 → 9.8万）
function liFormatPlays(liN) {
  liN = parseInt(liN) || 0;
  if (liN >= 100000000) return (liN / 100000000).toFixed(1) + '亿';
  if (liN >= 10000) return (liN / 10000).toFixed(1) + '万';
  return String(liN);
}

// 页面初始化统一入口
function liPageInit(liActive) {
  liInjectIcons();
  liRenderTabbar(liActive);
  liBindBackTop();
}
