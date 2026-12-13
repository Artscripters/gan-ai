const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const SYSTEM = "You are Gan AI, a friendly personal assistant and script helper. " +
  "Reply in the user's language (Taglish is fine). When giving code, put the code first, then a short explanation.";

const PAGE = `<!doctype html>
<html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Gan AI</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#0b1020;color:#eef;font-family:sans-serif;display:flex;flex-direction:column;height:100dvh}
header{padding:12px;font-weight:bold;border-bottom:1px solid #223}
#chat{flex:1;overflow:auto;padding:12px}
.msg{white-space:pre-wrap;word-wrap:break-word;padding:10px;border-radius:12px;margin-bottom:10px}
.user{background:#2746a8;margin-left:40px}
.assistant{background:#18203a;margin-right:20px}
.copy{display:block;margin-top:8px}
form{display:flex;gap:8px;padding:10px}
textarea{flex:1;border-radius:10px;padding:10px;font-size:16px}
button{border:0;border-radius:10px;padding:8px 14px;background:#4f7cff;color:#fff}
</style></head><body>
<header>Gan AI</header>
<div id="chat"></div>
<form id="form">
<textarea id="input" rows="2" placeholder="Type here..."></textarea>
<button id="send">Send</button>
</form>
<script>
const chat = document.getElementById("chat");
const input = document.getElementById("input");
const send = document.getElementById("send");
const history = [];
function add(role, text) {
  const d = document.createElement("div");
  d.className = "msg " + role;
  d.textContent = text;
  chat.appendChild(d);
  chat.scrollTop = chat.scrollHeight;
  return d;
}
document.getElementById("form").onsubmit = async function (e) {
  e.preventDefault();
  const text = input.value.trim();
  if (!text || send.disabled) return;
  let pass = localStorage.getItem("ganpass") || prompt("Password:");
  if (!pass) return;
  add("user", text);
  history.push({ role: "user", content: text });
  input.value = "";
  send.disabled = true;
  const box = add("assistant", "Thinking...");
  try {
    const res = await fetch("/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: pass, messages: history.slice(-10) })
    });
    const data = await res.json();
    if (res.status === 401) localStorage.removeItem("ganpass");
    if (!res.ok) throw new Error(data.error);
    localStorage.setItem("ganpass", pass);
    history.push({ role: "assistant", content: data.reply });
    box.textContent = data.reply;
    const b = document.createElement("button");
    b.className = "copy";
    b.textContent = "Copy";
    b.onclick = function () { navigator.clipboard.writeText(data.reply); b.textContent = "Copied"; };
    box.appendChild(b);
  } catch (err) {
    history.pop();
    box.textContent = "Error: " + err.message;
    input.value = text;
  }
  send.disabled = false;
};
</script>
</body></html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/chat" && request.method === "POST") {
      try {
        const { password, messages } = await request.json();
        if (!env.PASSWORD || password !== env.PASSWORD) {
          return Response.json({ error: "Wrong password" }, { status: 401 });
        }
        const out = await env.AI.run(MODEL, {
          messages: [{ role: "system", content: SYSTEM }, ...messages],
          max_tokens: 2048
        });
        const r = out.response ?? out.choices?.[0]?.message?.content ?? "";
        const reply = typeof r === "string" ? r : JSON.stringify(r);
        return Response.json({ reply });
      } catch (err) {
        return Response.json({ error: String(err.message || err) }, { status: 500 });
      }
    }
    return new Response(PAGE, { headers: { "content-type": "text/html;charset=utf-8" } });
  }
};
