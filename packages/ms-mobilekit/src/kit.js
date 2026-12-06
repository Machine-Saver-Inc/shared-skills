// ms-mobilekit — the shell. An app imports this and never rebuilds any of it.
//
//   import { shell, button, actionBar, icon, trail, appearance, headerAction } from 'ms-mobilekit';
//
// No framework, no build step: ES modules served from www/. The kit is loaded
// into www/vendor/ms-mobilekit by `tools/vendor_kit.mjs` so the app ships
// self-contained (Capacitor copies www/ as-is).

import { marks } from './icons.js';

const BASE = new URL('.', import.meta.url);

// ---------- icons: the mark is the name an idea has, never the Lucide drawing ----------
const cache = new Map();
export async function icon(mark) {
  if (!marks.includes(mark)) throw new Error(`icon: "${mark}" is not in the kit (see icons/SOURCE.md)`);
  if (!cache.has(mark)) {
    cache.set(mark, fetch(new URL(`icons/${mark}.svg`, BASE)).then(r => r.text()).then(svg => svg.replace('<svg', '<svg class="ms-icon" aria-hidden="true" focusable="false"')));
  }
  return cache.get(mark);
}

// ---------- the action trail: screens opened and buttons pressed, labels only ----------
// Numbered and timed in a report, so a reader can follow the order (airvibe-cellular-mobile-app#69).
// A tab press followed at once by the screen it opens is one step, "opened X", not two.
const RING = 40;
const _trail = [];
let _dropped = 0;
const clock = (ms) => { try { return new Date(ms).toTimeString().slice(0, 8); } catch (e) { return ''; } };
// An app left open overnight keeps its trail. A step from an earlier day carries its date, or
// yesterday's 16:49 reads as if it came after today's 13:37 (AirVibe Cellular 0.7.7, 2026-12-01).
const day = (ms) => {
  try {
    const d = new Date(ms);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  } catch (e) { return ''; }
};
export const trail = {
  push(kind, label) {
    const last = _trail[_trail.length - 1];
    if (last && last.kind === kind && last.label === label) { last.count++; last.at = Date.now(); return; }
    if (last && kind === 'opened' && last.kind === 'pressed' && last.label === label && last.count === 1 && Date.now() - last.at < 2000) { last.kind = 'opened'; return; }
    _trail.push({ kind, label, count: 1, at: Date.now() });
    if (_trail.length > RING) { _trail.shift(); _dropped++; }
  },
  lines() {
    const today = day(Date.now());
    return _trail.map(e => `${day(e.at) === today ? '' : day(e.at) + ' '}${clock(e.at)} ${e.kind} ${e.label}${e.count > 1 ? ` ×${e.count}` : ''}`.trim());
  },
  get dropped() { return _dropped; },
  clear() { _trail.length = 0; _dropped = 0; },
};

// ---------- buttons: one helper, three roles; this is where a press is recorded ----------
const ROLES = new Set(['primary', 'secondary', 'danger']);
export function button({ label, mark, role = 'secondary', onClick, block = false, attrs = {} }) {
  if (!ROLES.has(role)) throw new Error(`button: role must be primary|secondary|danger, got ${role}`);
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `btn ${role === 'secondary' ? '' : role}${block ? ' block' : ''}`.trim();
  b.dataset.mark = mark; b.dataset.role = role;
  b.textContent = label;
  for (const [k, v] of Object.entries(attrs)) b.setAttribute(k, v);
  if (mark) icon(mark).then(svg => b.insertAdjacentHTML('afterbegin', svg));
  b.addEventListener('click', (e) => { trail.push('pressed', label); onClick && onClick(e); });
  return b;
}
export const primary = (o) => button({ ...o, role: 'primary' });
export const danger = (o) => button({ ...o, role: 'danger' });

// Enhance buttons written in HTML: <button class="btn" data-mark="back">Back</button>
export function enhance(root = document) {
  root.querySelectorAll('button.btn[data-mark], button.ms-tab[data-mark]').forEach(b => {
    if (b._ms) return; b._ms = 1;
    icon(b.dataset.mark).then(svg => b.insertAdjacentHTML('afterbegin', svg));
    b.addEventListener('click', () => trail.push('pressed', b.textContent.trim()));
  });
}

