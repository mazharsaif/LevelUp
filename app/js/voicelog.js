// "Hear your progress": the recordings of the daily question stay on this phone (IndexedDB). Nothing is sent to the server.
// The first recording stays for ever, with the five newest.
import { USER, COURSE, today } from "./store.js";

const KEEP = 5;
const open = () => new Promise((ok, no) => { const r = indexedDB.open("lu-voice", 1); r.onupgradeneeded = () => r.result.createObjectStore("rec", { keyPath: "id" }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const run = async (mode, f) => { const db = await open(); try { return await new Promise((ok, no) => { const t = db.transaction("rec", mode), q = f(t.objectStore("rec")); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); }); } finally { db.close(); } };
const mine = () => `${USER}|${COURSE}|`;
export async function voices() {
  try { return (await run("readonly", s => s.getAll())).filter(r => r.id.startsWith(mine())).sort((a, b) => a.day.localeCompare(b.day)); } catch { return []; }
}
export async function keepVoice(blob, text) {
  try {
    await run("readwrite", s => s.put({ id: mine() + today(), day: today(), text, blob }));
    const all = await voices();
    for (const r of all.slice(1, -KEEP)) await run("readwrite", s => s.delete(r.id));
  } catch { /* private mode or no space: the recorder still works */ }
}
export async function dropVoices() { for (const r of await voices()) await run("readwrite", s => s.delete(r.id)); }
