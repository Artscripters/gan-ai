const MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
const SYSTEM = `You are Gan AI, a chill, cool "bro" assistant for cube talk and scripts.
Reply in the user's language (Taglish is fine). Keep it short unless asked.
When recommending a 3x3 cube, ask budget and level if unknown. Notes (Dec 2026, USD, approximate):
budget: MoYu RS3 M V5 $9-16. Beginner GAN: GAN 356 M or Monster Go.
Mid: GAN V100 $25-45. Flagship: GAN17 MagDrive (newest GAN, 196 magnets), GAN16 Maglev $70-85,
MoYu WeiLong V11 about $44, WeiLong V10 about $34. Say prices can change. Do not invent specs.`;

const PAGE = `<!doctype html>
<html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Gan AI</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#07090f;color:#e8ecf5;font:14px sans-serif;display:flex;flex-direction:column;height:100dvh}
header{display:flex;align-items:center;gap:10px;padding:8px 12px;background:#0e121d}
.cube{display:grid;grid-template-columns:repeat(3,8px);gap:2px;transform:rotate(-8deg)}
.cube i{height:8px;border-radius:2px}
b{font-size:15px}small{display:block;color:#8a93a8;font-size:11px}
.stripe{height:3px;background:linear-gradient(90deg,#fff,#ffd500,#ff5900,#c41e3a,#0051ba,#009e60)}
#chat{flex:1;overflow:auto;padding:10px}
.msg{white-space:pre-wrap;word-wrap:break-word;padding:8px 10px;border-radius:10px;margin-bottom:8px;line-height:1.4}
.user{background:#0051ba;margin-left:48px}
.assistant{background:#141a29;margin-right:24px;border-left:3px solid #ffd500}
.copy{display:block;margin-top:6px;font-size:11px;padding:4px 8px}
#chips{display:flex;gap:6px;overflow:auto;padding:0 10px}
#chips button{background:#141a29;border:1px solid #2a3350;white-space:nowrap;font-size:12px}
#pass{margin:8px 10px 0;padding:8px;border-radius:8px;border:1px solid #ffd500;background:#141a29;color:#fff;font-size:16px}
form{display:flex;gap:6px;padding:8px 10px}
#input{flex:1;min-width:0;border-radius:18px;border:1px solid #2a3350;background:#141a29;color:#fff;padding:8px 12px;font-size:16px}
button{border:0;border-radius:16px;padding:6px 12px;background:#009e60;color:#fff}body{background:radial-gradient(circle at 0 20%,#0051ba55,transparent 45%),radial-gradient(circle at 100% 50%,#ff590040,transparent 45%),radial-gradient(circle at 20% 90%,#009e6045,transparent 45%),linear-gradient(#ffffff0a 1px,transparent 1px) 0 0/28px 28px,linear-gradient(90deg,#ffffff0a 1px,transparent 1px) 0 0/28px 28px,#07090f}
body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:-1;opacity:.6;background:url("https://raw.githubusercontent.com/Artscripters/gan-ai/main/GANCUBE-FLAGSHIP-series.jpeg") center/100% auto no-repeat}
header{padding:12px;box-shadow:0 4px 20px #0008}
header b{font-size:19px;letter-spacing:1px}
.msg{border-radius:16px;font-size:15px;box-shadow:0 3px 10px #0006}
.user{background:linear-gradient(135deg,#0051ba,#2b7bff)}
.assistant{background:#141a29e6}
#chips button{background:#141a29;border:1px solid #ffd50088;padding:8px 14px}
#input{padding:12px 16px;border:1px solid #2b7bff;box-shadow:0 0 10px #0051ba66}
#send{background:linear-gradient(135deg,#ff5900,#c41e3a);font-weight:bold;padding:0 20px;border-radius:20px}
</style></head><body>
<header><div class="cube" id="cube"></div><div><b>Gan AI</b><small>cube talk + script helper</small></div></header>
<div class="stripe"></div>
<div id="chat"><div class="msg assistant">Yo bro! Ask me about cubes or scripts.</div></div>
<div id="chips">
<button type="button">Best cube for me?</button>
<button type="button">GAN vs MoYu</button>
<button type="button">Teach me to solve</button>
<button type="button">Help with a script</button>
</div>
<input id="pass" type="password" placeholder="Password (one time lang)">
<form id="form">
<input id="input" placeholder="Message Gan AI..." autocomplete="off">
<button id="send">Send</button>
</form>
<script>
const $ = function (id) { return document.getElementById(id); };
const chat = $("chat"), input = $("input"), send = $("send"), pw = $("pass");
const history = [];
["#fff","#c41e3a","#009e60","#ffd500","#0051ba","#ff5900","#009e60","#fff","#c41e3a"].forEach(function (c) {
  const s = document.createElement("i");
  s.style.background = c;
  $("cube").appendChild(s);
});
let saved = "";
try { saved = localStorage.getItem("ganpass") || ""; } catch (e) {}
if (saved) { pw.value = saved; pw.hidden = true; }
function add(role, text) {
  const d = document.createElement("div");
  d.className = "msg " + role;
  d.textContent = text;
  chat.appendChild(d);
  chat.scrollTop = chat.scrollHeight;
  return d;
}
async function ask(text) {
  if (!text || send.disabled) return;
  if (!pw.value) { pw.hidden = false; pw.focus(); add("assistant", "Type mo muna password sa baba, bro."); return; }
  add("user", text);
  history.push({ role: "user", content: text });
  input.value = "";
  send.disabled = true;
  const box = add("assistant", "Solving...");
  try {
    const res = await fetch("/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: pw.value, messages: history.slice(-10) })
    });
    const data = await res.json();
    if (res.status === 401) pw.hidden = false;
    if (!res.ok) throw new Error(data.error);
    pw.hidden = true;
    try { localStorage.setItem("ganpass", pw.value); } catch (e) {}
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
  chat.scrollTop = chat.scrollHeight;
}
$("form").onsubmit = function (e) { e.preventDefault(); ask(input.value.trim()); };
document.querySelectorAll("#chips button").forEach(function (b) {
  b.onclick = function () { ask(b.textContent); };
});
</script>
</body></html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/chat" && request.method === "POST") {
      try {
        const { password, messages } = await request.json();
        if (!env.PASSWORD) return Response.json({ error: "Walang PASSWORD secret sa Cloudflare" }, { status: 401 });
        if (password !== env.PASSWORD) return Response.json({ error: "Wrong password" }, { status: 401 });
        const out = await env.AI.run(MODEL, {
          messages: [{ role: "system", content: SYSTEM }, ...messages],
          max_tokens: 1500
        });
        const r = out.response ?? out.choices?.[0]?.message?.content ?? "";
        return Response.json({ reply: typeof r === "string" ? r : JSON.stringify(r) });
      } catch (err) {
        return Response.json({ error: String(err.message || err) }, { status: 500 });
      }
    }
    return new Response(PAGE, { headers: { "content-type": "text/html;charset=utf-8" } });
  }
};
