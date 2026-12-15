// Conversational A1 voice/chat role-play partner backed by POST /api/talk + native/Web Speech de-DE.
import { S, save, today, addXP } from "./store.js";
import { esc, glossLine, wireGloss, speakOn, SpeechRec, MIC_ERRORS } from "./lesson.js";
import { play, stopAudio } from "./audio.js";

const view = () => document.getElementById("view");

export const SCENES = [
  { id: "hello", icon: "👋", level: "From Lesson 1", title: "First hello", role: "friendly classmate Anna",
    openDe: "Hallo! Wie geht es dir?", openEn: "Hello! How are you?",
    starterHint: "Hallo! Danke, gut!",
    goals: ["Say hello", "Answer how you are", "Say goodbye (Tschüss!)"] },
  { id: "cafe", icon: "☕", level: "From Lesson 2", title: "At the café", role: "friendly waiter in Berlin",
    openDe: "Guten Tag! Kaffee oder Wasser?", openEn: "Hello! Coffee or water?",
    starterHint: "Kaffee, bitte.",
    goals: ["Greet politely", "Say bitte / Kaffee or Wasser", "Say danke or Tschüss"] },
  { id: "neighbour", icon: "🏡", level: "From Lesson 4", title: "Meet a neighbour", role: "new neighbour Max",
    openDe: "Hallo! Ich bin Max. Wie heißt du?", openEn: "Hi! I am Max. What is your name?",
    starterHint: "Hallo Max, ich heiße Anna.",
    goals: ["Say your name", "Say where you come from or live", "Ask how Max is doing"] },
  { id: "bakery", icon: "🥐", level: "From Lesson 10+", title: "At the bakery", role: "helpful baker in Munich",
    openDe: "Grüß Gott! Was darf es heute sein?", openEn: "Hello! What can I get for you today?",
    starterHint: "Ich hätte gern zwei Brötchen.",
    goals: ["Say what you want to buy", "Say how many", "Pay and say goodbye"] },
  { id: "station", icon: "🚆", level: "From Lesson 18+", title: "Train station", role: "station attendant",
    openDe: "Guten Tag! Kann ich Ihnen helfen?", openEn: "Good day! Can I help you?",
    starterHint: "Wann fährt der Zug nach Hamburg?",
    goals: ["Ask about a train or platform", "Ask the time", "Say thank you"] },
  { id: "order", icon: "🍽️", level: "Pattern: den and einen", title: "Order a meal", role: "waiter in a small restaurant",
    openDe: "Guten Abend! Was möchten Sie essen?", openEn: "Good evening! What would you like to eat?",
    starterHint: "Ich möchte einen Salat, bitte.",
    goals: ["Order food with einen, eine or ein", "Order a drink", "Ask for the bill"] },
  { id: "plan", icon: "📅", level: "Pattern: the verb bracket", title: "Make a plan", role: "friend Lukas who wants to meet",
    openDe: "Hallo! Hast du am Samstag Zeit?", openEn: "Hi! Do you have time on Saturday?",
    starterHint: "Ja! Wann kannst du kommen?",
    goals: ["Say when you have time (am, um)", "Use können, wollen or müssen", "Agree on a place and time"] },
  { id: "weekend", icon: "🏞️", level: "Pattern: the past", title: "My weekend", role: "colleague Sara on Monday morning",
    openDe: "Guten Morgen! Was hast du am Wochenende gemacht?", openEn: "Good morning! What did you do at the weekend?",
    starterHint: "Ich habe meine Freunde besucht.",
    goals: ["Say one thing with ich habe …", "Say one thing with ich bin …", "Ask Sara about her weekend"] },
  { id: "way", icon: "🗺️", level: "Pattern: wo or wohin", title: "Ask for the way", role: "friendly person in the street",
    openDe: "Hallo! Suchen Sie etwas?", openEn: "Hello! Are you looking for something?",
    starterHint: "Ja, wo ist der Bahnhof?",
    goals: ["Ask where a place is", "Ask how you get there (zum, zur)", "Say thank you"] },
  { id: "doctor", icon: "🩺", level: "Pattern: mir and mich", title: "At the doctor", role: "calm doctor",
    openDe: "Guten Tag! Was fehlt Ihnen?", openEn: "Good day! What is wrong?",
    starterHint: "Mir ist schlecht und ich habe Kopfschmerzen.",
    goals: ["Say what hurts", "Say since when (seit)", "Ask what you should do"] },
  { id: "shop", icon: "🛒", level: "Unit 5", title: "In the supermarket", role: "friendly supermarket worker",
    openDe: "Guten Tag! Suchen Sie etwas?", openEn: "Hello! Are you looking for something?",
    starterHint: "Ja, wo finde ich den Käse?",
    goals: ["Ask where a product is", "Say how much you need", "Ask what it costs"] },
  { id: "flat", icon: "🛋️", level: "Unit 8 and 10", title: "Look at a flat", role: "polite landlord Frau Berger",
    openDe: "Guten Tag! Das ist die Wohnung. Kommen Sie bitte herein!", openEn: "Hello! This is the flat. Please come in!",
    starterHint: "Danke! Wie viele Zimmer hat die Wohnung?",
    goals: ["Ask about the rooms", "Ask about the rent (die Miete)", "Say if you like it"] },
  { id: "clothes", icon: "👗", level: "Unit 11", title: "Buy clothes", role: "shop assistant in a clothes shop",
    openDe: "Guten Tag! Kann ich Ihnen helfen?", openEn: "Hello! Can I help you?",
    starterHint: "Ja, ich suche eine Jacke.",
    goals: ["Say what you are looking for", "Say your size or a colour", "Ask for the price"] },
  { id: "phone", icon: "📞", level: "Unit 12", title: "A phone call", role: "receptionist of the company Berger",
    openDe: "Firma Berger, guten Tag!", openEn: "Berger company, hello!",
    starterHint: "Guten Tag, hier ist Sam Sharma.",
    goals: ["Say who you are", "Say who you want to speak to", "Leave a message or say when you call back"] },
  { id: "boss", icon: "💼", level: "Unit 6", title: "Talk to your boss", role: "friendly boss Frau Weber",
    openDe: "Guten Morgen! Wie geht es Ihnen heute?", openEn: "Good morning! How are you today?",
    starterHint: "Guten Morgen! Nicht so gut. Ich bin krank.",
    goals: ["Say that you are ill", "Say that you go to the doctor", "Say when you come back"] },
  { id: "emergency", icon: "🚑", level: "Unit 10", title: "Practise an emergency call", role: "calm person at the emergency number, in a practice call",
    openDe: "Notruf, guten Tag. Wo sind Sie?", openEn: "Emergency services, hello. Where are you?",
    starterHint: "Ich bin in der Gartenstraße 5.",
    goals: ["Say where you are", "Say what happened", "Say how many people are injured"] },
  { id: "free", icon: "💬", level: "Any lesson", title: "Free A1 chat", role: "patient German speaking buddy",
    openDe: "Hallo! Wie geht es dir heute?", openEn: "Hi! How are you today?",
    starterHint: "Mir geht es gut, danke!",
    goals: ["Say hello", "Share one short sentence", "Ask a simple question back"] },
];

