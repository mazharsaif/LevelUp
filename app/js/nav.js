// Back navigation for the language courses: no bottom bar, every page goes back to the page it came from (12-01).
let last = null;
const here = () => location.hash || "#/today";

/** called on every route: a new history entry remembers the page it was opened from */
export function markFrom() {
  const h = here();
  if (last != null && h !== last && !window.history.state) window.history.replaceState({ from: last }, "", h);
  last = h;
}

/** go to `to`. If we came from there, go back in history, so Android back doesn't walk through the same pages again */
export function goBack(to) {
  if (window.history.state && window.history.state.from === to) window.history.back();
  else location.replace(to);
}
