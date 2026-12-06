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

// power-ups, motorcycle, dancer, levels, sticker album, Rob's voice lines
const X = {
  he: {
    level: '⚡ שלב {n}!', pSpeed: '🚀 בננת טורבו!', pMagnet: '🧲 מגנט בננות!', pGold: '✨ בננת זהב! כפול נקודות',
    bikeGet: '🏍️ על האופנוע!', bikeLost: 'אופס! נפלת מהאופנוע', bikeEnd: 'נגמר הדלק – רצים!', dancerUp: '🌺 הרקדנית עלתה! +500', dancerBye: 'להתראות! 👋',
    stickerNew: 'מדבקה חדשה!', album: 'אלבום מדבקות', close: 'סגור', albumCount: '{n} מתוך {m} מדבקות',
    v_go: 'יאללה!', v_wow: 'וואו!', v_yes: 'יש!', v_bike: 'וּוּוּם!',
    s_first: 'ריצה ראשונה', s_b100: '100 בננות בריצה אחת', s_b1000: '1000 בננות בסך הכול', s_flip10: '10 סלטות בריצה אחת',
    s_chase: 'ברחת מהשוטרים', s_bridge: 'קפצת מעל השוטרים בגשר', s_lvl5: 'הגעת לשלב 5', s_s5000: '5000 נקודות',
    s_bike: 'רכבת על האופנוע', s_dancer: 'הרקדנית עלתה איתך', s_power3: 'כל 3 הבננות המיוחדות', s_worlds: 'שיחקת בכל 4 העולמות',
  },
  en: {
    level: '⚡ Level {n}!', pSpeed: '🚀 Turbo banana!', pMagnet: '🧲 Banana magnet!', pGold: '✨ Golden banana! Double points',
    bikeGet: '🏍️ Ride on!', bikeLost: 'Oops! You fell off the bike', bikeEnd: 'Out of fuel – run!', dancerUp: '🌺 The dancer hopped on! +500', dancerBye: 'Bye bye! 👋',
    stickerNew: 'New sticker!', album: 'Sticker album', close: 'Close', albumCount: '{n} of {m} stickers',
    v_go: "Let's go!", v_wow: 'Wow!', v_yes: 'Yes!', v_bike: 'Vroom!',
    s_first: 'First run', s_b100: '100 bananas in one run', s_b1000: '1000 bananas in total', s_flip10: '10 flips in one run',
    s_chase: 'Escaped the cops', s_bridge: 'Jumped over the cops on the bridge', s_lvl5: 'Reached level 5', s_s5000: '5000 points',
    s_bike: 'Rode the motorbike', s_dancer: 'The dancer rode with you', s_power3: 'All 3 special bananas', s_worlds: 'Played all 4 worlds',
  },
  ar: {
    level: '⚡ المستوى {n}!', pSpeed: '🚀 موزة توربو!', pMagnet: '🧲 مغناطيس الموز!', pGold: '✨ موزة ذهبية! نقاط مضاعفة',
    bikeGet: '🏍️ على الدراجة!', bikeLost: 'أوبس! سقطت عن الدراجة', bikeEnd: 'نفد الوقود – اركض!', dancerUp: '🌺 الراقصة ركبت معك! +500', dancerBye: 'مع السلامة! 👋',
    stickerNew: 'ملصق جديد!', album: 'ألبوم الملصقات', close: 'إغلاق', albumCount: '{n} من {m} ملصقات',
    v_go: 'يلا!', v_wow: 'واو!', v_yes: 'نعم!', v_bike: 'فرووم!',
    s_first: 'أول ركضة', s_b100: '100 موزة في ركضة واحدة', s_b1000: '1000 موزة بالمجموع', s_flip10: '10 شقلبات في ركضة واحدة',
    s_chase: 'هربت من الشرطة', s_bridge: 'قفزت فوق الشرطة على الجسر', s_lvl5: 'وصلت إلى المستوى 5', s_s5000: '5000 نقطة',
    s_bike: 'ركبت الدراجة النارية', s_dancer: 'الراقصة ركبت معك', s_power3: 'كل الموزات الخاصة الثلاث', s_worlds: 'لعبت في العوالم الأربعة',
  },
  ru: {
    level: '⚡ Уровень {n}!', pSpeed: '🚀 Турбо-банан!', pMagnet: '🧲 Банановый магнит!', pGold: '✨ Золотой банан! Двойные очки',
    bikeGet: '🏍️ Поехали!', bikeLost: 'Ой! Ты упал с мотоцикла', bikeEnd: 'Бензин кончился – бегом!', dancerUp: '🌺 Танцовщица запрыгнула! +500', dancerBye: 'Пока-пока! 👋',
    stickerNew: 'Новая наклейка!', album: 'Альбом наклеек', close: 'Закрыть', albumCount: '{n} из {m} наклеек',
    v_go: 'Поехали!', v_wow: 'Вау!', v_yes: 'Да!', v_bike: 'Врум!',
    s_first: 'Первый забег', s_b100: '100 бананов за забег', s_b1000: '1000 бананов всего', s_flip10: '10 сальто за забег',
    s_chase: 'Убежал от полиции', s_bridge: 'Перепрыгнул полицию на мосту', s_lvl5: 'Достиг 5 уровня', s_s5000: '5000 очков',
    s_bike: 'Покатался на мотоцикле', s_dancer: 'Танцовщица прокатилась с тобой', s_power3: 'Все 3 особых банана', s_worlds: 'Сыграл во всех 4 мирах',
  },
  es: {
    level: '⚡ ¡Nivel {n}!', pSpeed: '🚀 ¡Plátano turbo!', pMagnet: '🧲 ¡Imán de plátanos!', pGold: '✨ ¡Plátano dorado! Puntos dobles',
    bikeGet: '🏍️ ¡A la moto!', bikeLost: '¡Uy! Te caíste de la moto', bikeEnd: 'Sin gasolina – ¡a correr!', dancerUp: '🌺 ¡La bailarina se subió! +500', dancerBye: '¡Adiós! 👋',
    stickerNew: '¡Pegatina nueva!', album: 'Álbum de pegatinas', close: 'Cerrar', albumCount: '{n} de {m} pegatinas',
    v_go: '¡Vamos!', v_wow: '¡Guau!', v_yes: '¡Sí!', v_bike: '¡Brum!',
    s_first: 'Primera carrera', s_b100: '100 plátanos en una carrera', s_b1000: '1000 plátanos en total', s_flip10: '10 volteretas en una carrera',
    s_chase: 'Escapaste de la policía', s_bridge: 'Saltaste sobre la policía en el puente', s_lvl5: 'Llegaste al nivel 5', s_s5000: '5000 puntos',
    s_bike: 'Montaste en la moto', s_dancer: 'La bailarina fue contigo', s_power3: 'Los 3 plátanos especiales', s_worlds: 'Jugaste en los 4 mundos',
  },
  fr: {
    level: '⚡ Niveau {n} !', pSpeed: '🚀 Banane turbo !', pMagnet: '🧲 Aimant à bananes !', pGold: '✨ Banane dorée ! Points doublés',
    bikeGet: '🏍️ En moto !', bikeLost: 'Oups ! Tu es tombé de la moto', bikeEnd: "Plus d'essence – cours !", dancerUp: '🌺 La danseuse est montée ! +500', dancerBye: 'Au revoir ! 👋',
    stickerNew: 'Nouvel autocollant !', album: "Album d'autocollants", close: 'Fermer', albumCount: '{n} sur {m} autocollants',
    v_go: "C'est parti !", v_wow: 'Waouh !', v_yes: 'Ouais !', v_bike: 'Vroum !',
    s_first: 'Première course', s_b100: '100 bananes en une course', s_b1000: '1000 bananes au total', s_flip10: '10 saltos en une course',
    s_chase: 'Échappé à la police', s_bridge: 'Sauté par-dessus la police sur le pont', s_lvl5: 'Niveau 5 atteint', s_s5000: '5000 points',
    s_bike: 'Fait de la moto', s_dancer: 'La danseuse est venue avec toi', s_power3: 'Les 3 bananes spéciales', s_worlds: 'Joué dans les 4 mondes',
  },
};
for (const k in X) Object.assign(S[k], X[k]);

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
