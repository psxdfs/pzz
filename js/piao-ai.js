/**
 * 文件名：piao-ai.js
 * 作者：朴哲震  学号：24001010606
 * 编写时间：2026-12-10
 * 功能：AI 音乐助手页脚本——维护对话上下文调用 /api/ai/chat（LLM 服务端代理），
 *       渲染对话气泡，支持快捷提问
 */

piaoPageInit('ai.html');

const piaoChatBox = document.getElementById('piaoChatBox');
const piaoChatInput = document.getElementById('piaoChatInput');
const piaoSendBtn = document.getElementById('piaoChatSend');
const piaoMessages = []; // 对话上下文 [{role, content}]

function piaoAppendMsg(piaoRole, piaoText) {
  const piaoDiv = document.createElement('div');
  piaoDiv.className = 'piao-chat-msg ' + (piaoRole === 'user' ? 'piao-me' : 'piao-ai');
  piaoDiv.textContent = piaoText;
  piaoChatBox.appendChild(piaoDiv);
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}

let piaoSending = false;

async function piaoSendChat(piaoText) {
  piaoText = (piaoText || '').trim();
  if (!piaoText || piaoSending) return;
  piaoSending = true;

  piaoAppendMsg('user', piaoText);
  piaoMessages.push({ role: 'user', content: piaoText });
  piaoChatInput.value = '';

  const piaoResp = await piaoFetch('/api/ai/chat', { method: 'POST', body: { messages: piaoMessages } });

  if (piaoResp.code !== 0) {
    piaoAppendMsg('ai', '出错了：' + piaoResp.message);
  } else {
    document.getElementById('piaoAiMode').textContent =
      piaoResp.data.mode === 'online' ? '在线模型' : '离线演示';
    piaoAppendMsg('ai', piaoResp.data.reply);
    piaoMessages.push({ role: 'assistant', content: piaoResp.data.reply });
  }

  piaoSending = false;
}

piaoSendBtn.addEventListener('click', function () { piaoSendChat(piaoChatInput.value); });
piaoChatInput.addEventListener('keydown', function (piaoE) {
  if (piaoE.key === 'Enter') piaoSendChat(piaoChatInput.value);
});

// 快捷提问
document.getElementById('piaoQuickAsk').addEventListener('click', function (piaoE) {
  const piaoBtn = piaoE.target.closest('button');
  if (piaoBtn) piaoSendChat(piaoBtn.textContent);
});