// ---------- action bar: Back is LEFT, the forward action is RIGHT. Decided here only. ----------
export function actionBar({ back, forward, extras = [] }) {
  const bar = document.createElement('div');
  bar.className = 'ms-actions';
  if (back) { back.classList.add('ms-actions-back'); bar.appendChild(back); }
  for (const x of extras) bar.appendChild(x);
  if (forward) { forward.classList.add('ms-actions-forward'); bar.appendChild(forward); }
  return bar;
}

// ---------- screens: a named stack; opening one writes the trail ----------
export const screens = {
  current: null,
  go(name) {
    const target = document.querySelector(`.ms-screen[data-screen="${name}"]`);
    if (!target) throw new Error(`screens.go: no screen named "${name}"`);
    document.querySelectorAll('.ms-screen').forEach(s => s.classList.toggle('on', s === target));
    document.querySelectorAll('.ms-tab').forEach(t => t.classList.toggle('on', t.dataset.go === name || t.dataset.also === name));
    const prev = this.current; this.current = name;
    trail.push('opened', target.dataset.title || name);
    window.scrollTo({ top: 0 });
    // The OS back gesture / Android back button must do what Back does: each screen is a history entry.
    if (!fromHistory && prev && prev !== name) { try { history.pushState({ ms: name }, ''); } catch (e) {} }
    document.dispatchEvent(new CustomEvent('ms:screen', { detail: { name } }));
  },
};
let fromHistory = false;
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') window.addEventListener('popstate', (e) => {
  const name = (e.state && e.state.ms) || screens.home || 'home';
  fromHistory = true; try { screens.go(name); } finally { fromHistory = false; }
});

// ---------- signature: the family's footer ----------
export function signature({ app, version, maker = 'Machine Saver Inc', onReport, onCheck, lastChecked }) {
  const el = document.createElement('div');
  el.className = 'ms-signature'; el.dataset.msSignature = '1';
  const row1 = document.createElement('div'); row1.className = 'ms-row';
  row1.appendChild(button({ label: 'Report a problem', mark: 'report', onClick: onReport }));
  if (onCheck) row1.appendChild(button({ label: 'Check for updates', mark: 'refresh', onClick: onCheck }));
  const maker_ = document.createElement('div'); maker_.className = 'ms-maker';
  maker_.innerHTML = `<img src="${new URL('ms-mark.svg', BASE)}" alt=""> <span>Created by ${maker}</span>`;
  const ver = document.createElement('div'); ver.className = 'ms-version';
  ver.textContent = `${app} ${version}` + (lastChecked ? ` · last checked ${lastChecked}` : '');
  el.append(row1, maker_, ver);
  return el;
}

// ---------- update banner: same wording everywhere ----------
export function banner({ version, onWhatsNew, onUpdate, onLater }) {
  const el = document.createElement('div');
  el.className = 'ms-banner on'; el.setAttribute('role', 'status');
  const text = document.createElement('span'); text.textContent = `Version ${version} is available.`;
  // One update at a time: a second press before the first onStatus arrived
  // started a second download whose clean-up deleted the first one's file.
  // Called synchronously, so the press still counts as a user gesture.
  let updating = null;
  const update = (e) => {
    if (updating || !onUpdate) return;
    updating = Promise.resolve(onUpdate(e, el)).catch(() => {}).finally(() => { updating = null; });
  };
  el.append(text,
    button({ label: "What's new", mark: 'notes', onClick: onWhatsNew }),
    primary({ label: 'Update now', mark: 'download', onClick: update }),
    button({ label: 'Later', mark: 'later', onClick: () => { el.remove(); onLater && onLater(); } }));
  // While an update downloads, the banner says where it is instead of offering the buttons again.
  el.say = (sentence) => { const t = document.createElement('span'); t.textContent = sentence; el.replaceChildren(t); };
  return el;
}

