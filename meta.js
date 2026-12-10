// Progression + sharing layer: banana wallet, shop (canon accessories, trails, bike glow, boosts), daily mission +
// daily streak gift, world unlocks, "challenge a friend" share card + link, first-run tutorial, haptics,
// PWA install button, Rob's clips. Everything is stored on the device only (no accounts, no personal data).
import { T, lang, LANGS } from './lang.js';
import { confetti, jingle } from './fun.js';

const $ = (id) => document.getElementById(id);
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const QS = new URLSearchParams(location.search);
export const CAPTURE = QS.has('capture');
// portal builds (CrazyGames / Poki ...) set window.BRR_PORTAL = true: no external links, no install button
export const PORTAL = !!window.BRR_PORTAL;
const isRTL = () => (LANGS.find((l) => l[0] === lang) || [])[2] === 'rtl';
const fmt = (n) => Math.floor(n).toLocaleString('en-US');

// ------------------------------------------------------------------ wallet (bananas you can spend)
let coins = load('brr_wallet', 0);
export const wallet = {
  get n() { return coins; },
  add(n) { coins += Math.max(0, Math.floor(n)); save('brr_wallet', coins); drawWallet(); },
  spend(n) { if (coins < n) return false; coins -= n; save('brr_wallet', coins); drawWallet(); return true; },
};
export function drawWallet() { for (const id of ['walletN', 'shopWallet']) { const el = $(id); if (el) el.textContent = fmt(coins); } }

// ------------------------------------------------------------------ haptics (Android phones; iPhones ignore it)
let hapticsOn = load('brr_haptics', true);
const BUZZ = { tap: 12, pick: 25, power: [30, 40, 30], crash: [70, 50, 140], bike: [40, 30, 60], win: [30, 40, 30, 40, 80] };
export function buzz(kind) { if (!hapticsOn || CAPTURE || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return; try { navigator.vibrate && navigator.vibrate(BUZZ[kind] || 15); } catch (e) {} }

// ------------------------------------------------------------------ shop
// rob: canon accessories from the official character sheet (refs/rob_character_sheet.png) only
export const SHOP = [
  { id: 'glasses', cat: 'rob', icon: '😎', price: 400 },
  { id: 'tr_gold', cat: 'trail', icon: '✨', price: 150, color: '#ffd21f', shape: 'star' },
  { id: 'tr_bubbles', cat: 'trail', icon: '🫧', price: 200, color: '#8ff0ff', shape: 'ring' },
  { id: 'tr_hearts', cat: 'trail', icon: '💖', price: 250, color: '#ff5ea8', shape: 'heart' },
  { id: 'tr_fire', cat: 'trail', icon: '🔥', price: 350, color: '#ff7a1a', shape: 'dot' },
  { id: 'tr_rainbow', cat: 'trail', icon: '🌈', price: 500, color: 'rainbow', shape: 'star' },
  { id: 'gl_pink', cat: 'glow', icon: '💗', price: 250, color: '#ff4fb0' },
  { id: 'gl_blue', cat: 'glow', icon: '💙', price: 250, color: '#33c8ff' },
  { id: 'gl_green', cat: 'glow', icon: '💚', price: 250, color: '#5cff7a' },
  { id: 'gl_purple', cat: 'glow', icon: '💜', price: 250, color: '#a66bff' },
  { id: 'b_magnet', cat: 'boost', icon: '🧲', price: 120 },
  { id: 'b_turbo', cat: 'boost', icon: '🚀', price: 150 },
  { id: 'b_shield', cat: 'boost', icon: '🛡️', price: 200 },
];
const owned = new Set(load('brr_owned', []));
const equipped = load('brr_equip', { rob: null, trail: null, glow: null });
const boosts = load('brr_boosts', {});
export const item = (id) => SHOP.find((s) => s.id === id);
export const equip = () => ({ rob: equipped.rob, trail: item(equipped.trail) || null, glow: item(equipped.glow) || null });
let onEquip = () => {};
export function setOnEquip(f) { onEquip = f; }
// one of every boost you own is used at the start of the next run
export function takeBoosts() {
  const out = [];
  for (const k in boosts) if (boosts[k] > 0) { boosts[k]--; out.push(k); }
  save('brr_boosts', boosts);
  return out;
}
function buy(s) {
  if (s.cat !== 'boost' && owned.has(s.id)) return;
  if (!wallet.spend(s.price)) { shake($('walletPill')); buzz('tap'); return; }
  if (s.cat === 'boost') { boosts[s.id] = (boosts[s.id] || 0) + 1; save('brr_boosts', boosts); }
  else { owned.add(s.id); save('brr_owned', [...owned]); equipped[s.cat] = s.id; save('brr_equip', equipped); onEquip(); }
  jingle([523, 784, 1047], 0.07); confetti(50); buzz('pick');
  drawShop();
}
function toggle(s) {
  equipped[s.cat] = equipped[s.cat] === s.id ? null : s.id; save('brr_equip', equipped); onEquip(); buzz('tap'); drawShop();
}
function shake(el) { if (!el) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); }
function drawShop() {
  const g = $('shopGrid'); g.innerHTML = '';
  for (const cat of ['rob', 'trail', 'glow', 'boost']) {
    const h = document.createElement('h3'); h.textContent = T('shop_' + cat); g.appendChild(h);
    const row = document.createElement('div'); row.className = 'shopRow'; g.appendChild(row);
    for (const s of SHOP.filter((x) => x.cat === cat)) {
      const has = s.cat !== 'boost' && owned.has(s.id), on = equipped[s.cat] === s.id;
      const d = document.createElement('button');
      d.className = 'shopItem' + (has ? ' own' : '') + (on ? ' on' : '');
      const extra = s.cat === 'boost' && boosts[s.id] ? `<i>×${boosts[s.id]}</i>` : '';
      const label = has ? (on ? T('shop_on') : T('shop_use')) : `🍌 ${fmt(s.price)}`;
      d.innerHTML = `<b style="--c:${s.color && s.color !== 'rainbow' ? s.color : '#ffd21f'}">${s.icon}</b>${extra}<span>${T('it_' + s.id)}</span><em>${label}</em>`;
      d.onclick = () => (has ? toggle(s) : buy(s));
      row.appendChild(d);
    }
  }
  drawWallet();
}
export function openShop() { drawShop(); $('shop').classList.remove('hidden'); }

