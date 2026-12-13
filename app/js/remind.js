// ⏰ Reminders (native Android app only). The learner keeps a list of reminders on this phone: daily study (per course),
// streak at risk, reviews due, and own reminders. The phone stores the list and fires each one with the app closed
// (native/.../widget/Reminders.kt). The page sends each course's status after every save (pushStatus), so the phone can
// skip a reminder that is not needed (goal done, streak safe, nothing due).
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// gates(): the active Hunter's Path gates [{id, icon, title}] when that course is open, else null (unknown)
let host = { sheet: null, closeSheet: null, toast: null, courses: () => [], gates: () => null };
export const setRemindHost = h => { host = h; };
const N = () => window.LevelUpNative;
/** true when the installed Android app can keep reminders (APK 2026.11.29 and later) */
export const remindOn = () => !!(N() && N().setReminders);

export const KINDS = {
  study: { icon: "📚", name: "Daily study", info: "Only if today's goal for that course is still open." },
  streak: { icon: "🔥", name: "Streak at risk", info: "Only if a streak ends tonight because nothing is done yet today." },
  review: { icon: "🔁", name: "Reviews due", info: "Only if cards are due for review." },
  custom: { icon: "✏️", name: "Own reminder", info: "Always, with your own text." },
  gate: { icon: "⚔️", name: "Gate", info: "Only if that gate isn't done today." },
};
export const STYLES = {
  exact: { icon: "🔔", name: "Notification, exact time", info: "Shows at the exact minute." },
  soft: { icon: "🕑", name: "Notification, about on time", info: "Shows within about 10 minutes. Uses less battery." },
  alarm: { icon: "⏰", name: "Full alarm", info: "Rings and fills the screen, also on the lock screen, until you stop it." },
};
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];   // ISO day numbers 1..7

// the phone stores the list on its UI thread, a moment after setReminders: keep what we saved, so a read right after sees it
let saved = null;
export function getList() { if (saved) return JSON.parse(saved); try { return JSON.parse(N().getReminders() || "[]"); } catch { return []; } }
function saveList(list) { saved = JSON.stringify(list); N().setReminders(saved); }
function perms() { try { return JSON.parse(N().reminderPerms() || "{}"); } catch { return {}; } }

/** status of the open course for the phone (see remStatus in app.js) */
export function pushStatus(st) { try { const n = N(); if (n && n.setReminderStatus && st) n.setReminderStatus(JSON.stringify(st)); } catch { /* ignore */ } }

const daysText = d => !d || d.length === 7 || !d.length ? "Every day" : d.join() === "1,2,3,4,5" ? "Mon–Fri" : d.join() === "6,7" ? "Weekends" : d.map(k => DAYS[k - 1]).join(" ");
const courseOf = id => host.courses().find(c => c.id === id);
/** point saved reminders at a new course id (courses renamed 11-30) */
export function moveReminders(map) {
  if (!remindOn()) return;
  const list = getList(), old = list.filter(r => map[r.course]);
  old.forEach(r => { r.course = map[r.course]; const c = courseOf(r.course); if (c) r.title = c.title; });
  if (old.length) saveList(list);
}
function titleOf(r) {
  const c = courseOf(r.course);
  if (r.kind === "custom") return r.label || "Own reminder";
  if (r.kind === "gate") { const g = host.gates(); return `${r.gicon || "⚔️"} ${r.label || "Gate"}${g && !g.some(x => x.id === r.gate) ? " · gate ended" : ""}`; }
  if (r.kind === "study") return c ? `${c.icon} ${c.title}` : "Daily study";
  return `${KINDS[r.kind].name}${r.course && c ? ` · ${c.title}` : ""}`;
}