export function voiceView(sceneId, opts = {}) {
  if (!sceneId) return listView();
  const sc = SCENES.find(x => x.id === sceneId);
  if (!sc) return listView();
  return chatView(sc, opts);
}

function listView() {
  const done = S.voice || {};
  view().innerHTML = `<a class="link" href="#/extra">‹ Use your German</a>
    <h1>🗣️ Voice partner</h1>
    <p class="muted small" style="margin-top:0">Practise short A1 conversations by voice or typing. Tap any German word in replies to see its meaning. First finish pays <b>+5 XP</b>.</p>
    ${SCENES.map(sc => {
      const d = done[sc.id];
      return `<button class="card storyrow" data-v="${sc.id}"><span class="sc">${sc.icon}</span>
        <span class="grow"><b>${esc(sc.title)}</b> <span class="tiny muted">· ${esc(sc.level)}</span><div class="tiny muted">${esc(sc.goals.join(" · "))}</div>
        <div class="tiny muted">${d ? `✅ Done ${esc(d)}` : "New · +5 XP"}</div></span><span>›</span></button>`;
    }).join("")}`;
  view().querySelectorAll("[data-v]").forEach(b => (b.onclick = () => (location.hash = "#/talk/" + b.dataset.v)));
}

function chatView(sc, { onLogin } = {}) {
  document.body.classList.add("in-lesson");
  const msgs = [{ role: "bot", de: sc.openDe, en: sc.openEn, fix: "", hint: sc.starterHint }];
  const hit = new Set();
  let slow = false, busy = false, paid = !!(S.voice && S.voice[sc.id]), justWon = false, showEn = false, errMsg = "", needAuth = false, audioWarn = "";
  let pendingText = "", draft = "", activeRec = null, closed = false, reqTok = 0, speakPoll = null, speaking = false;

  const setSpeaking = on => {
    speaking = on;
    const av = view().querySelector("#vc-av");
    if (av) av.classList.toggle("speaking", on);
  };
  const stopRec = () => { if (activeRec) { const r = activeRec; activeRec = null; try { r.abort(); } catch { /* ignore */ } } };
  const cleanup = () => {
    if (closed) return;
    closed = true;
    reqTok++;
    if (speakPoll) { clearInterval(speakPoll); speakPoll = null; }
    stopRec();
    stopAudio();
    window.removeEventListener("hashchange", onNav);
    window.removeEventListener("a1:audio-failed", onAudioFail);
  };
  const onNav = () => cleanup();
  const onAudioFail = () => { if (!closed) { setSpeaking(false); audioWarn = "No German voice on this device — read & tap words below."; const n = view().querySelector("#vaudio"); if (n) { n.textContent = audioWarn; n.hidden = false; } } };
  window.addEventListener("hashchange", onNav);
  window.addEventListener("a1:audio-failed", onAudioFail);

  const speakBot = txt => {
    if (closed) return;
    if (speakPoll) { clearInterval(speakPoll); speakPoll = null; }
    stopAudio();
    setSpeaking(true);
    play("", txt, slow);
    const estMs = Math.min(8000, Math.max(1500, String(txt || "").length * (slow ? 95 : 65)));
    const started = Date.now();
    speakPoll = setInterval(() => {
      if (closed) { clearInterval(speakPoll); speakPoll = null; return; }
      const ss = window.speechSynthesis;
      const elapsed = Date.now() - started;
      if ((ss && !ss.speaking && elapsed > 350) || elapsed > estMs) {
        clearInterval(speakPoll); speakPoll = null; setSpeaking(false);
      }
    }, 150);
  };

  const render = () => {
    if (closed) return;
    const v = view();
    const allHit = hit.size >= sc.goals.length;
    v.innerHTML = `<div class="vc-wrap"><div class="lesson-top" style="margin-bottom:8px">
        <button class="x" id="vx" aria-label="Close">✕</button>
        <div class="vc-avatar ${speaking ? "speaking" : ""}" id="vc-av" aria-hidden="true">
          <svg viewBox="0 0 36 36" width="34" height="34">
            <circle cx="18" cy="18" r="16" fill="var(--n)" opacity="0.16"/>
            <circle cx="13" cy="15" r="2" fill="var(--ink)"/>
            <circle cx="23" cy="15" r="2" fill="var(--ink)"/>
            <ellipse class="vc-mouth" cx="18" cy="23" rx="4.5" ry="1.8" fill="var(--ink)"/>
          </svg>
          <span class="vc-waves"><i></i><i></i><i></i></span>
        </div>
        <div class="grow"><b>${sc.icon} ${esc(sc.title)}</b> <span class="tiny muted">(${hit.size}/${sc.goals.length})</span></div>
        <button type="button" class="link small" id="ven" style="padding:2px 8px">${showEn ? "Hide EN" : "EN"}</button>
        <label class="slowtog" style="margin:0"><input type="checkbox" id="vslow" ${slow ? "checked" : ""}> 🐢 Slow</label>
      </div>
      <div class="tiny muted" id="vaudio" ${audioWarn ? "" : "hidden"} style="margin:-2px 0 6px">${esc(audioWarn)}</div>
      <details class="card vc-mission" ${hit.size === 0 ? "open" : ""} style="padding:10px 12px">
        <summary><span>YOUR MISSION · ${esc(sc.level.toUpperCase())} (${hit.size}/${sc.goals.length})</span><span class="tiny muted">Details ▾</span></summary>
        <div class="vc-goals">${sc.goals.map((g, i) => `<div class="tiny vc-goal ${hit.has(i) ? "ok" : "muted"}">${hit.has(i) ? "✅" : "○"} ${esc(g)}</div>`).join("")}</div>
      </details>
      <div class="vc-log" id="vlog">
        ${msgs.map((m, idx) => m.role === "me"
          ? `<div class="vc-msg me"><div>${esc(m.de)}</div></div>`
          : `<div class="vc-msg bot"><div class="row" style="gap:8px;align-items:flex-start">
                <button type="button" class="spk sm" data-play="${idx}" aria-label="Listen">🔊</button>
                <div class="grow"><div style="font-weight:700">${glossLine(m.de)}</div>
                ${showEn && m.en ? `<div class="tiny muted" style="margin-top:2px">${esc(m.en)}</div>` : ""}
                ${m.fix ? `<div class="vc-fix">💬 <b>Coach:</b> ${esc(m.fix)}</div>` : ""}
              </div></div></div>`).join("")}
        ${pendingText ? `<div class="vc-msg me"><div>${esc(pendingText)}</div></div>` : ""}
        ${busy ? `<div class="vc-msg bot muted small">Thinking…</div>` : ""}
        ${errMsg ? `<div class="card small">${esc(errMsg)} ${needAuth ? `<button type="button" class="link small" id="vlogin" style="padding:0 4px">Sign in ›</button>` : ""} <a href="#/stories" class="link">Try guided Dialogues ›</a></div>` : ""}
        ${allHit ? `<div class="card next-card" style="text-align:center"><b>🎉 Mission complete!</b><div class="small" style="margin-top:4px">${justWon ? "+5 XP earned!" : "Great warm-up — keep chatting or pick another scene."}</div></div>` : ""}
      </div>
      <div style="margin-top:6px">
        ${msgs.at(-1)?.hint ? `<button type="button" class="vc-hint-pill" id="vhint">💡 Example reply: <b>${esc(msgs.at(-1).hint)}</b></button>` : ""}
        <form id="vform" class="row" style="gap:6px">
          ${SpeechRec && speakOn() ? `<button type="button" class="btn ghost sm" id="vmic" style="width:auto;margin:0" aria-label="Speak German" ${busy ? "disabled" : ""}>🎤</button>` : ""}
          <input class="type grow" id="vinp" lang="de" autocomplete="off" placeholder="Say or type in German…" value="${esc(draft)}" ${busy ? "disabled" : ""}>
          <button class="btn sm" type="submit" style="width:auto;margin:0" ${busy ? "disabled" : ""}>Send</button>
        </form>
      </div></div>`;
    const log = v.querySelector("#vlog");
    if (log) { wireGloss(log); log.scrollTop = log.scrollHeight; }
    const inpEl = v.querySelector("#vinp");
    if (inpEl) inpEl.oninput = () => { draft = inpEl.value; };
    v.querySelector("#vx").onclick = () => { cleanup(); document.body.classList.remove("in-lesson"); location.hash = "#/talk"; };
    v.querySelector("#vslow").onchange = e => { slow = e.target.checked; };
    v.querySelector("#ven").onclick = () => { stopRec(); showEn = !showEn; render(); };
    v.querySelectorAll("[data-play]").forEach(b => (b.onclick = () => speakBot(msgs[+b.dataset.play].de)));
    const vlogBtn = v.querySelector("#vlogin");
    if (vlogBtn) vlogBtn.onclick = () => { cleanup(); document.body.classList.remove("in-lesson"); if (onLogin) onLogin(); else location.hash = "#/today"; };
    const vh = v.querySelector("#vhint");
    if (vh) vh.onclick = () => { if (inpEl) { inpEl.value = draft = msgs.at(-1).hint; inpEl.focus(); } };

    const submitText = async txt => {
      const clean = String(txt || "").trim();
      if (!clean || busy || closed) return;
      stopRec();
      const myTok = ++reqTok;
      errMsg = ""; needAuth = false;
      pendingText = clean;
      draft = "";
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
            history: msgs.slice(-8).map(m => ({ role: m.role, text: m.de })),
            user_text: clean,
          }),
        });
        const j = await res.json().catch(() => null);
        if (closed || myTok !== reqTok) return;
        if (!res.ok || !j || !j.ok) {
          draft = clean;
          if (res.status === 401) {
            needAuth = true;
            errMsg = "Sign in with your account to chat with the Voice partner.";
          } else {
            errMsg = (j && (j.message || j.error)) || "Voice partner needs an internet connection & AI key.";
          }
        } else {
          msgs.push({ role: "me", de: clean });
          (j.hit_goals || []).forEach(i => hit.add(i));
          if (hit.size >= sc.goals.length && !paid) {
            paid = true;
            justWon = true;
            S.voice = S.voice || {};
            S.voice[sc.id] = today();
            addXP(5);
            save();
          }
          msgs.push({ role: "bot", de: j.reply_de, en: j.reply_en, fix: j.gentle_fix || "", hint: j.hint_de || "" });
          pendingText = "";
          busy = false;
          render();
          speakBot(j.reply_de);
          return;
        }
      } catch {
        if (closed || myTok !== reqTok) return;
        draft = clean;
        errMsg = "Offline right now. Reconnect to chat with the Voice partner.";
      }
      pendingText = "";
      busy = false;
      render();
    };

    v.querySelector("#vform").onsubmit = e => {
      e.preventDefault();
      submitText(v.querySelector("#vinp")?.value);
    };

    const micBtn = v.querySelector("#vmic");
    if (micBtn && SpeechRec) {
      micBtn.onclick = () => {
        if (busy || closed) return;
        if (activeRec) {
          try { activeRec.stop(); } catch { stopRec(); }
          return;
        }
        stopAudio();
        const r = activeRec = new SpeechRec();
        r.lang = "de-DE"; r.interimResults = false; r.maxAlternatives = 1;
        micBtn.classList.add("mic-live"); micBtn.textContent = "● Listening…"; micBtn.setAttribute("aria-label", "Stop listening");
        errMsg = ""; needAuth = false;
        r.onresult = ev => {
          if (closed || activeRec !== r) return;
          const said = ev.results?.[0]?.[0]?.transcript || "";
          const inp = view().querySelector("#vinp");
          if (inp && said) { inp.value = draft = said; }
        };
        r.onerror = ev => {
          if (closed || activeRec !== r || !micBtn.isConnected) return;
          activeRec = null;
          if (ev?.error !== "aborted") errMsg = MIC_ERRORS[ev?.error] || "Couldn't hear that. Try again or type below.";
          micBtn.classList.remove("mic-live"); micBtn.textContent = "🎤"; micBtn.setAttribute("aria-label", "Speak German");
          render();
        };
        r.onend = () => {
          if (activeRec === r) activeRec = null;
          if (!closed && micBtn.isConnected) { micBtn.classList.remove("mic-live"); micBtn.textContent = "🎤"; micBtn.setAttribute("aria-label", "Speak German"); }
        };
        try { r.start(); } catch { activeRec = null; micBtn.classList.remove("mic-live"); micBtn.textContent = "🎤"; }
      };
    }
  };

  render();
  speakBot(sc.openDe);
}
