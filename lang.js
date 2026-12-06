// UI texts in every language. Add a language: copy the 'en' block, translate, add it to LANGS.
export const LANGS = [
  ['he', 'עברית', 'rtl'], ['en', 'English', 'ltr'], ['ar', 'العربية', 'rtl'],
  ['ru', 'Русский', 'ltr'], ['es', 'Español', 'ltr'], ['fr', 'Français', 'ltr'],
];

const S = {
  he: {
    loading: '🍌 טוען את עולם הבננות…', loadingTrack: '🍌 טוען עולם…', loadErr: 'שגיאה בטעינה: ',
    points: 'נקודות', pick: 'בחר עולם:', play: 'שחק!', again: 'עוד פעם!', menu: 'החלף עולם', music: 'מוזיקה',
    hint: '⬅️ ➡️ החלפת נתיב &nbsp;·&nbsp; ⬆️ / רווח קפיצה (פעמיים = סלטה!) &nbsp;·&nbsp; ⬇️ החלקה<br>בטלפון: החלקה עם האצבע',
    caught: 'נתפסת! 🚔', best: 'שיא {v}',
    stats: '🍌 {nb} בננות &nbsp;·&nbsp; {score} נקודות<br>שיא ב{track}: {best}',
    t_city: 'עיר הבננות', t_underwater: 'מתחת למים', t_lunapark: 'לונה פארק', t_beach: 'חוף הים',
    flip: 'סלטה! +50', faster: '⚡ מהר יותר!', copsComing: '🚨 השוטרים מתקרבים!', copsEscaped: 'ברחת מהשוטרים! +100',
    dance: '🕺 הפסקת ריקוד!', jumpNow: 'קפוץ!', bridgeEscaped: 'ברחת! +200',
  },
  en: {
    loading: '🍌 Loading Banana World…', loadingTrack: '🍌 Loading world…', loadErr: 'Loading error: ',
    points: 'points', pick: 'Choose a world:', play: 'Play!', again: 'Again!', menu: 'Change world', music: 'Music',
    hint: '⬅️ ➡️ change lane &nbsp;·&nbsp; ⬆️ / Space jump (twice = flip!) &nbsp;·&nbsp; ⬇️ slide<br>On a phone: swipe with your finger',
    caught: 'Caught! 🚔', best: 'Best {v}',
    stats: '🍌 {nb} bananas &nbsp;·&nbsp; {score} points<br>Best in {track}: {best}',
    t_city: 'Banana City', t_underwater: 'Underwater', t_lunapark: 'Luna Park', t_beach: 'Beach',
    flip: 'Flip! +50', faster: '⚡ Faster!', copsComing: '🚨 The cops are coming!', copsEscaped: 'You got away! +100',
    dance: '🕺 Dance break!', jumpNow: 'JUMP!', bridgeEscaped: 'Escaped! +200',
  },
  ar: {
    loading: '🍌 جارٍ تحميل عالم الموز…', loadingTrack: '🍌 جارٍ تحميل العالم…', loadErr: 'خطأ في التحميل: ',
    points: 'نقاط', pick: 'اختر عالمًا:', play: 'العب!', again: 'مرة أخرى!', menu: 'غيّر العالم', music: 'موسيقى',
    hint: '⬅️ ➡️ تغيير المسار &nbsp;·&nbsp; ⬆️ / المسافة قفزة (مرتين = شقلبة!) &nbsp;·&nbsp; ⬇️ انزلاق<br>على الهاتف: اسحب بإصبعك',
    caught: 'أمسكوك! 🚔', best: 'الأفضل {v}',
    stats: '🍌 {nb} موزة &nbsp;·&nbsp; {score} نقطة<br>الأفضل في {track}: {best}',
    t_city: 'مدينة الموز', t_underwater: 'تحت الماء', t_lunapark: 'مدينة الملاهي', t_beach: 'الشاطئ',
    flip: 'شقلبة! +50', faster: '⚡ أسرع!', copsComing: '🚨 الشرطة تقترب!', copsEscaped: 'هربت من الشرطة! +100',
    dance: '🕺 استراحة رقص!', jumpNow: 'اقفز!', bridgeEscaped: 'هربت! +200',
  },
  ru: {
    loading: '🍌 Загрузка банановой страны…', loadingTrack: '🍌 Загрузка мира…', loadErr: 'Ошибка загрузки: ',
    points: 'очки', pick: 'Выбери мир:', play: 'Играть!', again: 'Ещё раз!', menu: 'Сменить мир', music: 'Музыка',
    hint: '⬅️ ➡️ смена дорожки &nbsp;·&nbsp; ⬆️ / Пробел прыжок (дважды = сальто!) &nbsp;·&nbsp; ⬇️ подкат<br>На телефоне: проведи пальцем',
    caught: 'Пойман! 🚔', best: 'Рекорд {v}',
    stats: '🍌 {nb} бананов &nbsp;·&nbsp; {score} очков<br>Рекорд в мире «{track}»: {best}',
    t_city: 'Банановый город', t_underwater: 'Под водой', t_lunapark: 'Луна-парк', t_beach: 'Пляж',
    flip: 'Сальто! +50', faster: '⚡ Быстрее!', copsComing: '🚨 Полиция догоняет!', copsEscaped: 'Ты убежал! +100',
    dance: '🕺 Танцевальная пауза!', jumpNow: 'ПРЫГАЙ!', bridgeEscaped: 'Сбежал! +200',
  },
  es: {
    loading: '🍌 Cargando el mundo banana…', loadingTrack: '🍌 Cargando mundo…', loadErr: 'Error de carga: ',
    points: 'puntos', pick: 'Elige un mundo:', play: '¡Jugar!', again: '¡Otra vez!', menu: 'Cambiar mundo', music: 'Música',
    hint: '⬅️ ➡️ cambiar carril &nbsp;·&nbsp; ⬆️ / Espacio saltar (dos veces = ¡voltereta!) &nbsp;·&nbsp; ⬇️ deslizar<br>En el móvil: desliza el dedo',
    caught: '¡Atrapado! 🚔', best: 'Récord {v}',
    stats: '🍌 {nb} plátanos &nbsp;·&nbsp; {score} puntos<br>Récord en {track}: {best}',
    t_city: 'Ciudad Banana', t_underwater: 'Bajo el agua', t_lunapark: 'Parque de atracciones', t_beach: 'Playa',
    flip: '¡Voltereta! +50', faster: '⚡ ¡Más rápido!', copsComing: '🚨 ¡Llega la policía!', copsEscaped: '¡Escapaste! +100',
    dance: '🕺 ¡Pausa de baile!', jumpNow: '¡SALTA!', bridgeEscaped: '¡Escapaste! +200',
  },
  fr: {
    loading: '🍌 Chargement du monde banane…', loadingTrack: '🍌 Chargement du monde…', loadErr: 'Erreur de chargement : ',
    points: 'points', pick: 'Choisis un monde :', play: 'Jouer !', again: 'Encore !', menu: 'Changer de monde', music: 'Musique',
    hint: '⬅️ ➡️ changer de voie &nbsp;·&nbsp; ⬆️ / Espace sauter (deux fois = salto !) &nbsp;·&nbsp; ⬇️ glisser<br>Sur téléphone : glisse ton doigt',
    caught: 'Attrapé ! 🚔', best: 'Record {v}',
    stats: '🍌 {nb} bananes &nbsp;·&nbsp; {score} points<br>Record dans {track} : {best}',
    t_city: 'Ville Banane', t_underwater: 'Sous la mer', t_lunapark: 'Fête foraine', t_beach: 'Plage',
    flip: 'Salto ! +50', faster: '⚡ Plus vite !', copsComing: '🚨 La police arrive !', copsEscaped: 'Tu leur as échappé ! +100',
    dance: '🕺 Pause danse !', jumpNow: 'SAUTE !', bridgeEscaped: 'Évadé ! +200',
  },
};

function pickInitial() {
  try { const s = localStorage.getItem('brr_lang'); if (s && S[s]) return s; } catch (e) {}
  const nav = (navigator.language || 'he').slice(0, 2).toLowerCase();
  return S[nav] ? nav : (nav === 'iw' ? 'he' : 'en');
}
export let lang = pickInitial();

export function T(key, vars = {}) {
  const s = (S[lang] && S[lang][key]) ?? S.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

// fill every [data-i18n] element, set page direction, remember the choice
export function setLang(code) {
  if (!S[code]) return;
  lang = code;
  try { localStorage.setItem('brr_lang', code); } catch (e) {}
  const dir = LANGS.find((l) => l[0] === code)[2];
  document.documentElement.lang = code; document.documentElement.dir = dir;
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.innerHTML = T(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = T(el.dataset.i18nTitle); });
}