/** the reminders list (bottom sheet). With a gate {id, icon, title}: only that gate's reminders, and + Add makes one for it */
export function remindersSheet(gate = null) {
  if (gate && typeof gate !== "object") gate = null;   // called as a click handler
  if (!remindOn()) return host.toast("Reminders need the LevelUp Android app (newest version)");
  const all = getList(), p = perms(), list = all.map((r, i) => ({ ...r, _i: i })).filter(r => !gate || (r.kind === "gate" && r.gate === gate.id));
  const warn = [];
  if (list.some(r => r.on) && p.notify === false) warn.push(["notify", "Notifications are off for LevelUp, so no reminder can show.", "Turn on"]);
  if (list.some(r => r.on && r.style !== "soft") && p.exact === false) warn.push(["exact", "Exact times are off: reminders may come up to 10 minutes late.", "Allow"]);
  if (list.some(r => r.on && r.style === "alarm") && p.fullScreen === false) warn.push(["full", "Full-screen alarms are off: an alarm shows as a ringing notification only.", "Allow"]);
  host.sheet(`<h2 style="margin-top:0">⏰ ${gate ? `Reminders · ${esc(gate.icon)} ${esc(gate.title)}` : "Reminders"}</h2>
    <p class="muted small" style="margin:-4px 0 10px">${gate ? "They pop up on this phone at the times you set, unless you already did this gate today." : "They pop up on this phone, also when LevelUp is closed. A reminder that isn't needed (goal done, nothing due) stays quiet."}</p>
    ${warn.map(([k, t, b]) => `<div class="warnbox row" style="margin-bottom:8px"><span class="grow small">${t}</span><button class="btn ghost sm" data-perm="${k}" style="margin:0;width:auto">${b}</button></div>`).join("")}
    <div class="remlist">${list.length ? list.map(r => `<div class="remrow ${r.on ? "" : "off"}">
      <button class="grow remtap" data-i="${r._i}"><span class="remtime">${esc(r.time)}</span>
        <span class="remtxt"><b>${KINDS[r.kind] ? KINDS[r.kind].icon : "⏰"} ${esc(titleOf(r))}</b><span class="tiny muted">${daysText(r.days)} · ${STYLES[r.style] ? STYLES[r.style].icon + " " + STYLES[r.style].name : ""}</span></span></button>
      <input type="checkbox" class="remon" data-i="${r._i}" ${r.on ? "checked" : ""} aria-label="Reminder on"></div>`).join("")
      : `<p class="muted small" style="text-align:center;margin:14px 0">No reminders yet.</p>`}</div>
    <button class="btn" id="radd">+ Add a reminder</button>
    <button class="btn ghost" id="rok">Done</button>`, el => {
    el.querySelector("#radd").onclick = () => editSheet(null, gate);
    el.querySelector("#rok").onclick = host.closeSheet;
    el.querySelectorAll(".remtap").forEach(b => (b.onclick = () => editSheet(+b.dataset.i, gate)));
    el.querySelectorAll(".remon").forEach(b => (b.onchange = () => { const l = getList(); l[+b.dataset.i].on = b.checked; saveList(l); remindersSheet(gate); }));
    el.querySelectorAll("[data-perm]").forEach(b => (b.onclick = () => { try { N().openReminderSettings(b.dataset.perm); } catch { /* ignore */ } }));
  });
}