// ------------------------------------------------------------------ daily mission + streak gift
const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const MISSIONS = [
  { id: 'bananas', n: [80, 120, 160] }, { id: 'flips', n: [3, 5, 8] }, { id: 'level', n: [3, 4] },
  { id: 'bike', n: [1] }, { id: 'dancer', n: [1] }, { id: 'bridge', n: [1] },
  { id: 'score', n: [1500, 2500, 3500] }, { id: 'powers', n: [2, 3] },
];
export const MISSION_REWARD = 150;
function pickMission(day) {
  let h = 7; for (const c of day) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const m = MISSIONS[h % MISSIONS.length];
  return { day, id: m.id, n: m.n[(h >>> 8) % m.n.length], best: 0, done: false };
}
let mission = load('brr_mission', null);
if (!mission || mission.day !== dayKey()) { mission = pickMission(dayKey()); save('brr_mission', mission); }
export const missionNow = () => mission;
// report a per-run value (best over the day's runs counts); returns true the moment it completes
export function missionReport(kind, value) {
  if (CAPTURE || mission.done || kind !== mission.id || value <= mission.best) return false;
  mission.best = Math.min(value, mission.n);
  if (mission.best >= mission.n) { mission.done = true; wallet.add(MISSION_REWARD); }
  save('brr_mission', mission); drawMission();
  return mission.done;
}
export function drawMission() {
  const el = $('mission'); if (!el) return;
  const pct = Math.round(100 * mission.best / mission.n);
  el.innerHTML = `<b>🎯</b><div><small>${T('m_title')}</small><span>${T('m_' + mission.id, { n: fmt(mission.n) })}</span>`
    + `<i><u style="width:${pct}%"></u></i></div>`
    + `<em>${mission.done ? '✅' : `${fmt(mission.best)}/${fmt(mission.n)}<br>+${MISSION_REWARD}🍌`}</em>`;
  el.classList.toggle('done', mission.done);
  const st = load('brr_streak', { last: '', n: 0 });
  $('streak').textContent = st.n > 1 ? T('streakN', { n: st.n }) : '';
}
// once per day: +20 bananas per day in a row (up to 7 days = 140)
export function dailyGift() {
  if (CAPTURE) return 0;
  const st = load('brr_streak', { last: '', n: 0 }), today = dayKey();
  if (st.last === today) return 0;
  const y = new Date(); y.setDate(y.getDate() - 1);
  st.n = st.last === dayKey(y) ? st.n + 1 : 1; st.last = today; save('brr_streak', st);
  const gift = Math.min(7, st.n) * 20;
  wallet.add(gift);
  const dots = Array.from({ length: 7 }, (_, i) => `<span class="${i < Math.min(7, st.n) ? 'on' : ''}">${i < Math.min(7, st.n) ? '🍌' : i + 1}</span>`).join('');
  $('giftBody').innerHTML = `<div class="giftBig">🎁 +${gift} 🍌</div><div>${T('giftDay', { n: st.n })}</div><div class="giftDots">${dots}</div><div class="giftHint">${T('giftHint')}</div>`;
  $('gift').classList.remove('hidden'); confetti(110); jingle([523, 659, 784, 1047, 1319], 0.08); buzz('win');
  drawMission();
  return gift;
}

