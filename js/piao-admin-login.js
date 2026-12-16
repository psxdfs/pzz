/**
 * 文件名：piao-admin-login.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-14
 * 功能：后台管理员登录页脚本——验证码加载/刷新、登录提交（写入独立
 *       adminToken/adminUser 登录态）、已登录则直接跳仪表盘
 */

// 后台独立登录态键名（piaoFetch 据此携带 Authorization）
window.piaoAuthKey = 'adminToken';

let piaoCaptchaId = '';

// 加载图形验证码（点击可刷新）
async function piaoLoadCaptcha() {
  const piaoResp = await piaoFetch('/api/user/captcha');
  if (piaoResp.code !== 0) return;
  piaoCaptchaId = piaoResp.data.captchaId;
  document.getElementById('piaoCaptchaBox').innerHTML = piaoResp.data.svg;
}
document.getElementById('piaoCaptchaBox').addEventListener('click', piaoLoadCaptcha);

// 登录提交
document.getElementById('piaoAdminLoginForm').addEventListener('submit', async function (piaoE) {
  piaoE.preventDefault();
  const piaoErr = document.getElementById('piaoLoginErr');
  const piaoForm = piaoE.target;
  const piaoUsername = piaoForm.username.value.trim();
  const piaoPassword = piaoForm.password.value;
  const piaoCaptcha = piaoForm.captcha.value.trim();
  piaoErr.textContent = '';

  if (!piaoUsername || !piaoPassword) { piaoErr.textContent = '请输入账号和密码'; return; }
  if (!piaoCaptcha) { piaoErr.textContent = '请输入验证码'; return; }

  const piaoResp = await piaoFetch('/api/user/login', {
    method: 'POST',
    body: { username: piaoUsername, password: piaoPassword, captchaId: piaoCaptchaId, captcha: piaoCaptcha }
  });

  if (piaoResp.code !== 0) {
    piaoErr.textContent = piaoResp.message;
    piaoForm.captcha.value = '';
    piaoLoadCaptcha(); // 验证码一次性，失败后刷新
    return;
  }
  if (piaoResp.data.user.role !== 'admin') {
    piaoErr.textContent = '该账号不是管理员，请使用管理员账号登录';
    piaoLoadCaptcha();
    return;
  }
  // 写入后台独立登录态（不覆盖前台的 token/user）
  piaoStoreSet('adminToken', piaoResp.data.token);
  piaoStoreSet('adminUser', piaoResp.data.user);
  piaoToast('登录成功，正在进入后台…');
  setTimeout(function () { location.href = 'index.html'; }, 600);
});

// 已持有有效管理员登录态则直接进入仪表盘
(async function piaoMain() {
  piaoLoadCaptcha();
  if (piaoStoreGet('adminToken')) {
    const piaoResp = await piaoFetch('/api/user/info');
    if (piaoResp.code === 0 && piaoResp.data.role === 'admin') location.href = 'index.html';
  }
})();
