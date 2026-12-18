// "Fill the sheet": a practice page of German A1 starts with a question, and each right answer fills a row of its tables.
// The questions come from tools/build_los_sheet.py (g.sheet); the page text and the tables are the normal chapter text.
import { play, blip } from "./audio.js";
import { USER, COURSE } from "./store.js";

const GAP = "___";
// chapter id -> { i, miss, full }: where the learner is. Kept on this phone, so a closed app does not empty the sheet (review 12-18).
const RUN_KEY = "a1.sheetRun";
const run = (() => { try { const r = JSON.parse(localStorage.getItem(RUN_KEY) || "{}"); return r && typeof r === "object" ? r : {}; } catch { return {}; } })();
const rk = g => `${USER}|${COURSE}|${g.id}`;   // one learner's sheet is not another's on the same phone
const keep = () => { try { localStorage.setItem(RUN_KEY, JSON.stringify(run)); } catch { /* storage blocked */ } };
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const ICON = {
  rise: "M3 18h18M6 18a6 6 0 0 1 12 0M12 5v3M4.5 9.5l2 2M19.5 9.5l-2 2",
  sun: "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2",
  set: "M3 18h18M6 18a6 6 0 0 1 12 0M12 3v6M9 6l3 3 3-3",
  moon: "M20 14a8 8 0 1 1-10-10a6.5 6.5 0 0 0 10 10z",
  phone: "M6 3h4l2 5-2.5 1.5a11 11 0 0 0 5 5L16 12l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z",
  leave: "M6 21V3h10v18M3 21h18M13 12h.01",
  meet: "M9 11a3 3 0 1 0 0-6a3 3 0 1 0 0 6M3 20a6 6 0 0 1 12 0M17 11a2.5 2.5 0 1 0 0-5M17 14a5 5 0 0 1 4 6",
  south: "M2 20l7-12 4 7 3-4 6 9z",
};

/** the question with the answer in its gaps ("stehe … auf" has one part for each gap) */
function filled(q, ok) {
  const n = q.split(GAP).length - 1, parts = n > 1 && ok.includes(" … ") ? ok.split(" … ") : Array(n).fill(ok);
  return esc(q).split(GAP).map((t, i) => (i ? `<b class="fs-in">${esc(parts[i - 1] ?? "")}</b>` : "") + t).join("");
}
const gaps = q => esc(q).split(GAP).join(`<span class="fs-gap" role="img" aria-label="gap"></span>`);

/** turn the tables into sheets: short tables with two columns become tiles. Returns rows[table][row] = { show(open, pop) } */
function buildRows(root, sheet, clipOf) {
  return [...root.querySelectorAll("table")].map((tbl, t) => {
    const asked = new Map(sheet.filter(x => x.t === t).map(x => [x.r, x]));
    const trs = [...tbl.querySelectorAll("tbody tr")], two = trs.length > 0 && trs.every(tr => tr.cells.length === 2);
    const clue = asked.size ? [...asked.values()][0].c : 0;
    const speak = (el, text, x) => {
      const t2 = text.split(/\s+\/\s+/)[0].replace(/^.*→\s*/, "").trim();
      el.addEventListener("click", () => { const own = x && (text.includes(x.ok) || x.say.includes(text)); play(own ? x.a : clipOf(t2), own ? x.say : t2); });
    };
    if (two) {
      const at = clue === 1 ? 1 : 0, long = trs.some(tr => tr.cells[1 - at].textContent.length > 24 || tr.cells[at].textContent.length > 40);
      const box = document.createElement("div"); box.className = "fs-tiles" + (long ? " long" : "");
      const out = trs.map((tr, r) => {
        const x = asked.get(r), tile = document.createElement("button"); tile.type = "button"; tile.className = "fs-tile";
        const label = tr.cells[at].innerHTML, de = tr.cells[1 - at].innerHTML, text = (tr.cells[1 - at].querySelector("b") ? tr.cells[1 - at] : tr.cells[at]).textContent.trim();
        speak(tile, text, x); box.append(tile);
        return { show(open, pop) {
          tile.disabled = !open; tile.classList.toggle("open", open); tile.classList.toggle("pop", !!pop);
          tile.innerHTML = `<span class="k">${open || !x || x.c >= 0 ? label : esc(x.q).split(GAP).join("…")}</span><span class="v">${open ? de : `<span class="fs-no" role="img" aria-label="not filled yet"></span>`}</span>`;
        }, el: tile };
      });
      tbl.replaceWith(box);
      return out;
    }
    const wrap = document.createElement("div"); wrap.className = "fs-scroll"; tbl.before(wrap); wrap.append(tbl); tbl.classList.add("fs-table");
    return trs.map((tr, r) => {
      const x = asked.get(r), cells = [...tr.cells].map(td => ({ td, html: td.innerHTML, text: td.textContent.trim(), de: !!td.querySelector("b") }));
      return { show(open, pop) {
        tr.classList.toggle("open", open); tr.classList.toggle("pop", !!pop);
        cells.forEach((c, i) => {
          if (!open && x && i !== x.c && c.text) { c.td.innerHTML = `<span class="fs-no" role="img" aria-label="not filled yet"></span>`; return; }
          c.td.innerHTML = c.de ? `<button type="button" class="fs-say">${c.html}</button>` : c.html;
          const b = c.de && c.td.querySelector(".fs-say"); if (b) speak(b, c.text, x);
        });
      }, el: tr };
    });
  });
}