// ---------- appearance: System / Light / Dark, remembered per device ----------
// The choice lives on the More tab, not in the header (shared-skills#66): it held the most
// prominent corner of every screen for a setting people choose once. The shell applies the stored
// choice at start, so it holds after a restart whether or not the control is on screen.
// The stored word for System stays 'auto', so a choice made before 1.6.0 is kept.
const THEME_KEY = 'ms-theme';
export const APPEARANCES = [['auto', 'System'], ['light', 'Light'], ['dark', 'Dark']];
const known = (v) => APPEARANCES.some(a => a[0] === v);
export function storedTheme(key = THEME_KEY) {
  let v = null; try { v = localStorage.getItem(key); } catch (e) {}
  return known(v) ? v : 'auto';
}
export function applyTheme(value = storedTheme(), { key = THEME_KEY, save = false } = {}) {
  const cur = known(value) ? value : 'auto'; const html = document.documentElement;
  if (cur === 'auto') html.removeAttribute('data-theme'); else html.setAttribute('data-theme', cur);
  if (save) { try { localStorage.setItem(key, cur); } catch (e) {} }
  return cur;
}
// The control an app shows on More: one labelled row, three buttons, the chosen one pressed.
export function appearance({ key = THEME_KEY, label = 'Appearance' } = {}) {
  const el = document.createElement('div'); el.className = 'ms-appearance'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', label);
  const name = document.createElement('span'); name.className = 'ms-appearance-label'; name.textContent = label;
  const seg = document.createElement('div'); seg.className = 'ms-seg';
  const buttons = APPEARANCES.map(([value, text]) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.dataset.appearance = value; b.textContent = text;
    b.addEventListener('click', () => { applyTheme(value, { key, save: true }); show(); trail.push('pressed', `${label}: ${text}`); });
    seg.appendChild(b); return b;
  });
  const show = () => { const cur = storedTheme(key); for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.appearance === cur)); };
  show(); el.append(name, seg);
  return el;
}
// Before 1.6.0 the header carried one button that cycled Auto / Light / Dark. Kept so a page that
// still has it keeps working while it moves to appearance(); house rule 17 fails that page's build.
export function theme(btn, key = THEME_KEY) {
  const order = APPEARANCES.map(a => a[0]); let cur = storedTheme(key);
  const apply = () => { applyTheme(cur, { key }); btn.textContent = cur[0].toUpperCase() + cur.slice(1); btn.setAttribute('aria-label', 'Theme: ' + cur); };
  btn.addEventListener('click', () => { cur = order[(order.indexOf(cur) + 1) % 3]; applyTheme(cur, { key, save: true }); apply(); });
  apply();
}

// ---------- header action: the one optional control in the top-right corner ----------
// The page carries an empty <div class="ms-header-action"></div> in .ms-top. An app fills it with
// one control that belongs to what the person is doing (a count of records waiting, a torch), or
// leaves it empty; empty, it takes no room. Whatever goes in is at least 44 x 44 px (kit.css, and
// the UI gate measures it). It is not a toolbar: one control, replaced whole.
export function headerAction(node) {
  const slot = document.querySelector('.ms-top .ms-header-action');
  if (!slot) throw new Error('headerAction: the page has no .ms-header-action slot in .ms-top');
  if (node) slot.replaceChildren(node); else slot.replaceChildren();
  return slot;
}

// ---------- the app's identity, for the kit's own dialogs (the report needs the slug) ----------
export const appConfig = {};

// ---------- shell: wire the page ----------
export function shell({ app, version, home = 'home', slug, visibility }) {
  Object.assign(appConfig, { app, version, slug, visibility });
  document.querySelectorAll('.ms-tab[data-go]').forEach(t => t.addEventListener('click', () => screens.go(t.dataset.go)));
  document.querySelectorAll('[data-go]:not(.ms-tab)').forEach(el => el.addEventListener('click', () => screens.go(el.dataset.go)));
  enhance();
  applyTheme();                                   // the stored choice, with or without a control on screen
  document.querySelectorAll('[data-ms-appearance]').forEach(el => el.replaceChildren(appearance()));
  const t = document.querySelector('[data-ms-theme]'); if (t) theme(t);   // pre-1.6.0 pages only
  document.querySelectorAll('[data-ms-version]').forEach(el => el.textContent = version);
  document.title = `${app}`;
  screens.home = home;
  try { history.replaceState({ ms: home }, ''); } catch (e) {}
  // Long-press the title: "<App> X.Y.Z" — for the phone call that asks which version.
  const title = document.querySelector('.ms-top .ms-title');
  if (title) { let t; const show = () => { const n = document.createElement('div'); n.className = 'ms-note'; n.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9;font-family:var(--ms-mono)'; n.textContent = `${app} ${version}`; document.body.appendChild(n); setTimeout(() => n.remove(), 2500); };
    title.addEventListener('pointerdown', () => { t = setTimeout(show, 600); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => title.addEventListener(ev, () => clearTimeout(t))); }
  screens.go(home);
  return { app, version, slug, visibility, screens, trail };
}

export { marks };
