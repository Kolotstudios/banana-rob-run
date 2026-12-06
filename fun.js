// Kid fun layer: sticker album (saved on the device), confetti, Rob's little voice lines, jingles.
import { T, lang } from './lang.js';

const $ = (id) => document.getElementById(id);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

// ------------------------------------------------------------------ stickers
export const STICKERS = [
  ['first', '🏃'], ['b100', '🍌'], ['b1000', '🧺'], ['flip10', '🤸'],
  ['chase', '🚨'], ['bridge', '🕺'], ['lvl5', '⚡'], ['s5000', '⭐'],
  ['bike', '🏍️'], ['dancer', '🌺'], ['power3', '🎁'], ['worlds', '🌍'],
];
const got = new Set(load('brr_stickers', []));
const queue = [];
let popBusy = false;

export function unlock(id) {
  if (got.has(id) || !STICKERS.some((s) => s[0] === id)) return false;
  got.add(id); save('brr_stickers', [...got]);
  queue.push(id); if (!popBusy) nextPop();
  return true;
}
function nextPop() {
  const id = queue.shift(); if (!id) { popBusy = false; return; }
  popBusy = true;
  const el = $('stickerPop');
  el.querySelector('b').textContent = STICKERS.find((s) => s[0] === id)[1];
  el.querySelector('span').textContent = T('s_' + id);
  el.querySelector('em').textContent = T('stickerNew');
  el.className = ''; void el.offsetWidth; el.className = 'on';
  confetti(90); jingle([523, 659, 784, 1047], 0.09);
  setTimeout(() => { el.className = ''; setTimeout(nextPop, 250); }, 2300);
}

// persistent counters that some stickers need
export const stats = load('brr_stats', { bananas: 0, worlds: [], powers: [] });
export function addStat(kind, v) {
  if (kind === 'bananas') stats.bananas += v;
  else if (!stats[kind].includes(v)) stats[kind].push(v);
  save('brr_stats', stats);
  if (stats.bananas >= 1000) unlock('b1000');
  if (stats.worlds.length >= 4) unlock('worlds');
  if (stats.powers.length >= 3) unlock('power3');
}

export function buildAlbum() {
  const grid = $('albumGrid'); grid.innerHTML = '';
  for (const [id, emoji] of STICKERS) {
    const d = document.createElement('div');
    d.className = 'sticker' + (got.has(id) ? ' got' : '');
    d.innerHTML = `<b>${got.has(id) ? emoji : '❔'}</b><span>${T('s_' + id)}</span>`;
    grid.appendChild(d);
  }
  $('albumCount').textContent = T('albumCount', { n: got.size, m: STICKERS.length });
}
export const stickerCount = () => got.size;

// ------------------------------------------------------------------ confetti (2D overlay, runs only while pieces are alive)
const cv = $('confetti'), cx = cv.getContext('2d');
const bits = [];
const COLORS = ['#FFD21F', '#ff5ea8', '#38d7ff', '#7cff6b', '#ff8a1f', '#ffffff', '#b06bff'];
let running = false;
export function confetti(n = 120, ox = 0.5, oy = 0.35) {
  const W = innerWidth, H = innerHeight;
  cv.width = W * devicePixelRatio; cv.height = H * devicePixelRatio;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9;
    bits.push({ x: W * ox, y: H * oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: Math.random() * 6,
      vr: (Math.random() - 0.5) * 0.4, s: 6 + Math.random() * 8, c: COLORS[i % COLORS.length], banana: i % 9 === 0, life: 1 });
  }
  if (!running) { running = true; requestAnimationFrame(tick); }
}
function tick() {
  const dpr = devicePixelRatio;
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  for (let i = bits.length - 1; i >= 0; i--) {
    const b = bits[i];
    b.vy += 0.32; b.vx *= 0.985; b.vy *= 0.985; b.x += b.vx; b.y += b.vy; b.r += b.vr; b.life -= 0.006;
    if (b.y > innerHeight + 30 || b.life <= 0) { bits.splice(i, 1); continue; }
    cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.globalAlpha = Math.min(1, b.life * 2);
    if (b.banana) { cx.font = `${b.s * 2.4}px serif`; cx.fillText('🍌', -b.s, b.s); }
    else { cx.fillStyle = b.c; cx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); }
    cx.restore();
  }
  if (bits.length) requestAnimationFrame(tick); else { running = false; cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); }
}

// ------------------------------------------------------------------ sounds
let actx = null;
export function audio() { try { actx = actx || new AudioContext(); } catch (e) {} return actx; }
export function jingle(notes, step = 0.08, type = 'triangle', vol = 0.1) {
  const a = audio(); if (!a) return;
  const t0 = a.currentTime;
  notes.forEach((f, i) => {
    const o = a.createOscillator(), g = a.createGain(), t = t0 + i * step;
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + step * 2.2);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + step * 2.4);
  });
}
export function whoosh(up = true) {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.type = 'sawtooth'; o.frequency.setValueAtTime(up ? 200 : 900, t); o.frequency.exponentialRampToValueAtTime(up ? 1200 : 150, t + 0.35);
  g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.42);
}
// motorbike engine: a low buzzing pair of oscillators, pitch follows the speed
let eng = null;
export function engine(on, speed = 20) {
  const a = audio(); if (!a) return;
  if (on && !eng) {
    const o1 = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain();
    o1.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 700;
    g.gain.value = 0.0001; g.gain.setTargetAtTime(0.035, a.currentTime, 0.2);
    o1.connect(f); o2.connect(f); f.connect(g).connect(a.destination); o1.start(); o2.start();
    eng = { o1, o2, g };
  }
  if (!eng) return;
  if (on) { const hz = 45 + speed * 2.2; eng.o1.frequency.setTargetAtTime(hz, a.currentTime, 0.15); eng.o2.frequency.setTargetAtTime(hz * 1.51, a.currentTime, 0.15); }
  else { const e = eng; eng = null; e.g.gain.setTargetAtTime(0.0001, a.currentTime, 0.12); setTimeout(() => { try { e.o1.stop(); e.o2.stop(); } catch (x) {} }, 600); }
}

// Rob's voice: short cheerful lines via the device's speech voice in the chosen language (skipped when it has none)
const VOICE_LANG = { he: 'he', en: 'en', ar: 'ar', ru: 'ru', es: 'es', fr: 'fr' };
let lastSay = 0;
export function say(key, force = false) {
  const ss = window.speechSynthesis; if (!ss) return;
  const now = performance.now(); if (!force && now - lastSay < 2500) return;
  const want = VOICE_LANG[lang] || 'en';
  const v = ss.getVoices().find((x) => x.lang.toLowerCase().startsWith(want) || (want === 'he' && x.lang.toLowerCase().startsWith('iw')));
  if (!v) return;
  lastSay = now;
  const u = new SpeechSynthesisUtterance(T(key)); u.voice = v; u.lang = v.lang; u.pitch = 1.6; u.rate = 1.15; u.volume = 0.9;
  ss.cancel(); ss.speak(u);
}
if (window.speechSynthesis) speechSynthesis.getVoices();   // starts loading the voice list