/** group the chapter text: one section for each "###" heading. Text without questions shows below the next section that has some. */
function sections(root, sheet) {
  const tables = [...root.querySelectorAll("table")], parts = [];
  let cur = null;
  [...root.childNodes].forEach(n => {
    if (!cur || n.nodeName === "H3") { cur = document.createElement("section"); parts.push(cur); }
    cur.append(n);
  });
  root.replaceChildren(...parts);
  const has = parts.map(p => tables.map((t, i) => (p.contains(t) ? i : -1)).filter(i => sheet.some(x => x.t === i)));
  return { parts, visible: t => { // the sections to show while table t is asked
    const at = has.findIndex(h => h.includes(t)); let from = at;
    while (from > 0 && !has[from - 1].length) from--;
    parts.forEach((p, i) => (p.style.order = i === at ? 0 : 1)); // the asked table comes first, so that the learner sees it fill
    return parts.map((_, i) => i >= from && i <= at);
  } };
}

/** @param {{root: HTMLElement, host: HTMLElement, g: object, done: boolean, clipOf: (t: string) => string, practise: () => void, label: string, onState: (full: boolean) => void}} o */
export function mountSheet(o) {
  const { root, host, g } = o, Q = g.sheet, sec = sections(root, Q), rows = buildRows(root, Q, o.clipOf);
  root.classList.add("fs-body");
  const st = run[rk(g)] = run[rk(g)] || { i: 0, miss: 0, full: o.done };
  rows.forEach((rs, t) => rs.forEach((r, i) => { const k = Q.findIndex(x => x.t === t && x.r === i); r.show(st.full || k < 0 || k < st.i); }));
  const restart = () => { run[rk(g)] = { i: 0, miss: 0, full: false }; Object.assign(st, run[rk(g)]); run[rk(g)] = st; keep();
    rows.forEach((rs, t) => rs.forEach((r, i) => r.show(!Q.some(x => x.t === t && x.r === i)))); draw(); host.scrollIntoView({ block: "start" }); };
  const fullCard = () => {
    sec.parts.forEach(p => { p.hidden = false; p.style.order = 0; }); o.onState(true);
    const right = Q.length - st.miss;
    host.innerHTML = `<div class="card fs-card"><h2 class="fs-full">Your sheet is full</h2>
      <p class="small muted">${st.i ? `${right} of ${Q.length} right the first time. ` : ""}Tap the German to hear it.${o.done ? "" : " Next, answer the practice questions. They finish this part."}</p>
      <button type="button" class="btn" data-go>${esc(o.label)}</button>
      <button type="button" class="btn ghost" data-again>Fill it again</button></div>`;
    host.querySelector("[data-go]").onclick = o.practise;
    host.querySelector("[data-again]").onclick = restart;
  };
  const draw = () => {
    if (st.full) return fullCard();
    o.onState(false);
    const x = Q[st.i], vis = sec.visible(x.t); sec.parts.forEach((p, i) => (p.hidden = !vis[i]));
    const row = rows[x.t][x.r]; rows.flat().forEach(r => r.el.classList.toggle("now", r === row));
    const opts = shuffle([x.ok, ...x.o.map(w => w[0])]);
    let missed = false, over = false;
    host.innerHTML = `<div class="card fs-card">
      ${x.scene ? `<div class="fs-scene ${x.scene}"><p class="fs-q">${esc(x.q)}</p><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${ICON[x.scene] || ""}"/></svg></div>` : `
      ${x.k ? `<div class="fs-k">${esc(x.k)}</div>` : ""}<p class="fs-q">${gaps(x.q)}</p>`}
      <div class="fs-opts">${opts.map((t, i) => `<button type="button" class="fs-opt" data-i="${i}">${esc(t)}</button>`).join("")}</div>
      <p class="fs-msg small" aria-live="polite">${st.i ? "" : "Choose. The right answer goes into your sheet."}</p></div>
      <div class="fs-head"><h2>Your sheet</h2><span class="muted">${st.i} of ${Q.length}</span></div>`;
    const msg = host.querySelector(".fs-msg");
    host.querySelectorAll(".fs-opt").forEach(b => (b.onclick = () => {
      if (over) return;
      const t = opts[+b.dataset.i];
      if (t !== x.ok) {
        b.classList.add("bad"); b.disabled = true; blip(false);
        if (!missed) { missed = true; st.miss++; }
        msg.className = "fs-msg small bad"; msg.textContent = (x.o.find(w => w[0] === t) || [])[1] || "Not this one. Try again.";
        return;
      }
      over = true; b.classList.add("good"); play(x.a, x.say);
      if (x.q.includes(GAP)) host.querySelector(".fs-q").innerHTML = filled(x.q, x.ok);
      msg.className = "fs-msg small good"; msg.textContent = "Right. It is in your sheet.";
      row.show(true, true); row.el.classList.remove("now");
      st.i++; keep(); host.querySelector(".fs-head .muted").textContent = `${st.i} of ${Q.length}`;
      setTimeout(() => { // the next question comes by itself, also when the learner left this page
        if (st.i >= Q.length) { st.full = true; keep(); }
        if (host.isConnected) draw();
      }, missed ? 1900 : 1200);
    }));
  };
  draw();
}
