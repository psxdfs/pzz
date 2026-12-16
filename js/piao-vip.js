/**
 * 文件名：piao-vip.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-13
 * 功能：会员中心页脚本——会员状态渲染（登录/未开通/已开通）、套餐选择、
 *       模拟收银台（倒计时支付）与开通接口调用
 */

piaoPageInit(null);

let piaoPlan = { plan: 'quarter', name: '季度会员', price: 45 };
let piaoPayTimer = null;

/* ================= 会员状态渲染 ================= */

async function piaoRenderStatus() {
  const piaoToken = piaoStoreGet('token', '');
  const piaoHeroTitle = document.getElementById('piaoVipTitle');
  const piaoHeroStatus = document.getElementById('piaoVipStatus');

  if (!piaoToken) {
    piaoHeroTitle.textContent = '咪咕会员';
    piaoHeroStatus.textContent = '登录后查看会员状态';
    piaoHeroStatus.insertAdjacentHTML('afterend', '<a class="piao-vip-login" href="login.html">立即登录</a>');
    return;
  }

  const piaoResp = await piaoFetch('/api/user/info');
  if (piaoResp.code !== 0) {
    piaoHeroStatus.textContent = '登录已失效，请重新登录';
    return;
  }
  const piaoUser = piaoResp.data;
  piaoStoreSet('user', piaoUser); // 同步最新会员状态

  if (piaoUser.is_vip === 1) {
    piaoHeroTitle.innerHTML = '咪咕会员 <i class="piao-vip-tag">VIP</i>';
    const piaoDays = Math.max(0, Math.ceil((new Date(piaoUser.vip_expire) - new Date()) / 86400000));
    piaoHeroStatus.textContent = piaoUser.nickname + '，你的会员有效期至 ' + piaoUser.vip_expire + '（剩余 ' + piaoDays + ' 天）';
  } else {
    piaoHeroTitle.textContent = '开通咪咕会员';
    piaoHeroStatus.textContent = piaoUser.nickname + '，开通会员畅听完整 VIP 曲库';
  }
}

/* ================= 套餐选择 ================= */

document.getElementById('piaoVipPlans').addEventListener('click', function (piaoE) {
  const piaoCard = piaoE.target.closest('.piao-plan');
  if (!piaoCard) return;
  document.querySelectorAll('.piao-plan').forEach(function (piaoP) { piaoP.classList.remove('piao-on'); });
  piaoCard.classList.add('piao-on');
  piaoPlan = { plan: piaoCard.dataset.plan, name: piaoCard.dataset.name, price: piaoCard.dataset.price };
  document.getElementById('piaoVipBuy').textContent = '立即开通 ¥' + piaoPlan.price;
});

/* ================= 模拟收银台 ================= */

const piaoMask = document.getElementById('piaoCashierMask');

document.getElementById('piaoVipBuy').addEventListener('click', function () {
  const piaoToken = piaoStoreGet('token', '');
  if (!piaoToken) {
    if (confirm('开通会员需要先登录，是否前往登录页？')) location.href = 'login.html';
    return;
  }
  document.getElementById('piaoCashierAmount').textContent = '¥' + piaoPlan.price;
  piaoMask.style.display = 'flex';
  piaoStartCountdown();
});

function piaoStartCountdown() {
  let piaoLeft = 10;
  document.getElementById('piaoCashierCountdown').textContent = piaoLeft;
  clearInterval(piaoPayTimer);
  piaoPayTimer = setInterval(async function () {
    piaoLeft--;
    if (piaoLeft <= 0) {
      clearInterval(piaoPayTimer);
      await piaoPaySuccess();
      return;
    }
    document.getElementById('piaoCashierCountdown').textContent = piaoLeft;
  }, 1000);
}

async function piaoPaySuccess() {
  const piaoResp = await piaoFetch('/api/user/vip', {
    method: 'POST',
    body: { plan: piaoPlan.plan }
  });
  piaoMask.style.display = 'none';
  if (piaoResp.code === 0) {
    piaoStoreSet('user', Object.assign(piaoStoreGet('user', {}), piaoResp.data));
    piaoToast(piaoResp.message);
    piaoRenderStatus();
  } else {
    piaoToast(piaoResp.message);
  }
}

document.getElementById('piaoCashierClose').addEventListener('click', function () {
  clearInterval(piaoPayTimer);
  piaoMask.style.display = 'none';
  piaoToast('已取消支付');
});

(async function piaoMain() {
  await piaoRenderStatus();
})();