/** add (i = null) or change one reminder; gate = opened from that gate's page (a new one is for that gate) */
function editSheet(i, gate = null) {
  const list = getList(), cs = host.courses(), gs = host.gates() || [];   // the open course comes first (host order)
  const r = i == null ? { id: "r" + Date.now().toString(36), kind: "study", course: cs[0] ? cs[0].id : "", label: "", time: "19:00", days: [1, 2, 3, 4, 5, 6, 7], style: "exact", on: true }
    : { ...list[i] };
  const setGate = g => { r.kind = "gate"; r.course = "hunter"; r.gate = g ? g.id : ""; r.label = g ? g.title : ""; r.gicon = g ? g.icon : "⚔️"; };
  if (i == null && gate) setGate(gate);
  const back = () => remindersSheet(gate);
  const draw = () => host.sheet(`<h2 style="margin-top:0">${i == null ? "New reminder" : "Change reminder"}</h2>
    <label class="f" style="margin-top:0">What</label>
    <div class="choices remkinds">${Object.entries(KINDS).filter(([k]) => k !== "gate" || r.kind === "gate" || gs.length).map(([k, v]) => `<button class="chipx ${r.kind === k ? "on" : ""}" data-k="${k}">${v.icon} ${v.name}</button>`).join("")}</div>
    <p class="tiny muted" style="margin:4px 0 0">${KINDS[r.kind].info}</p>
    ${r.kind === "gate" ? `<label class="f">Gate</label>${gs.length ? `<select id="rgt">${gs.map(g => `<option value="${esc(g.id)}" ${r.gate === g.id ? "selected" : ""}>${esc(g.icon)} ${esc(g.title)}</option>`).join("")}</select>`
      : `<p style="margin:4px 0">${esc(r.gicon || "⚔️")} ${esc(r.label || "Gate")}</p>`}`
    : r.kind === "custom" ? `<label class="f">Text</label><input id="rlb" maxlength="60" placeholder="e.g. Practise speaking for 10 minutes" value="${esc(r.label)}">`
      : `<label class="f">Course</label><select id="rco">${r.kind !== "study" ? `<option value="">All my courses</option>` : ""}${cs
        .filter(c => r.kind !== "review" || c.review).map(c => `<option value="${c.id}" ${r.course === c.id ? "selected" : ""}>${c.icon} ${esc(c.title)}</option>`).join("")}</select>`}
    <label class="f">Time</label><input type="time" id="rtm" value="${esc(r.time)}" required>
    <label class="f">Days</label>
    <div class="remdays">${DAYS.map((d, k) => `<button class="chipx ${r.days.includes(k + 1) ? "on" : ""}" data-d="${k + 1}" aria-pressed="${r.days.includes(k + 1)}">${d}</button>`).join("")}</div>
    <label class="f">How it shows</label>
    <div class="remstyles">${Object.entries(STYLES).filter(([k]) => k !== "alarm" || N().updateChannel?.() !== "play").map(([k, v]) => `<label class="remstyle ${r.style === k ? "on" : ""}"><input type="radio" name="rst" value="${k}" ${r.style === k ? "checked" : ""}>
      <span><b>${v.icon} ${v.name}</b><span class="tiny muted">${v.info}</span></span></label>`).join("")}</div>
    <button class="btn" id="rsv">Save</button>
    <div class="row"><button class="btn ghost sm grow" id="rts">Try it now</button>${i != null ? `<button class="btn ghost sm grow" id="rdl" style="color:var(--red)">Delete</button>` : ""}</div>
    <button class="link" id="rbk" style="display:block;margin:8px auto 0">‹ Back</button>`, el => {
    const read = () => {
      const lb = el.querySelector("#rlb"), co = el.querySelector("#rco"), gt = el.querySelector("#rgt");
      if (gt) setGate(gs.find(g => g.id === gt.value));
      if (lb) r.label = lb.value.trim();
      if (co) r.course = co.value;
      r.time = el.querySelector("#rtm").value || r.time;
      r.style = (el.querySelector("input[name=rst]:checked") || {}).value || r.style;
    };
    el.querySelectorAll("[data-k]").forEach(b => (b.onclick = () => {
      read(); const was = r.kind; r.kind = b.dataset.k;
      if (r.kind === "gate") { if (was !== "gate") setGate(gs[0]); return draw(); }
      if (was === "gate") { delete r.gate; delete r.gicon; r.label = ""; r.course = ""; }
      if (r.kind === "study" && !courseOf(r.course)) r.course = cs[0] ? cs[0].id : "";
      if (was === "study" && r.kind !== "study") r.course = "";          // streak and review start with "All my courses"
      if (r.kind === "review" && r.course && !(courseOf(r.course) || {}).review) r.course = "";
      if (r.kind === "custom") r.course = "";
      draw();
    }));
    el.querySelectorAll("[data-d]").forEach(b => (b.onclick = () => {
      const d = +b.dataset.d; r.days = r.days.includes(d) ? r.days.filter(x => x !== d) : [...r.days, d].sort();
      b.classList.toggle("on", r.days.includes(d)); b.setAttribute("aria-pressed", r.days.includes(d));
    }));
    el.querySelectorAll("input[name=rst]").forEach(b => (b.onchange = () => el.querySelectorAll(".remstyle").forEach(l => l.classList.toggle("on", l.contains(el.querySelector("input[name=rst]:checked"))))));
    el.querySelector("#rsv").onclick = () => {
      read();
      if (!/^\d\d:\d\d$/.test(r.time)) return host.toast("Pick a time");
      if (!r.days.length) return host.toast("Pick at least one day");
      if (r.kind === "custom" && !r.label) return host.toast("Write the reminder text");
      if (r.kind === "gate" && !r.gate) return host.toast("Pick a gate");
      const c = courseOf(r.course); r.title = c ? c.title : ""; r.icon = c ? c.icon : "";
      const l = getList(); if (i == null) l.push(r); else l[i] = r;
      saveList(l); host.toast(`Reminder set for ${r.time}`); back();
    };
    el.querySelector("#rts").onclick = () => {
      read(); const c = courseOf(r.course); r.title = c ? c.title : ""; r.icon = c ? c.icon : "";
      try { N().testReminder(JSON.stringify(r)); } catch { /* ignore */ }
      host.toast(r.style === "alarm" ? "Test alarm: it rings in a moment" : "Test notification sent");
    };
    const dl = el.querySelector("#rdl");
    if (dl) dl.onclick = () => { const l = getList(); l.splice(i, 1); saveList(l); host.toast("Reminder deleted"); back(); };
    el.querySelector("#rbk").onclick = back;
  });
  draw();
}
