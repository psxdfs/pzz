/**
 * 文件名：li-admin-login.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-14
 * 功能：后台管理员登录页脚本——验证码加载/刷新、登录提交（写入独立
 *       adminToken/adminUser 登录态）、已登录则直接跳仪表盘
 */

// 后台独立登录态键名（liFetch 据此携带 Authorization）
window.liAuthKey = 'adminToken';

let liCaptchaId = '';

// 加载图形验证码（点击可刷新）
async function liLoadCaptcha() {
  const liResp = await liFetch('/api/user/captcha');
  if (liResp.code !== 0) return;
  liCaptchaId = liResp.data.captchaId;
  document.getElementById('liCaptchaBox').innerHTML = liResp.data.svg;
}
document.getElementById('liCaptchaBox').addEventListener('click', liLoadCaptcha);

// 登录提交
document.getElementById('liAdminLoginForm').addEventListener('submit', async function (liE) {
  liE.preventDefault();
  const liErr = document.getElementById('liLoginErr');
  const liForm = liE.target;
  const liUsername = liForm.username.value.trim();
  const liPassword = liForm.password.value;
  const liCaptcha = liForm.captcha.value.trim();
  liErr.textContent = '';

  if (!liUsername || !liPassword) { liErr.textContent = '请输入账号和密码'; return; }
  if (!liCaptcha) { liErr.textContent = '请输入验证码'; return; }

  const liResp = await liFetch('/api/user/login', {
    method: 'POST',
    body: JSON.stringify({ username: liUsername, password: liPassword, captchaId: liCaptchaId, captcha: liCaptcha })
  });

  if (liResp.code !== 0) {
    liErr.textContent = liResp.message;
    liForm.captcha.value = '';
    liLoadCaptcha(); // 验证码一次性，失败后刷新
    return;
  }
  if (liResp.data.user.role !== 'admin') {
    liErr.textContent = '该账号不是管理员，请使用管理员账号登录';
    liLoadCaptcha();
    return;
  }
  // 写入后台独立登录态（不覆盖前台的 token/user）
  liStoreSet('adminToken', liResp.data.token);
  liStoreSet('adminUser', liResp.data.user);
  liToast('登录成功，正在进入后台…');
  setTimeout(function () { location.href = 'index.html'; }, 600);
});

// 已持有有效管理员登录态则直接进入仪表盘
(async function liMain() {
  liLoadCaptcha();
  if (liStoreGet('adminToken')) {
    const liResp = await liFetch('/api/user/info');
    if (liResp.code === 0 && liResp.data.role === 'admin') location.href = 'index.html';
  }
})();