// ------------------------------------------------------------------ worlds unlock
export const UNLOCK = { underwater: { from: 'city', score: 1500, price: 300 }, lunapark: { from: 'underwater', score: 2000, price: 400 }, beach: { from: 'lunapark', score: 2500, price: 500 } };
const opened = new Set(load('brr_worlds', ['city']));
const bestOf = (id) => { try { return +localStorage.getItem('brr_best_' + id) || 0; } catch (e) { return 0; } };
// players from before this update keep every world they already played
for (const w of load('brr_stats', { worlds: [] }).worlds || []) opened.add(w);
export function isOpen(id) { return CAPTURE || QS.has('all') || opened.has(id) || (challenge && challenge.world === id); }
export function openWorld(id) { if (opened.has(id)) return false; opened.add(id); save('brr_worlds', [...opened]); return true; }
// after a run: worlds whose score requirement is now met (returns the newly opened ones)
export function checkUnlocks() {
  const out = [];
  for (const [id, u] of Object.entries(UNLOCK)) if (!opened.has(id) && bestOf(u.from) >= u.score && openWorld(id)) out.push(id);
  return out;
}
export function buyWorld(id) { const u = UNLOCK[id]; if (!u || !wallet.spend(u.price)) return false; openWorld(id); jingle([392, 523, 659, 784, 1047], 0.08); confetti(120); buzz('win'); return true; }

