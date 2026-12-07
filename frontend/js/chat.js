/* ==========================================================
 * 锐点 AI 助手 - 前端聊天逻辑
 * 后端：Supabase Edge Function (ai-chat)
 *       -> 服务端携带 secret 中的 SILICONFLOW_API_KEY
 *          调用 SiliconFlow (deepseek-ai/DeepSeek-V4-Flash)
 * 前端只持有公开的 anon key，API Key 永不出现在浏览器
 * ========================================================== */

// ---- Supabase 配置 ----
const SUPABASE_URL = 'https://dgihvyvyfhpzulfjfklo.supabase.co';
// Edge Function 网关要求 JWT（verify_jwt=true），anon key 是合法 JWT
const ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRnaWh2eXZ5ZmhwenVsZmpma2xvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MTA1OTksImV4cCI6MjExMDk4NjU5OX0.yqGd5PWDBTsBzv27bgA8KP8imcmhAHZFRD_cnQsfn0E';
const EDGE_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/ai-chat`;

const SYSTEM_PROMPT =
  '你是「锐点 AI 助手」，一个友好、专业、简洁的中文智能助手。回答请使用中文，条理清晰，必要时分点说明。';

// ---- DOM ----
const $ = (id) => document.getElementById(id);
const chatMessages = $('chatMessages');
const chatWelcome = $('chatWelcome');
const chatInput = $('chatInput');
const sendBtn = $('sendBtn');
const clearBtn = $('clearBtn');
const chatStatus = $('chatStatus');

// ---- 会话状态 ----
// 完整消息数组（含 system），每次请求整组发给 Edge Function
let conversation = [{ role: 'system', content: SYSTEM_PROMPT }];
let streaming = false; // 是否正在接收流式回复

/* ============ 渲染 ============ */

function esc(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}

// 追加一条消息气泡，返回气泡文本节点容器（供流式追加用）
function appendMessage(role, text) {
  const isUser = role === 'user';
  const row = document.createElement('div');
  row.className = `msg-row ${isUser ? 'user' : 'ai'}`;
  row.innerHTML = `
    <div class="msg-avatar">${isUser ? '我' : 'AI'}</div>
    <div class="msg-body">
      <div class="msg-name">${isUser ? '我' : '锐点 AI'}</div>
      <div class="msg-bubble">${esc(text)}</div>
    </div>`;
  chatMessages.appendChild(row);
  scrollToBottom();
  return row.querySelector('.msg-bubble');
}

function scrollToBottom() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function setStatus(text, isError) {
  chatStatus.hidden = !text;
  chatStatus.textContent = text || '';
  chatStatus.classList.toggle('error', !!isError);
}

/* ============ 对话持久化（localStorage） ============ */

function saveConversation() {
  // system 消息不持久化，恢复时重新注入
  const payload = conversation.filter((m) => m.role !== 'system');
  try {
    localStorage.setItem('rd_chat_history', JSON.stringify(payload));
  } catch {}
}

function restoreConversation() {
  try {
    const saved = JSON.parse(localStorage.getItem('rd_chat_history') || '[]');
    if (Array.isArray(saved) && saved.length) {
      conversation = [
        { role: 'system', content: SYSTEM_PROMPT },
        ...saved.filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string'),
      ];
      // 恢复历史气泡
      conversation.forEach((m) => {
        if (m.role !== 'system') {
          hideWelcome();
          appendMessage(m.role, m.content);
        }
      });
    }
  } catch {}
}

function hideWelcome() {
  if (chatWelcome) chatWelcome.remove();
}

function clearConversation() {
  conversation = [{ role: 'system', content: SYSTEM_PROMPT }];
  localStorage.removeItem('rd_chat_history');
  chatMessages.innerHTML = '';
  chatMessages.appendChild(chatWelcome); // 恢复欢迎卡片
  chatWelcome.style.display = '';
  setStatus('');
}

/* ============ 调用 Edge Function（SSE 流式） ============ */

async function sendMessage() {
  const text = chatInput.value.trim();
  if (!text || streaming) return;

  hideWelcome();
  appendMessage('user', text);
  conversation.push({ role: 'user', content: text });
  saveConversation();

  // 锁定输入
  streaming = true;
  sendBtn.disabled = true;
  chatInput.value = '';
  autoGrow();
  setStatus('AI 正在思考…');

  // 先放一个空 AI 气泡 + 三点动画
  const bubble = appendMessage('assistant', '');
  bubble.innerHTML = '<span class="dots"><i></i><i></i><i></i></span>';

  try {
    const res = await fetch(EDGE_FUNCTION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': ANON_KEY,
        'Authorization': `Bearer ${ANON_KEY}`,
      },
      body: JSON.stringify({ messages: conversation }),
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      throw new Error(`请求失败 (HTTP ${res.status}) ${detail.slice(0, 200)}`);
    }

    // 逐段解析 SSE 流
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let answer = '';
    bubble.textContent = '';

    const cursor = document.createElement('span');
    cursor.className = 'typing-cursor';
    bubble.appendChild(cursor);

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      let idx;
      while ((idx = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, idx).trim();
        buffer = buffer.slice(idx + 1);
        if (!line.startsWith('data:')) continue;

        const payload = line.slice(5).trim();
        if (payload === '[DONE]') continue;
        try {
          const delta = JSON.parse(payload)?.content;
          if (typeof delta === 'string' && delta) {
            answer += delta;
            cursor.before(document.createTextNode(delta));
            scrollToBottom();
          }
        } catch {}
      }
    }
    cursor.remove();

    if (!answer) throw new Error('模型未返回内容，请稍后重试');

    conversation.push({ role: 'assistant', content: answer });
    saveConversation();
    setStatus('');
  } catch (err) {
    // 失败时移除空气泡的错误显示
    bubble.innerHTML = `⚠️ ${esc(err.message || '网络错误，请稍后重试')}`;
    bubble.style.background = '#fdf1f2';
    bubble.style.borderColor = '#f5dfe2';
    setStatus(err.message || '请求失败', true);
  } finally {
    streaming = false;
    sendBtn.disabled = false;
    chatInput.focus();
  }
}

/* ============ 输入框自适应高度 ============ */

function autoGrow() {
  chatInput.style.height = 'auto';
  chatInput.style.height = Math.min(chatInput.scrollHeight, 140) + 'px';
}

/* ============ 事件绑定 ============ */

sendBtn.addEventListener('click', sendMessage);

chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});
chatInput.addEventListener('input', autoGrow);

clearBtn.addEventListener('click', clearConversation);

// 欢迎页快捷提问
document.querySelectorAll('.tip-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    chatInput.value = chip.dataset.q;
    sendMessage();
  });
});

/* ============ 初始化 ============ */

restoreConversation();
chatInput.focus();
