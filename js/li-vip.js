/**
 * 文件名：li-vip.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-13
 * 功能：会员中心页脚本——会员状态渲染（登录/未开通/已开通）、套餐选择、
 *       模拟收银台（倒计时支付）与开通接口调用
 */

liPageInit(null);

let liPlan = { plan: 'quarter', name: '季度会员', price: 45 };
let liPayTimer = null;

/* ================= 会员状态渲染 ================= */

async function liRenderStatus() {
  const liToken = liStoreGet('token', '');
  const liHeroTitle = document.getElementById('liVipTitle');
  const liHeroStatus = document.getElementById('liVipStatus');

  if (!liToken) {
    liHeroTitle.textContent = '咪咕会员';
    liHeroStatus.textContent = '登录后查看会员状态';
    liHeroStatus.insertAdjacentHTML('afterend', '<a class="li-vip-login" href="login.html">立即登录</a>');
    return;
  }

  const liResp = await liFetch('/api/user/info');
  if (liResp.code !== 0) {
    liHeroStatus.textContent = '登录已失效，请重新登录';
    return;
  }
  const liUser = liResp.data;
  liStoreSet('user', liUser); // 同步最新会员状态

  if (liUser.is_vip === 1) {
    liHeroTitle.innerHTML = '咪咕会员 <i class="li-vip-tag">VIP</i>';
    const liDays = Math.max(0, Math.ceil((new Date(liUser.vip_expire) - new Date()) / 86400000));
    liHeroStatus.textContent = liUser.nickname + '，你的会员有效期至 ' + liUser.vip_expire + '（剩余 ' + liDays + ' 天）';
  } else {
    liHeroTitle.textContent = '开通咪咕会员';
    liHeroStatus.textContent = liUser.nickname + '，开通会员畅听完整 VIP 曲库';
  }
}

/* ================= 套餐选择 ================= */

document.getElementById('liVipPlans').addEventListener('click', function (liE) {
  const liCard = liE.target.closest('.li-plan');
  if (!liCard) return;
  document.querySelectorAll('.li-plan').forEach(function (liP) { liP.classList.remove('li-on'); });
  liCard.classList.add('li-on');
  liPlan = { plan: liCard.dataset.plan, name: liCard.dataset.name, price: liCard.dataset.price };
  document.getElementById('liVipBuy').textContent = '立即开通 ¥' + liPlan.price;
});

/* ================= 模拟收银台 ================= */

const liMask = document.getElementById('liCashierMask');

document.getElementById('liVipBuy').addEventListener('click', function () {
  const liToken = liStoreGet('token', '');
  if (!liToken) {
    if (confirm('开通会员需要先登录，是否前往登录页？')) location.href = 'login.html';
    return;
  }
  document.getElementById('liCashierAmount').textContent = '¥' + liPlan.price;
  liMask.style.display = 'flex';
  liStartCountdown();
});

function liStartCountdown() {
  let liLeft = 10;
  document.getElementById('liCashierCountdown').textContent = liLeft;
  clearInterval(liPayTimer);
  liPayTimer = setInterval(async function () {
    liLeft--;
    if (liLeft <= 0) {
      clearInterval(liPayTimer);
      await liPaySuccess();
      return;
    }
    document.getElementById('liCashierCountdown').textContent = liLeft;
  }, 1000);
}

async function liPaySuccess() {
  const liResp = await liFetch('/api/user/vip', {
    method: 'POST',
    body: JSON.stringify({ plan: liPlan.plan })
  });
  liMask.style.display = 'none';
  if (liResp.code === 0) {
    liStoreSet('user', Object.assign(liStoreGet('user', {}), liResp.data));
    liToast(liResp.message);
    liRenderStatus();
  } else {
    liToast(liResp.message);
  }
}

document.getElementById('liCashierClose').addEventListener('click', function () {
  clearInterval(liPayTimer);
  liMask.style.display = 'none';
  liToast('已取消支付');
});

(async function liMain() {
  await liRenderStatus();
})();
