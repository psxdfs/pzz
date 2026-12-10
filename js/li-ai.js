/**
 * 文件名：li-ai.js
 * 作者：li  学号：20250000
 * 编写时间：2026-12-10
 * 功能：AI 音乐助手页脚本——维护对话上下文调用 /api/ai/chat（LLM 服务端代理），
 *       渲染对话气泡，支持快捷提问
 */

liPageInit('ai.html');

const liChatBox = document.getElementById('liChatBox');
const liChatInput = document.getElementById('liChatInput');
const liSendBtn = document.getElementById('liChatSend');
const liMessages = []; // 对话上下文 [{role, content}]

function liAppendMsg(liRole, liText) {
  const liDiv = document.createElement('div');
  liDiv.className = 'li-chat-msg ' + (liRole === 'user' ? 'li-me' : 'li-ai');
  liDiv.textContent = liText;
  liChatBox.appendChild(liDiv);
  window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}

let liSending = false;

async function liSendChat(liText) {
  liText = (liText || '').trim();
  if (!liText || liSending) return;
  liSending = true;

  liAppendMsg('user', liText);
  liMessages.push({ role: 'user', content: liText });
  liChatInput.value = '';

  const liResp = await liFetch('/api/ai/chat', { method: 'POST', body: { messages: liMessages } });

  if (liResp.code !== 0) {
    liAppendMsg('ai', '出错了：' + liResp.message);
  } else {
    document.getElementById('liAiMode').textContent =
      liResp.data.mode === 'online' ? '在线模型' : '离线演示';
    liAppendMsg('ai', liResp.data.reply);
    liMessages.push({ role: 'assistant', content: liResp.data.reply });
  }

  liSending = false;
}

liSendBtn.addEventListener('click', function () { liSendChat(liChatInput.value); });
liChatInput.addEventListener('keydown', function (liE) {
  if (liE.key === 'Enter') liSendChat(liChatInput.value);
});

// 快捷提问
document.getElementById('liQuickAsk').addEventListener('click', function (liE) {
  const liBtn = liE.target.closest('button');
  if (liBtn) liSendChat(liBtn.textContent);
});
