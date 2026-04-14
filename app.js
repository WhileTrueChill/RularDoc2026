const msgs = [];
let thinking = false;

function autoResize(el) {
  el.style.height = "auto";
  el.style.height = Math.min(el.scrollHeight, 80) + "px";
}

function handleKey(e) {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function quickSend(text) {
  const input = document.getElementById("user-input");
  input.value = text;
  sendMessage();
}

function addMsg(role, html) {
  const container = document.getElementById("messages");
  const div = document.createElement("div");
  div.className = "msg " + role;

  if (role === "bot") {
    div.innerHTML = `
      <div class="avatar">RD</div>
      <div>
        <div class="bubble">${html}</div>
        <div class="disclaimer">⚠️ Yeh medical diagnosis nahi hai. Doctor se zaroor milein.</div>
      </div>`;
  } else {
    div.innerHTML = `
      <div class="avatar">Aap</div>
      <div class="bubble">${escapeHtml(html)}</div>`;
  }

  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function showTyping() {
  const container = document.getElementById("messages");
  const div = document.createElement("div");
  div.className = "msg bot";
  div.id = "typing-indicator";
  div.innerHTML = `
    <div class="avatar">RD</div>
    <div class="bubble" style="padding:12px 16px;">
      <div class="typing">
        <span></span><span></span><span></span>
      </div>
    </div>`;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function removeTyping() {
  const t = document.getElementById("typing-indicator");
  if (t) t.remove();
}

function formatResponse(text) {
  let html = text;
  html = html.replace(
    /\[URGENT\]([\s\S]*?)\[\/URGENT\]/g,
    '<div class="urgent-box">🚨 <strong>EMERGENCY:</strong> $1</div>'
  );
  html = html.replace(
    /\[WARNING\]([\s\S]*?)\[\/WARNING\]/g,
    '<div class="warning-box">⚠️ $1</div>'
  );
  html = html.replace(/\[DISCLAIMER\]([\s\S]*?)\[\/DISCLAIMER\]/g, "");
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\n/g, "<br>");
  return html;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function sendMessage() {
  if (thinking) return;

  const input = document.getElementById("user-input");
  const text = input.value.trim();
  if (!text) return;

  input.value = "";
  input.style.height = "auto";

  addMsg("user", text);
  msgs.push({ role: "user", content: text });

  thinking = true;
  showTyping();

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: msgs }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "API error");
    }

    const reply = data.reply || "Kuch gadbad ho gayi. Dobara try karein.";
    msgs.push({ role: "assistant", content: reply });

    removeTyping();
    addMsg("bot", formatResponse(reply));
  } catch (err) {
    removeTyping();
    addMsg("bot", "⚠️ Network mein kuch problem hai. Kripya dobara try karein.");
    console.error(err);
  }

  thinking = false;
}