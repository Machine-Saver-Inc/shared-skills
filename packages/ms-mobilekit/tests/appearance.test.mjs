// Appearance (System / Light / Dark) lives on More and the header keeps one optional slot
// (shared-skills#66). A small stand-in for the page: enough DOM for the shell to run under Node.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
function el(tag) {
  const attrs = new Map(); const listeners = {};
  return { tag, className: '', dataset: {}, children: [], textContent: '', type: '',
    setAttribute: (k, v) => attrs.set(k, String(v)), getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null), removeAttribute: (k) => attrs.delete(k), hasAttribute: (k) => attrs.has(k),
    addEventListener(ev, fn) { (listeners[ev] ||= []).push(fn); }, click() { for (const fn of listeners.click || []) fn({}); },
    appendChild(c) { this.children.push(c); return c; }, append(...cs) { this.children.push(...cs); }, replaceChildren(...cs) { this.children = cs; },
    classList: { add() {}, toggle() {} }, insertAdjacentHTML() {} };
}
const html = el('html'); const slot = el('div'); const mount = el('div'); const page = { slot, mounts: [mount] };
globalThis.window = { scrollTo() {} };
globalThis.history = { replaceState() {}, pushState() {} };
globalThis.CustomEvent = class { constructor(type, init) { this.type = type; Object.assign(this, init); } };
globalThis.document = { documentElement: html, title: '', createElement: el, dispatchEvent() {},
  querySelector: (q) => (q === '.ms-top .ms-header-action' ? page.slot : q.startsWith('.ms-screen') ? el('section') : null),
  querySelectorAll: (q) => (q === '[data-ms-appearance]' ? page.mounts : []) };

const { shell, appearance, applyTheme, storedTheme, headerAction, theme, trail, APPEARANCES } = await import('../src/kit.js');
const pressed = (node) => node.children[1].children.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.textContent);

test('the three choices are System, Light and Dark, and System is stored as auto', () => {
  assert.deepEqual(APPEARANCES, [['auto', 'System'], ['light', 'Light'], ['dark', 'Dark']]);
});

test('with nothing stored the page follows the phone, and System is the pressed choice', () => {
  store.clear(); html.removeAttribute('data-theme');
  assert.equal(storedTheme(), 'auto');
  applyTheme();
  assert.equal(html.hasAttribute('data-theme'), false);
  assert.deepEqual(pressed(appearance()), ['System']);
});

test('a choice is applied at once, stored, shown as pressed and written to the trail', () => {
  store.clear(); trail.clear();
  const node = appearance(); const [system, light, dark] = node.children[1].children;
  dark.click();
  assert.equal(html.getAttribute('data-theme'), 'dark'); assert.equal(store.get('ms-theme'), 'dark'); assert.deepEqual(pressed(node), ['Dark']);
  light.click();
  assert.equal(html.getAttribute('data-theme'), 'light'); assert.deepEqual(pressed(node), ['Light']);
  system.click();
  assert.equal(html.hasAttribute('data-theme'), false); assert.equal(store.get('ms-theme'), 'auto'); assert.deepEqual(pressed(node), ['System']);
  assert.match(trail.lines().join('\n'), /pressed Appearance: Dark/);
});

test('after a restart the shell applies the stored choice with no control in the header, and fills More', () => {
  store.clear(); store.set('ms-theme', 'dark'); html.removeAttribute('data-theme'); mount.children = [];
  shell({ app: 'Example Tool', version: '0.1.0', home: 'home', slug: 'example-tool', visibility: 'public' });
  assert.equal(html.getAttribute('data-theme'), 'dark');
  assert.equal(mount.children.length, 1);
  assert.deepEqual(pressed(mount.children[0]), ['Dark']);
});

test('a stored value the kit does not know is treated as System', () => {
  store.clear(); store.set('ms-theme', 'sepia');
  assert.equal(storedTheme(), 'auto'); applyTheme(); assert.equal(html.hasAttribute('data-theme'), false);
});

test('a choice made with the old header button is kept', () => {
  store.clear(); const btn = el('button'); theme(btn); btn.click();
  assert.equal(store.get('ms-theme'), 'light'); assert.deepEqual(pressed(appearance()), ['Light']);
});

test('the header slot takes one control, is emptied with no argument, and a page without it is an error', () => {
  const pill = el('button');
  assert.equal(headerAction(pill), slot); assert.deepEqual(slot.children, [pill]);
  headerAction(el('button')); assert.equal(slot.children.length, 1);
  headerAction(); assert.deepEqual(slot.children, []);
  page.slot = null; assert.throws(() => headerAction(pill), /no \.ms-header-action slot/); page.slot = slot;
});

test('the slot and what is in it are at least the 44 px tap size, an empty slot takes no room, and the gate measures it', () => {
  const css = readFileSync(new URL('../src/kit.css', import.meta.url), 'utf8');
  assert.match(css, /--ms-tap: 44px/);
  assert.match(css, /\.ms-header-action \{[^}]*min-width: var\(--ms-tap\); min-height: var\(--ms-tap\)/);
  assert.match(css, /\.ms-header-action > \* \{ min-width: var\(--ms-tap\); min-height: var\(--ms-tap\); \}/);
  assert.match(css, /\.ms-header-action:empty \{ display: none; \}/);
  assert.match(readFileSync(new URL('../tools/ui_gate.cjs', import.meta.url), 'utf8'), /\.ms-header-action > \*/);
});

test('the template has no theme button in the header: an empty slot there, Appearance on More', () => {
  const page = readFileSync(new URL('../template/www/index.html', import.meta.url), 'utf8');
  const header = /<header class="ms-top">([\s\S]*?)<\/header>/.exec(page)[1];
  assert.doesNotMatch(page, /data-ms-theme/);
  assert.match(header, /<div class="ms-header-action"><\/div>/);
  assert.doesNotMatch(header, /<button/);
  assert.match(/data-screen="more"[\s\S]*?<\/section>/.exec(page)[0], /data-ms-appearance/);
});
