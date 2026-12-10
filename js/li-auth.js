/**
 * 文件名：li-auth.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：登录页 + 注册页共用脚本——正则表单校验、图形验证码加载刷新、
 *       登录/注册接口调用、token 与用户信息存入 localStorage
 */

liPageInit(null);

/* ================= 表单校验规则 ================= */

const liRules = {
  username: /^[a-zA-Z][a-zA-Z0-9_]{3,15}$/,
  password: /^.{6,20}$/,
  phone: /^$|^1[3-9]\d{9}$/
};

function liSetErr(liId, liMsg) {
  document.getElementById('liErr' + liId).textContent = liMsg || '';
}

/* ================= 登录页逻辑 ================= */

let liCaptchaId = '';

async function liRefreshCaptcha() {
  const liResp = await liFetch('/api/user/captcha');
  if (liResp.code !== 0) return;
  liCaptchaId = liResp.data.captchaId;
  const liImg = document.getElementById('liCaptchaImg');
  if (liImg) liImg.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(liResp.data.svg);
}
document.getElementById('liCaptchaImg') && document.getElementById('liCaptchaImg').addEventListener('click', liRefreshCaptcha);

const liLoginForm = document.getElementById('liLoginForm');
if (liLoginForm) {
  // 登录页：验证码加载与校验
  liRefreshCaptcha();

  liLoginForm.addEventListener('submit', async function (liE) {
    liE.preventDefault();

    const liUsername = document.getElementById('liUsername').value.trim();
    const liPassword = document.getElementById('liPassword').value;
    const liCaptcha = document.getElementById('liCaptcha').value.trim();
    let liPass = true;

    if (!liRules.username.test(liUsername)) { liSetErr('Username', '用户名需字母开头，4-16 位字母/数字/下划线'); liPass = false; } else liSetErr('Username');
    if (!liRules.password.test(liPassword)) { liSetErr('Password', '密码需 6-20 位'); liPass = false; } else liSetErr('Password');
    if (!/^[A-Za-z0-9]{4}$/.test(liCaptcha)) { liSetErr('Captcha', '请输入 4 位验证码'); liPass = false; } else liSetErr('Captcha');
    if (!liPass) return;

    const liResp = await liFetch('/api/user/login', {
      method: 'POST',
      body: { username: liUsername, password: liPassword, captchaId: liCaptchaId, captcha: liCaptcha }
    });

    if (liResp.code !== 0) {
      liToast(liResp.message);
      liRefreshCaptcha();
      return;
    }

    // 登录态保持：token 与用户信息写入 localStorage
    liStoreSet('token', liResp.data.token);
    liStoreSet('user', liResp.data.user);
    liToast('登录成功');
    setTimeout(function () { location.href = 'profile.html'; }, 600);
  });
}

/* ================= 注册页逻辑 ================= */

const liRegisterForm = document.getElementById('liRegisterForm');
if (liRegisterForm) {
  liRegisterForm.addEventListener('submit', async function (liE) {
    liE.preventDefault();

    const liUsername = document.getElementById('liUsername').value.trim();
    const liNickname = document.getElementById('liNickname').value.trim();
    const liPhone = document.getElementById('liPhone').value.trim();
    const liPassword = document.getElementById('liPassword').value;
    const liPassword2 = document.getElementById('liPassword2').value;
    let liPass = true;

    if (!liRules.username.test(liUsername)) { liSetErr('Username', '用户名需字母开头，4-16 位字母/数字/下划线'); liPass = false; } else liSetErr('Username');
    if (!liNickname) { liSetErr('Nickname', '昵称不能为空'); liPass = false; } else liSetErr('Nickname');
    if (!liRules.phone.test(liPhone)) { liSetErr('Phone', '手机号格式不正确'); liPass = false; } else liSetErr('Phone');
    if (!liRules.password.test(liPassword)) { liSetErr('Password', '密码需 6-20 位'); liPass = false; } else liSetErr('Password');
    if (liPassword2 !== liPassword) { liSetErr('Password2', '两次输入的密码不一致'); liPass = false; } else liSetErr('Password2');
    if (!liPass) return;

    const liResp = await liFetch('/api/user/register', {
      method: 'POST',
      body: { username: liUsername, password: liPassword, nickname: liNickname, phone: liPhone }
    });

    if (liResp.code !== 0) { liToast(liResp.message); return; }
    liToast('注册成功，请登录');
    setTimeout(function () { location.href = 'login.html'; }, 800);
  });
}
