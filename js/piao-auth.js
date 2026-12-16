/**
 * 文件名：piao-auth.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-10
 * 功能：登录页 + 注册页共用脚本——正则表单校验、图形验证码加载刷新、
 *       登录/注册接口调用、token 与用户信息存入 localStorage
 */

piaoPageInit(null);

/* ================= 表单校验规则 ================= */

const piaoRules = {
  username: /^[a-zA-Z][a-zA-Z0-9_]{3,15}$/,
  password: /^.{6,20}$/,
  phone: /^$|^1[3-9]\d{9}$/
};

function piaoSetErr(piaoId, piaoMsg) {
  document.getElementById('piaoErr' + piaoId).textContent = piaoMsg || '';
}

/* ================= 登录页逻辑 ================= */

let piaoCaptchaId = '';

async function piaoRefreshCaptcha() {
  const piaoResp = await piaoFetch('/api/user/captcha');
  if (piaoResp.code !== 0) return;
  piaoCaptchaId = piaoResp.data.captchaId;
  const piaoImg = document.getElementById('piaoCaptchaImg');
  if (piaoImg) piaoImg.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(piaoResp.data.svg);
}
document.getElementById('piaoCaptchaImg') && document.getElementById('piaoCaptchaImg').addEventListener('click', piaoRefreshCaptcha);

const piaoLoginForm = document.getElementById('piaoLoginForm');
if (piaoLoginForm) {
  // 登录页：验证码加载与校验
  piaoRefreshCaptcha();

  piaoLoginForm.addEventListener('submit', async function (piaoE) {
    piaoE.preventDefault();

    const piaoUsername = document.getElementById('piaoUsername').value.trim();
    const piaoPassword = document.getElementById('piaoPassword').value;
    const piaoCaptcha = document.getElementById('piaoCaptcha').value.trim();
    let piaoPass = true;

    if (!piaoRules.username.test(piaoUsername)) { piaoSetErr('Username', '用户名需字母开头，4-16 位字母/数字/下划线'); piaoPass = false; } else piaoSetErr('Username');
    if (!piaoRules.password.test(piaoPassword)) { piaoSetErr('Password', '密码需 6-20 位'); piaoPass = false; } else piaoSetErr('Password');
    if (!/^[A-Za-z0-9]{4}$/.test(piaoCaptcha)) { piaoSetErr('Captcha', '请输入 4 位验证码'); piaoPass = false; } else piaoSetErr('Captcha');
    if (!piaoPass) return;

    const piaoResp = await piaoFetch('/api/user/login', {
      method: 'POST',
      body: { username: piaoUsername, password: piaoPassword, captchaId: piaoCaptchaId, captcha: piaoCaptcha }
    });

    if (piaoResp.code !== 0) {
      piaoToast(piaoResp.message);
      piaoRefreshCaptcha();
      return;
    }

    // 登录态保持：token 与用户信息写入 localStorage
    piaoStoreSet('token', piaoResp.data.token);
    piaoStoreSet('user', piaoResp.data.user);
    piaoToast('登录成功');
    setTimeout(function () { location.href = 'profile.html'; }, 600);
  });
}

/* ================= 注册页逻辑 ================= */

const piaoRegisterForm = document.getElementById('piaoRegisterForm');
if (piaoRegisterForm) {
  piaoRegisterForm.addEventListener('submit', async function (piaoE) {
    piaoE.preventDefault();

    const piaoUsername = document.getElementById('piaoUsername').value.trim();
    const piaoNickname = document.getElementById('piaoNickname').value.trim();
    const piaoPhone = document.getElementById('piaoPhone').value.trim();
    const piaoPassword = document.getElementById('piaoPassword').value;
    const piaoPassword2 = document.getElementById('piaoPassword2').value;
    let piaoPass = true;

    if (!piaoRules.username.test(piaoUsername)) { piaoSetErr('Username', '用户名需字母开头，4-16 位字母/数字/下划线'); piaoPass = false; } else piaoSetErr('Username');
    if (!piaoNickname) { piaoSetErr('Nickname', '昵称不能为空'); piaoPass = false; } else piaoSetErr('Nickname');
    if (!piaoRules.phone.test(piaoPhone)) { piaoSetErr('Phone', '手机号格式不正确'); piaoPass = false; } else piaoSetErr('Phone');
    if (!piaoRules.password.test(piaoPassword)) { piaoSetErr('Password', '密码需 6-20 位'); piaoPass = false; } else piaoSetErr('Password');
    if (piaoPassword2 !== piaoPassword) { piaoSetErr('Password2', '两次输入的密码不一致'); piaoPass = false; } else piaoSetErr('Password2');
    if (!piaoPass) return;

    const piaoResp = await piaoFetch('/api/user/register', {
      method: 'POST',
      body: { username: piaoUsername, password: piaoPassword, nickname: piaoNickname, phone: piaoPhone }
    });

    if (piaoResp.code !== 0) { piaoToast(piaoResp.message); return; }
    piaoToast('注册成功，请登录');
    setTimeout(function () { location.href = 'login.html'; }, 800);
  });
}
