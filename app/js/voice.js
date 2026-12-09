// Conversational A1 voice/chat role-play partner backed by POST /api/talk + Web Speech de-DE.
import { S, save, today, addXP } from "./store.js";
import { esc, glossLine, wireGloss, speakOn } from "./lesson.js";
import { play, stopAudio } from "./audio.js";

const view = () => document.getElementById("view");

export const SCENES = [
  { id: "cafe", icon: "☕", title: "At the café", role: "friendly waiter in Berlin",
    openDe: "Guten Tag! Was möchten Sie trinken?", openEn: "Hello! What would you like to drink?",
    starterHint: "Einen Kaffee, bitte.",
    goals: ["Greet the waiter politely", "Order a drink", "Ask for the price or say thank you"] },
  { id: "bakery", icon: "🥐", title: "At the bakery", role: "helpful baker in Munich",
    openDe: "Grüß Gott! Was darf es heute sein?", openEn: "Hello! What can I get for you today?",
    starterHint: "Ich hätte gern zwei Brötchen.",
    goals: ["Say what you want to buy", "Say how many", "Pay and say goodbye"] },
  { id: "neighbour", icon: "👋", title: "Meet a neighbour", role: "new neighbour Max",
    openDe: "Hallo! Ich bin Max. Wie heißt du?", openEn: "Hi! I am Max. What is your name?",
    starterHint: "Hallo Max, ich heiße Anna.",
    goals: ["Say your name", "Say where you come from or live", "Ask how Max is doing"] },
  { id: "station", icon: "🚆", title: "Train station", role: "station attendant",
    openDe: "Guten Tag! Kann ich Ihnen helfen?", openEn: "Good day! Can I help you?",
    starterHint: "Wann fährt der Zug nach Hamburg?",
    goals: ["Ask about a train or platform", "Ask the time", "Say thank you"] },
  { id: "shop", icon: "🛒", title: "In the shop", role: "shop assistant",
    openDe: "Hallo! Suchen Sie etwas Bestimmtes?", openEn: "Hello! Are you looking for something specific?",
    starterHint: "Entschuldigung, wo ist die Milch?",
    goals: ["Ask where an item is", "Respond politely", "Say goodbye"] },
  { id: "free", icon: "💬", title: "Free A1 chat", role: "patient German speaking buddy",
    openDe: "Hallo! Worüber möchtest du heute sprechen?", openEn: "Hi! What would you like to talk about today?",
    starterHint: "Wie geht es dir heute?",
    goals: ["Say hello", "Share something about your day", "Ask a question back"] },
];

export function voiceView(sceneId) {
  if (!sceneId) return listView();
  const sc = SCENES.find(x => x.id === sceneId);
  if (!sc) return listView();
  return chatView(sc);
}

function listView() {
  const done = S.voice || {};
  view().innerHTML = `<a class="link" href="#/extra">‹ Use your German</a>
    <h1>🗣️ Voice partner</h1>
    <p class="muted small" style="margin-top:0">Practise short A1 conversations by voice or typing. Tap any German word in replies to see its meaning. First finish pays <b>+5 XP</b>.</p>
    ${SCENES.map(sc => {
      const d = done[sc.id];
      return `<button class="card storyrow" data-v="${sc.id}"><span class="sc">${sc.icon}</span>
        <span class="grow"><b>${esc(sc.title)}</b><div class="tiny muted">${esc(sc.goals.join(" · "))}</div>
        <div class="tiny muted">${d ? `✅ Done ${esc(d)}` : "New · +5 XP"}</div></span><span>›</span></button>`;
    }).join("")}`;
  view().querySelectorAll("[data-v]").forEach(b => (b.onclick = () => (location.hash = "#/talk/" + b.dataset.v)));
}

