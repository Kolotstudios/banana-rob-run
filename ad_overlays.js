// Text overlays for the ad (transparent 1080x1920 PNGs), drawn on a 2D canvas so Hebrew is shaped right.
// Everything stays inside the Reels/TikTok/Shorts safe area: x 100..980, y 260..1480
// (the apps cover the top bar, the right-side buttons and the bottom caption area).
// Stricter still: everything also survives a centred 1:1 / 4:5 crop (feed previews, chat players): y 480..1440.
const SAFE_W = 740, TOP = 540, BOTTOM = 1400;

function fit(g, s, size, weight, maxW) {
  let sz = size;
  for (;;) { g.font = `${weight} ${sz}px Rubik`; if (g.measureText(s).width <= maxW || sz < 20) return sz; sz -= 2; }
}
function txt(g, s, x, y, size, { fill = '#FFD21F', stroke = '#6b3300', shadow = '#8a4300', weight = 900, maxW = SAFE_W } = {}) {
  g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const sz = fit(g, s, size, weight, maxW);
  g.lineWidth = sz * 0.16; g.strokeStyle = stroke;
  g.fillStyle = shadow; g.strokeText(s, x, y + sz * 0.09); g.fillText(s, x, y + sz * 0.09);
  g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y);
}
function pill(g, s, x, y, size, bg = 'rgba(40,20,0,.62)', maxW = SAFE_W) {
  g.direction = 'rtl';
  const sz = fit(g, s, size, 900, maxW - size * 1.4);
  const w = g.measureText(s).width + sz * 1.4, h = sz * 1.6;
  g.fillStyle = bg; g.strokeStyle = '#FFD21F'; g.lineWidth = 8;
  g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, h / 2); g.fill(); g.stroke();
  txt(g, s, x, y + 2, sz, { fill: '#fff', shadow: 'rgba(0,0,0,0)', maxW: 9999 });
}

export async function makeOverlays(savePng, url) {
  await document.fonts.load('900 80px Rubik'); await document.fonts.load('800 40px Rubik');
  const O = 'overlays/';
  await savePng(O + 'hook.png', (g, W) => { txt(g, '🚨 השוטרים רודפים!', W / 2, TOP, 100); txt(g, 'בננה רוב בורח…', W / 2, TOP + 130, 80, { fill: '#fff' }); });
  for (const [k, s] of [['city', 'עיר הבננות 🏙️'], ['uw', 'מתחת למים 🐠'], ['lp', 'לונה פארק 🎡'], ['bc', 'חוף הים 🏖️']])
    await savePng(O + `label_${k}.png`, (g, W) => pill(g, s, W / 2, BOTTOM - 40, 74));
  await savePng(O + 'worlds4.png', (g, W) => txt(g, '4 עולמות!', W / 2, TOP + 20, 140));
  await savePng(O + 'bridge.png', (g, W) => { txt(g, 'הפסקת ריקוד על הגשר 🕺', W / 2, TOP, 84); txt(g, 'והשוטרים מסביב…', W / 2, TOP + 120, 70, { fill: '#fff' }); });
  for (const s of ['3', '2', '1']) await savePng(O + `count_${s}.png`, (g, W, H) => txt(g, s, W / 2, H * 0.4, 400, { fill: '#fff', stroke: '#c0392b', shadow: '#7a1a10' }));
  await savePng(O + 'count_go.png', (g, W, H) => txt(g, 'קפוץ!', W / 2, H * 0.4, 230));
  await savePng(O + 'split.png', (g, W, H) => {
    g.font = '900 84px Rubik'; const s = '4 עולמות. משחק אחד.'; const sz = fit(g, s, 84, 900, SAFE_W - 120);
    const w = g.measureText(s).width + 120;
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.roundRect(W / 2 - w / 2, H / 2 - 95, w, 190, 95); g.fill();
    txt(g, s, W / 2, H / 2, sz);
  });
  await savePng(O + 'grid.png', (g, W, H) => { g.fillStyle = '#FFD21F'; g.fillRect(W / 2 - 6, 0, 12, H); g.fillRect(0, H / 2 - 6, W, 12); });
  await savePng(O + 'end.png', (g, W, H) => {
    const gr = g.createLinearGradient(0, H * 0.3, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.4, 'rgba(30,12,0,.72)'); gr.addColorStop(1, 'rgba(30,12,0,.9)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.save(); g.translate(W / 2, 560); g.rotate(-0.05); g.direction = 'ltr';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.font = '900 118px Rubik'; g.lineWidth = 22;
    g.strokeStyle = '#a35200'; g.strokeText('BANANA', 0, 0); g.fillStyle = '#FFD21F'; g.fillText('BANANA', 0, 0);
    g.strokeStyle = '#1b6f7a'; g.strokeText('ROB RUN', 0, 122); g.fillStyle = '#fff'; g.fillText('ROB RUN', 0, 122); g.restore();
    txt(g, 'בננה רוב – משחק חדש!', W / 2, 960, 84);
    txt(g, 'ותיזהרו לא להחליק', W / 2, 1090, 68, { fill: '#fff' });
    txt(g, 'מקליפת בננה 🍌', W / 2, 1180, 68, { fill: '#fff' });
    pill(g, 'משחקים בחינם בטלפון ובמחשב', W / 2, 1300, 42, 'rgba(255,170,0,.85)');
    g.direction = 'ltr'; g.textAlign = 'center'; g.fillStyle = '#fff';
    const sz = fit(g, url, 36, 800, SAFE_W); g.font = `800 ${sz}px Rubik`; g.fillText(url, W / 2, 1395);
  });
  // QC only: safe-area guide
  await savePng(O + '_safe_guide.png', (g, W, H) => { g.strokeStyle = 'rgba(255,0,0,.9)'; g.lineWidth = 6; g.strokeRect(160, 480, 760, 960); });
}