// ------------------------------------------------------------------ challenge a friend
const cs = +QS.get('c'), cw = QS.get('w');
export const challenge = cs > 0 && cs < 1e7 && ['city', 'underwater', 'lunapark', 'beach'].includes(cw) ? { score: Math.floor(cs), world: cw, beaten: false } : null;
export function drawChallenge() {
  const el = $('challengeBanner'); if (!el) return;
  el.classList.toggle('hidden', !challenge || CAPTURE);
  if (challenge) el.innerHTML = `🏆 ${T('chIn', { score: fmt(challenge.score), track: T('t_' + challenge.world) })}`;
}
const gameURL = () => location.origin + location.pathname.replace(/index\.html$/, '');
const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// 1080x1350 card: the game-over frame + Rob + big score + "can you beat me?"
export async function makeCard(frame, score, world) {
  await document.fonts?.ready;
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  if (frame) {   // cover-fit the 3D frame
    const s = Math.max(W / frame.width, (H + 120) / frame.height), fw = frame.width * s, fh = frame.height * s;
    g.drawImage(frame, (W - fw) / 2, Math.min(0, (H - fh) / 2 - 60), fw, fh);
  } else { g.fillStyle = '#ffc21a'; g.fillRect(0, 0, W, H); }
  const sh = g.createLinearGradient(0, H * 0.35, 0, H); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(40,15,0,.75)');
  g.fillStyle = sh; g.fillRect(0, 0, W, H);
  const top = g.createLinearGradient(0, 0, 0, 260); top.addColorStop(0, 'rgba(0,0,0,.45)'); top.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = top; g.fillRect(0, 0, W, 260);
  // logo
  g.textAlign = 'center'; g.direction = 'ltr';
  g.font = '900 110px Rubik, system-ui, sans-serif'; g.lineJoin = 'round';
  const logo = (txt, x, col, shadow) => { g.fillStyle = shadow; g.fillText(txt, x, 158); g.fillStyle = col; g.fillText(txt, x, 150); };
  g.save(); g.translate(W / 2, 0); g.rotate(-0.04);
  const wB = g.measureText('BANANA ').width, wR = g.measureText('ROB ').width, wRun = g.measureText('RUN').width, x0 = -(wB + wR + wRun) / 2;
  g.textAlign = 'left'; logo('BANANA ', x0, '#FFD21F', '#a35200'); logo('ROB ', x0 + wB, '#fff', '#1b6f7a'); logo('RUN', x0 + wB + wR, '#FFD21F', '#a35200');
  g.restore();
  // Rob sticker (canon art)
  const rob = await loadImg('assets/rob_card.jpg');
  const rtl = isRTL(), sx = rtl ? W - 330 : 30;
  if (rob) {
    g.save(); g.translate(sx + 150, 860); g.rotate(rtl ? 0.06 : -0.06);
    g.fillStyle = '#fff'; roundRect(g, -150, -235, 300, 470, 34); g.fill();
    roundRect(g, -138, -223, 276, 446, 26); g.save(); g.clip(); g.drawImage(rob, -138, -223, 276, 276 * rob.height / rob.width); g.restore();
    g.restore();
  }
  // score panel
  const px = rtl ? 40 : 360, pw = W - 400;
  g.fillStyle = 'rgba(0,0,0,.25)'; roundRect(g, px + 6, 652, pw, 400, 44); g.fill();
  const pg = g.createLinearGradient(0, 640, 0, 1040); pg.addColorStop(0, '#fff6b8'); pg.addColorStop(1, '#ffc21a');
  g.fillStyle = pg; roundRect(g, px, 640, pw, 400, 44); g.fill();
  g.lineWidth = 8; g.strokeStyle = '#fff'; g.stroke();
  g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = 'center'; const cx = px + pw / 2;
  g.fillStyle = '#7a3e00'; g.font = '800 46px Rubik, system-ui, sans-serif'; g.fillText(T('cardScored', { track: T('t_' + world) }), cx, 715);
  g.direction = 'ltr'; g.font = '900 170px Rubik, system-ui, sans-serif'; g.fillStyle = '#a35200'; g.fillText(fmt(score), cx, 878); g.fillStyle = '#5a2a00'; g.fillText(fmt(score), cx, 870);
  g.direction = rtl ? 'rtl' : 'ltr'; g.font = '900 60px Rubik, system-ui, sans-serif'; g.fillStyle = '#c0392b'; g.fillText(T('cardBeat'), cx, 985);
  // footer
  g.fillStyle = '#FFD21F'; roundRect(g, 140, 1170, W - 280, 110, 55); g.fill();
  g.direction = rtl ? 'rtl' : 'ltr'; g.fillStyle = '#5a2a00'; g.font = '900 50px Rubik, system-ui, sans-serif'; g.fillText(T('cardPlay'), W / 2, 1243);
  return c;
}
export async function shareChallenge(frame, score, world) {
  const url = `${gameURL()}?c=${Math.floor(score)}&w=${world}`;
  const text = T('shareText', { score: fmt(score), track: T('t_' + world) });
  const card = await makeCard(frame, score, world);
  const blob = await new Promise((r) => card.toBlob(r, 'image/jpeg', 0.9));
  const file = new File([blob], 'banana-rob-run.jpg', { type: 'image/jpeg' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], text: `${text}\n${url}` });
      return 'shared';
    }
  } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
  // computer / older phones: open WhatsApp with the text + link, and save the picture
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'banana-rob-run.jpg'; a.click();
  open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, '_blank', 'noopener');
  return 'wa';
}

// ------------------------------------------------------------------ first-run tutorial
const TUT = ['lane', 'jump', 'slide'];
let tutI = -1, tutWait = 0;
export const tutorialActive = () => tutI >= 0;
export function tutStart() {
  if (CAPTURE || load('brr_tut', false)) return false;
  tutI = 0; tutWait = 1.6; return true;
}
function tutShow() {
  const el = $('tut'); const k = TUT[tutI];
  const touch = matchMedia('(pointer: coarse)').matches;
  el.className = 'on ' + k;
  el.innerHTML = `<div class="tutHand">${{ lane: '👆', jump: '👆', slide: '👇' }[k]}</div><div class="tutText">${T((touch ? 'tut_' : 'tutk_') + k)}</div>`;
}
export function tutTick(dt) {
  if (tutI < 0) return;
  if (tutWait > 0) { tutWait -= dt; if (tutWait <= 0) tutShow(); }
}
export function tutEvent(kind) {
  if (tutI < 0 || tutWait > 0 || TUT[tutI] !== kind) return;
  tutI++; buzz('tap'); jingle([784, 1047], 0.06);
  if (tutI >= TUT.length) {
    tutI = -1; save('brr_tut', true);
    const el = $('tut'); el.className = 'on done'; el.innerHTML = `<div class="tutText">${T('tut_done')}</div>`;
    setTimeout(() => { el.className = ''; }, 1800);
    return;
  }
  $('tut').className = ''; tutWait = 0.9;
}
export function tutStop() { tutI = -1; const el = $('tut'); if (el) el.className = ''; }