function chatView(sc) {
  document.body.classList.add("in-lesson");
  const msgs = [{ role: "bot", de: sc.openDe, en: sc.openEn, fix: "", hint: sc.starterHint }];
  const hit = new Set();
  let slow = false, busy = false, paid = !!(S.voice && S.voice[sc.id]), showEn = false, errMsg = "";
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  const speakBot = txt => {
    if (S.settings?.sound === false) return;
    play("", txt, slow);
  };

  const render = () => {
    const v = view();
    const allHit = hit.size >= sc.goals.length;
    v.innerHTML = `<div class="lesson-top"><button class="x" id="vx" aria-label="Close">✕</button>
      <div class="grow" style="font-weight:800;text-align:center">${sc.icon} ${esc(sc.title)}</div>
      <label class="slowtog" style="margin:0"><input type="checkbox" id="vslow" ${slow ? "checked" : ""}> 🐢</label></div>
    <div class="card" style="padding:10px 12px;margin-bottom:8px">
      <div class="row" style="justify-content:space-between;align-items:center">
        <span class="tiny muted" style="font-weight:800">MISSION · ${hit.size}/${sc.goals.length}</span>
        <button type="button" class="link small" id="ven" style="padding:0">${showEn ? "Hide English" : "Show English"}</button>
      </div>
      <div class="vc-goals">${sc.goals.map((g, i) => `<div class="tiny vc-goal ${hit.has(i) ? "ok" : "muted"}">${hit.has(i) ? "✅" : "○"} ${esc(g)}</div>`).join("")}</div>
    </div>
    <div class="vc-log" id="vlog">
      ${msgs.map((m, idx) => m.role === "me"
        ? `<div class="vc-msg me"><div>${esc(m.de)}</div></div>`
        : `<div class="vc-msg bot"><div class="row" style="gap:8px;align-items:flex-start">
            <button type="button" class="spk sm" data-play="${idx}" aria-label="Play">🔊</button>
            <div class="grow"><div style="font-weight:700">${glossLine(m.de)}</div>
              ${showEn ? `<div class="tiny muted" style="margin-top:2px">${esc(m.en)}</div>` : ""}
              ${m.fix ? `<div class="vc-fix">💬 <b>Coach:</b> ${esc(m.fix)}</div>` : ""}
            </div></div></div>`).join("")}
      ${busy ? `<div class="vc-msg bot muted small">Thinking…</div>` : ""}
      ${errMsg ? `<div class="card small">${esc(errMsg)} <a href="#/stories" class="link">Try guided Dialogue Roleplay ›</a></div>` : ""}
      ${allHit ? `<div class="card next-card" style="text-align:center"><b>🎉 Mission complete!</b><div class="small" style="margin-top:4px">${paid ? "Great warm-up — keep chatting or pick another scene." : "+5 XP earned!"}</div></div>` : ""}
    </div>
    <div style="margin-top:6px">
      ${msgs.at(-1)?.hint ? `<button type="button" class="link small" id="vhint" style="padding:2px 0;margin-bottom:4px">💡 Example reply: <b>${esc(msgs.at(-1).hint)}</b> (tap to use)</button>` : ""}
      <form id="vform" class="row" style="gap:6px">
        ${SR && speakOn() ? `<button type="button" class="btn ghost sm" id="vmic" style="width:auto;margin:0">🎤</button>` : ""}
        <input class="type grow" id="vinp" lang="de" autocomplete="off" placeholder="Say or type in German…" ${busy ? "disabled" : ""}>
        <button class="btn sm" type="submit" style="width:auto;margin:0" ${busy ? "disabled" : ""}>Send</button>
      </form>
    </div>`;
    const log = v.querySelector("#vlog");
    if (log) { wireGloss(log); log.scrollTop = log.scrollHeight; }
    v.querySelector("#vx").onclick = () => { stopAudio(); document.body.classList.remove("in-lesson"); location.hash = "#/talk"; };
    v.querySelector("#vslow").onchange = e => { slow = e.target.checked; };
    v.querySelector("#ven").onclick = () => { showEn = !showEn; render(); };
    v.querySelectorAll("[data-play]").forEach(b => (b.onclick = () => speakBot(msgs[+b.dataset.play].de)));
    const vh = v.querySelector("#vhint");
    if (vh) vh.onclick = () => { const inp = v.querySelector("#vinp"); if (inp) { inp.value = msgs.at(-1).hint; inp.focus(); } };

    const submitText = async txt => {
      const clean = String(txt || "").trim();
      if (!clean || busy) return;
      errMsg = "";
      msgs.push({ role: "me", de: clean });
      busy = true;
      render();
      try {
        const res = await fetch("api/talk", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            scenario: sc.title,
            role: sc.role,
            goals: sc.goals,
            words_known: Object.keys(S.words || {}).length,
            history: msgs.slice(-9, -1).map(m => ({ role: m.role, text: m.de })),
            user_text: clean,
          }),
        });
        const j = await res.json().catch(() => null);
        if (!res.ok || !j || !j.ok) {
          errMsg = (j && j.message) || "Voice partner needs an internet connection & AI key.";
        } else {
          (j.hit_goals || []).forEach(i => hit.add(i));
          if ((j.done || hit.size >= sc.goals.length) && !paid) {
            paid = true;
            S.voice = S.voice || {};
            S.voice[sc.id] = today();
            addXP(5);
            save();
          }
          msgs.push({ role: "bot", de: j.reply_de, en: j.reply_en, fix: j.gentle_fix || "", hint: j.hint_de || "" });
          busy = false;
          render();
          speakBot(j.reply_de);
          return;
        }
      } catch {
        errMsg = "Offline right now. Reconnect to chat with the Voice partner.";
      }
      busy = false;
      render();
    };

    v.querySelector("#vform").onsubmit = e => {
      e.preventDefault();
      submitText(v.querySelector("#vinp")?.value);
    };

    const micBtn = v.querySelector("#vmic");
    if (micBtn && SR) {
      micBtn.onclick = () => {
        stopAudio();
        const r = new SR();
        r.lang = "de-DE"; r.interimResults = false; r.maxAlternatives = 1;
        micBtn.disabled = true; micBtn.textContent = "🎙️…";
        r.onresult = ev => {
          const said = ev.results?.[0]?.[0]?.transcript || "";
          const inp = view().querySelector("#vinp");
          if (inp && said) inp.value = said;
        };
        r.onerror = () => { if (micBtn.isConnected) { micBtn.disabled = false; micBtn.textContent = "🎤"; } };
        r.onend = () => { if (micBtn.isConnected) { micBtn.disabled = false; micBtn.textContent = "🎤"; } };
        try { r.start(); } catch { micBtn.disabled = false; micBtn.textContent = "🎤"; }
      };
    }
  };

  render();
  speakBot(sc.openDe);
}