// ------------------------------------------------------------------ install as an app (PWA)
let deferred = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const iOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; drawInstall(); });
addEventListener('appinstalled', () => { deferred = null; drawInstall(); });
export function drawInstall() {
  const b = $('installBtn'); if (!b) return;
  b.classList.toggle('hidden', PORTAL || CAPTURE || standalone() || !(deferred || iOS));
}
export async function install() {
  if (deferred) { deferred.prompt(); try { await deferred.userChoice; } catch (e) {} deferred = null; drawInstall(); return; }
  $('iosBody').innerHTML = T('iosInstall'); $('ios').classList.remove('hidden');
}
if (!CAPTURE && !PORTAL && 'serviceWorker' in navigator && location.protocol === 'https:') {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

// ------------------------------------------------------------------ Rob's clips (one opens with each world)
export const CLIPS = [
  { id: 'YkeF39sgylk', world: 'city', t: 'clip_banana' },
  { id: 'bnFcQ484kXQ', world: 'underwater', t: 'clip_shark' },
  { id: 'ts2_RUrth88', world: 'lunapark', t: 'clip_parade' },
  { id: 'i55S75awzfs', world: 'beach', t: 'clip_dance', short: true },
];
export function openClips() {
  const g = $('clipsGrid'); g.innerHTML = '';
  for (const c of CLIPS) {
    const open = isOpen(c.world);
    const url = c.short ? `https://www.youtube.com/shorts/${c.id}` : `https://www.youtube.com/watch?v=${c.id}`;
    const d = document.createElement(open ? 'a' : 'div');
    d.className = 'clip' + (open ? '' : ' locked');
    if (open) { d.href = url; d.target = '_blank'; d.rel = 'noopener'; }
    d.innerHTML = `<div class="thumb" style="background-image:url(assets/thumb_${c.world}.jpg)">${open ? '<b>▶</b>' : '<b>🔒</b>'}</div>`
      + `<span>${T(c.t)}</span><small>${open ? T('clipWatch') : T('clipLocked', { track: T('t_' + c.world) })}</small>`;
    g.appendChild(d);
  }
  $('clips').classList.remove('hidden');
}

// ------------------------------------------------------------------ modals: close buttons, keep touches inside
export function initMeta() {
  for (const id of ['shop', 'gift', 'clips', 'ios', 'lockBox']) {
    const m = $(id); if (!m) continue;
    m.addEventListener('click', (e) => { if (e.target === m) m.classList.add('hidden'); });
    m.querySelectorAll('.close').forEach((b) => { b.onclick = () => m.classList.add('hidden'); });
    for (const ev of ['touchstart', 'touchend', 'keydown']) m.addEventListener(ev, (e) => e.stopPropagation());
  }
  $('hapticBtn').onclick = () => { hapticsOn = !hapticsOn; save('brr_haptics', hapticsOn); drawHaptic(); buzz('pick'); };
  drawHaptic(); drawWallet(); drawMission(); drawChallenge(); drawInstall();
  $('clipsBtn').classList.toggle('hidden', PORTAL);
  if (PORTAL) { $('shareBtn')?.classList.add('hidden'); $('challengeBanner')?.remove(); }   // portals: no outside links or invites
}
function drawHaptic() { const b = $('hapticBtn'); b.textContent = hapticsOn ? '📳' : '📴'; b.title = T('haptics'); b.classList.toggle('hidden', !('vibrate' in navigator)); }
export const anyModalOpen = () => ['shop', 'gift', 'clips', 'ios', 'lockBox', 'album'].some((id) => $(id) && !$(id).classList.contains('hidden'));
