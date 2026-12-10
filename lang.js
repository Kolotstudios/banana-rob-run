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

// power-ups, motorcycle, dancer, levels, sticker album
const X = {
  he: {
    level: '⚡ שלב {n}!', pSpeed: '🚀 בננת טורבו!', pMagnet: '🧲 מגנט בננות!', pGold: '✨ בננת זהב! כפול נקודות',
    bikeGet: '🏍️ על האופנוע!', bikeLost: 'אופס! נפלת מהאופנוע', bikeEnd: 'נגמר הדלק – רצים!', dancerUp: '🌺 הרקדנית עלתה! +500', dancerBye: 'להתראות! 👋',
    stickerNew: 'מדבקה חדשה!', album: 'אלבום מדבקות', close: 'סגור', albumCount: '{n} מתוך {m} מדבקות',
    s_first: 'ריצה ראשונה', s_b100: '100 בננות בריצה אחת', s_b1000: '1000 בננות בסך הכול', s_flip10: '10 סלטות בריצה אחת',
    s_chase: 'ברחת מהשוטרים', s_bridge: 'קפצת מעל השוטרים בגשר', s_lvl5: 'הגעת לשלב 5', s_s5000: '5000 נקודות',
    s_bike: 'רכבת על האופנוע', s_dancer: 'הרקדנית עלתה איתך', s_power3: 'כל 3 הבננות המיוחדות', s_worlds: 'שיחקת בכל 4 העולמות',
  },
  en: {
    level: '⚡ Level {n}!', pSpeed: '🚀 Turbo banana!', pMagnet: '🧲 Banana magnet!', pGold: '✨ Golden banana! Double points',
    bikeGet: '🏍️ Ride on!', bikeLost: 'Oops! You fell off the bike', bikeEnd: 'Out of fuel – run!', dancerUp: '🌺 The dancer hopped on! +500', dancerBye: 'Bye bye! 👋',
    stickerNew: 'New sticker!', album: 'Sticker album', close: 'Close', albumCount: '{n} of {m} stickers',
    s_first: 'First run', s_b100: '100 bananas in one run', s_b1000: '1000 bananas in total', s_flip10: '10 flips in one run',
    s_chase: 'Escaped the cops', s_bridge: 'Jumped over the cops on the bridge', s_lvl5: 'Reached level 5', s_s5000: '5000 points',
    s_bike: 'Rode the motorbike', s_dancer: 'The dancer rode with you', s_power3: 'All 3 special bananas', s_worlds: 'Played all 4 worlds',
  },
  ar: {
    level: '⚡ المستوى {n}!', pSpeed: '🚀 موزة توربو!', pMagnet: '🧲 مغناطيس الموز!', pGold: '✨ موزة ذهبية! نقاط مضاعفة',
    bikeGet: '🏍️ على الدراجة!', bikeLost: 'أوبس! سقطت عن الدراجة', bikeEnd: 'نفد الوقود – اركض!', dancerUp: '🌺 الراقصة ركبت معك! +500', dancerBye: 'مع السلامة! 👋',
    stickerNew: 'ملصق جديد!', album: 'ألبوم الملصقات', close: 'إغلاق', albumCount: '{n} من {m} ملصقات',
    s_first: 'أول ركضة', s_b100: '100 موزة في ركضة واحدة', s_b1000: '1000 موزة بالمجموع', s_flip10: '10 شقلبات في ركضة واحدة',
    s_chase: 'هربت من الشرطة', s_bridge: 'قفزت فوق الشرطة على الجسر', s_lvl5: 'وصلت إلى المستوى 5', s_s5000: '5000 نقطة',
    s_bike: 'ركبت الدراجة النارية', s_dancer: 'الراقصة ركبت معك', s_power3: 'كل الموزات الخاصة الثلاث', s_worlds: 'لعبت في العوالم الأربعة',
  },
  ru: {
    level: '⚡ Уровень {n}!', pSpeed: '🚀 Турбо-банан!', pMagnet: '🧲 Банановый магнит!', pGold: '✨ Золотой банан! Двойные очки',
    bikeGet: '🏍️ Поехали!', bikeLost: 'Ой! Ты упал с мотоцикла', bikeEnd: 'Бензин кончился – бегом!', dancerUp: '🌺 Танцовщица запрыгнула! +500', dancerBye: 'Пока-пока! 👋',
    stickerNew: 'Новая наклейка!', album: 'Альбом наклеек', close: 'Закрыть', albumCount: '{n} из {m} наклеек',
    s_first: 'Первый забег', s_b100: '100 бананов за забег', s_b1000: '1000 бананов всего', s_flip10: '10 сальто за забег',
    s_chase: 'Убежал от полиции', s_bridge: 'Перепрыгнул полицию на мосту', s_lvl5: 'Достиг 5 уровня', s_s5000: '5000 очков',
    s_bike: 'Покатался на мотоцикле', s_dancer: 'Танцовщица прокатилась с тобой', s_power3: 'Все 3 особых банана', s_worlds: 'Сыграл во всех 4 мирах',
  },
  es: {
    level: '⚡ ¡Nivel {n}!', pSpeed: '🚀 ¡Plátano turbo!', pMagnet: '🧲 ¡Imán de plátanos!', pGold: '✨ ¡Plátano dorado! Puntos dobles',
    bikeGet: '🏍️ ¡A la moto!', bikeLost: '¡Uy! Te caíste de la moto', bikeEnd: 'Sin gasolina – ¡a correr!', dancerUp: '🌺 ¡La bailarina se subió! +500', dancerBye: '¡Adiós! 👋',
    stickerNew: '¡Pegatina nueva!', album: 'Álbum de pegatinas', close: 'Cerrar', albumCount: '{n} de {m} pegatinas',
    s_first: 'Primera carrera', s_b100: '100 plátanos en una carrera', s_b1000: '1000 plátanos en total', s_flip10: '10 volteretas en una carrera',
    s_chase: 'Escapaste de la policía', s_bridge: 'Saltaste sobre la policía en el puente', s_lvl5: 'Llegaste al nivel 5', s_s5000: '5000 puntos',
    s_bike: 'Montaste en la moto', s_dancer: 'La bailarina fue contigo', s_power3: 'Los 3 plátanos especiales', s_worlds: 'Jugaste en los 4 mundos',
  },
  fr: {
    level: '⚡ Niveau {n} !', pSpeed: '🚀 Banane turbo !', pMagnet: '🧲 Aimant à bananes !', pGold: '✨ Banane dorée ! Points doublés',
    bikeGet: '🏍️ En moto !', bikeLost: 'Oups ! Tu es tombé de la moto', bikeEnd: "Plus d'essence – cours !", dancerUp: '🌺 La danseuse est montée ! +500', dancerBye: 'Au revoir ! 👋',
    stickerNew: 'Nouvel autocollant !', album: "Album d'autocollants", close: 'Fermer', albumCount: '{n} sur {m} autocollants',
    s_first: 'Première course', s_b100: '100 bananes en une course', s_b1000: '1000 bananes au total', s_flip10: '10 saltos en une course',
    s_chase: 'Échappé à la police', s_bridge: 'Sauté par-dessus la police sur le pont', s_lvl5: 'Niveau 5 atteint', s_s5000: '5000 points',
    s_bike: 'Fait de la moto', s_dancer: 'La danseuse est venue avec toi', s_power3: 'Les 3 bananes spéciales', s_worlds: 'Joué dans les 4 mondes',
  },
};
for (const k in X) Object.assign(S[k], X[k]);

// wallet + shop, daily mission + gift, world unlocks, challenge a friend, tutorial, install, Rob's clips
const Y = {
  he: {
    wallet: 'הבננות שלך', shop: 'חנות', shopSub: 'קנה עם הבננות שאספת בריצות', shop_rob: '😎 אביזרים של רוב', shop_trail: '✨ שובל קסם', shop_glow: '🏍️ אור ניאון לאופנוע', shop_boost: '⚡ בוסטים לריצה הבאה',
    shop_on: 'בשימוש ✓', shop_use: 'השתמש',
    it_glasses: 'משקפי השמש של רוב', it_tr_gold: 'ניצוצות זהב', it_tr_bubbles: 'בועות', it_tr_hearts: 'לבבות', it_tr_fire: 'אש', it_tr_rainbow: 'קשת בענן',
    it_gl_pink: 'ורוד', it_gl_blue: 'כחול', it_gl_green: 'ירוק', it_gl_purple: 'סגול', it_b_magnet: 'מתחילים עם מגנט', it_b_turbo: 'מתחילים עם טורבו', it_b_shield: 'מגן: פגיעה אחת חינם',
    m_title: 'משימת היום', m_bananas: 'אסוף {n} בננות בריצה אחת', m_flips: 'עשה {n} סלטות בריצה אחת', m_level: 'הגע לשלב {n}', m_bike: 'רכב על האופנוע',
    m_dancer: 'קח את הרקדנית על האופנוע', m_bridge: 'קפוץ מעל השוטרים בגשר', m_score: 'עשה {n} נקודות בריצה אחת', m_powers: 'אסוף {n} בננות מיוחדות בריצה אחת',
    missionDone: '🎯 משימת היום הושלמה! +{n}🍌', streakN: '🔥 {n} ימים ברצף',
    giftTitle: '🎁 פרס יומי!', giftDay: 'יום {n} ברצף!', giftHint: 'חוזרים מחר = פרס גדול יותר', yay: 'יש!',
    chIn: 'חבר שלך עשה {score} נקודות ב{track} – תצליח לעבור אותו?', chBeaten: '🏆 עברת את החבר!', challengeBtn: 'אתגר חבר',
    cardScored: 'עשיתי ב{track}', cardBeat: 'תצליח לעבור אותי?', cardPlay: '🍌 שחקו בחינם עכשיו', shareText: '🍌 עשיתי {score} נקודות ב{track} בבננה רוב! תצליח לעבור אותי?',
    tut_lane: 'החלק עם האצבע ימינה או שמאלה', tut_jump: 'החלק למעלה כדי לקפוץ', tut_slide: 'החלק למטה כדי להחליק', tutk_lane: '⬅️ ➡️ להחלפת נתיב', tutk_jump: '⬆️ או רווח לקפיצה', tutk_slide: '⬇️ להחלקה', tut_done: '🎉 מעולה! אתה מוכן!',
    install: 'התקן את המשחק', iosInstall: 'באייפון: לחץ על <b>שתף</b> ⬆️ למטה,<br>ואז על <b>"הוסף למסך הבית"</b> ➕<br>ורוב יחכה לך במסך הבית!',
    clips: 'הקליפים של רוב', clipsSub: 'כל עולם חדש פותח קליפ חדש', clip_banana: 'BANANA! – הקליפ הרשמי', clip_shark: 'כריש המפה', clip_parade: 'האופנוע והמצעד', clip_dance: 'רקדו עם רוב!',
    clipWatch: '▶ צפה ביוטיוב', clipLocked: 'נפתח עם {track}', haptics: 'רטט',
    lockTitle: '🔒 {track}', lockNeed: 'עשה <b>{score}</b> נקודות ב{from} כדי לפתוח<br><small>השיא שלך שם: {best}</small>', lockBuy: 'פתח עכשיו ב-{price} 🍌', lockOr: 'או',
    worldOpen: '🔓 עולם חדש נפתח: {track}!', runReward: '+{nb} 🍌 לארנק',
    boostMagnet: '🧲 בוסט מגנט!', boostTurbo: '🚀 בוסט טורבו!', boostShield: '🛡️ המגן מוכן', shieldSaved: '🛡️ המגן הציל אותך!',
  },
  en: {
    wallet: 'Your bananas', shop: 'Shop', shopSub: 'Spend the bananas you collect', shop_rob: "😎 Rob's accessories", shop_trail: '✨ Magic trail', shop_glow: '🏍️ Bike neon glow', shop_boost: '⚡ Boosts for your next run',
    shop_on: 'On ✓', shop_use: 'Use',
    it_glasses: "Rob's sunglasses", it_tr_gold: 'Gold sparkles', it_tr_bubbles: 'Bubbles', it_tr_hearts: 'Hearts', it_tr_fire: 'Fire', it_tr_rainbow: 'Rainbow',
    it_gl_pink: 'Pink', it_gl_blue: 'Blue', it_gl_green: 'Green', it_gl_purple: 'Purple', it_b_magnet: 'Start with a magnet', it_b_turbo: 'Start with turbo', it_b_shield: 'Shield: one free hit',
    m_title: "Today's mission", m_bananas: 'Collect {n} bananas in one run', m_flips: 'Do {n} flips in one run', m_level: 'Reach level {n}', m_bike: 'Ride the motorbike',
    m_dancer: 'Give the dancer a ride', m_bridge: 'Jump over the cops on the bridge', m_score: 'Score {n} points in one run', m_powers: 'Grab {n} special bananas in one run',
    missionDone: "🎯 Today's mission done! +{n}🍌", streakN: '🔥 {n} days in a row',
    giftTitle: '🎁 Daily gift!', giftDay: 'Day {n} in a row!', giftHint: 'Come back tomorrow for a bigger gift', yay: 'Yay!',
    chIn: 'Your friend scored {score} in {track} – can you beat it?', chBeaten: '🏆 You beat your friend!', challengeBtn: 'Challenge a friend',
    cardScored: 'My score in {track}', cardBeat: 'Can you beat me?', cardPlay: '🍌 Play free now', shareText: '🍌 I scored {score} in {track} in Banana Rob Run! Can you beat me?',
    tut_lane: 'Swipe left or right', tut_jump: 'Swipe up to jump', tut_slide: 'Swipe down to slide', tutk_lane: '⬅️ ➡️ to change lane', tutk_jump: '⬆️ or Space to jump', tutk_slide: '⬇️ to slide', tut_done: "🎉 Great! You're ready!",
    install: 'Install the game', iosInstall: 'On iPhone: tap <b>Share</b> ⬆️<br>then <b>"Add to Home Screen"</b> ➕<br>and Rob will wait for you there!',
    clips: "Rob's clips", clipsSub: 'Every new world opens a new clip', clip_banana: 'BANANA! – official video', clip_shark: 'The Map Shark', clip_parade: 'The Motorcycle and the Parade', clip_dance: 'Dance with Rob!',
    clipWatch: '▶ Watch on YouTube', clipLocked: 'Opens with {track}', haptics: 'Vibration',
    lockTitle: '🔒 {track}', lockNeed: 'Score <b>{score}</b> in {from} to open it<br><small>Your best there: {best}</small>', lockBuy: 'Open now for {price} 🍌', lockOr: 'or',
    worldOpen: '🔓 New world unlocked: {track}!', runReward: '+{nb} 🍌 to your wallet',
    boostMagnet: '🧲 Magnet boost!', boostTurbo: '🚀 Turbo boost!', boostShield: '🛡️ Shield ready', shieldSaved: '🛡️ The shield saved you!',
  },
  ar: {
    wallet: 'موزاتك', shop: 'المتجر', shopSub: 'اشترِ بالموز الذي جمعته', shop_rob: '😎 إكسسوارات روب', shop_trail: '✨ أثر سحري', shop_glow: '🏍️ نيون للدراجة', shop_boost: '⚡ معززات للركضة القادمة',
    shop_on: 'مُفعّل ✓', shop_use: 'استخدم',
    it_glasses: 'نظارة روب الشمسية', it_tr_gold: 'شرارات ذهبية', it_tr_bubbles: 'فقاعات', it_tr_hearts: 'قلوب', it_tr_fire: 'نار', it_tr_rainbow: 'قوس قزح',
    it_gl_pink: 'وردي', it_gl_blue: 'أزرق', it_gl_green: 'أخضر', it_gl_purple: 'بنفسجي', it_b_magnet: 'ابدأ بمغناطيس', it_b_turbo: 'ابدأ بتوربو', it_b_shield: 'درع: ضربة مجانية',
    m_title: 'مهمة اليوم', m_bananas: 'اجمع {n} موزة في ركضة واحدة', m_flips: 'اعمل {n} شقلبات في ركضة واحدة', m_level: 'صل إلى المستوى {n}', m_bike: 'اركب الدراجة النارية',
    m_dancer: 'خذ الراقصة على الدراجة', m_bridge: 'اقفز فوق الشرطة على الجسر', m_score: 'اجمع {n} نقطة في ركضة واحدة', m_powers: 'اجمع {n} موزات خاصة في ركضة واحدة',
    missionDone: '🎯 أنجزت مهمة اليوم! +{n}🍌', streakN: '🔥 {n} أيام متتالية',
    giftTitle: '🎁 هدية يومية!', giftDay: 'اليوم {n} على التوالي!', giftHint: 'عد غدًا لهدية أكبر', yay: 'رائع!',
    chIn: 'صديقك سجّل {score} في {track} – هل تتفوق عليه؟', chBeaten: '🏆 تفوقت على صديقك!', challengeBtn: 'تحدَّ صديقًا',
    cardScored: 'نتيجتي في {track}', cardBeat: 'هل تتفوق عليّ؟', cardPlay: '🍌 العب مجانًا الآن', shareText: '🍌 سجّلت {score} في {track} في Banana Rob Run! هل تتفوق عليّ؟',
    tut_lane: 'اسحب يمينًا أو يسارًا', tut_jump: 'اسحب للأعلى للقفز', tut_slide: 'اسحب للأسفل للانزلاق', tutk_lane: '⬅️ ➡️ لتغيير المسار', tutk_jump: '⬆️ أو المسافة للقفز', tutk_slide: '⬇️ للانزلاق', tut_done: '🎉 ممتاز! أنت جاهز!',
    install: 'ثبّت اللعبة', iosInstall: 'على الآيفون: اضغط <b>مشاركة</b> ⬆️<br>ثم <b>"إضافة إلى الشاشة الرئيسية"</b> ➕',
    clips: 'كليبات روب', clipsSub: 'كل عالم جديد يفتح كليبًا جديدًا', clip_banana: 'BANANA! – الكليب الرسمي', clip_shark: 'قرش الخريطة', clip_parade: 'الدراجة والاستعراض', clip_dance: 'ارقص مع روب!',
    clipWatch: '▶ شاهد على يوتيوب', clipLocked: 'يُفتح مع {track}', haptics: 'اهتزاز',
    lockTitle: '🔒 {track}', lockNeed: 'اجمع <b>{score}</b> نقطة في {from} لفتحه<br><small>أفضل نتيجة لك هناك: {best}</small>', lockBuy: 'افتح الآن بـ {price} 🍌', lockOr: 'أو',
    worldOpen: '🔓 عالم جديد: {track}!', runReward: '+{nb} 🍌 إلى محفظتك',
    boostMagnet: '🧲 معزز المغناطيس!', boostTurbo: '🚀 معزز التوربو!', boostShield: '🛡️ الدرع جاهز', shieldSaved: '🛡️ الدرع أنقذك!',
  },
  ru: {
    wallet: 'Твои бананы', shop: 'Магазин', shopSub: 'Трать собранные бананы', shop_rob: '😎 Аксессуары Роба', shop_trail: '✨ Волшебный след', shop_glow: '🏍️ Неон для мотоцикла', shop_boost: '⚡ Бусты на следующий забег',
    shop_on: 'Надето ✓', shop_use: 'Надеть',
    it_glasses: 'Очки Роба', it_tr_gold: 'Золотые искры', it_tr_bubbles: 'Пузыри', it_tr_hearts: 'Сердечки', it_tr_fire: 'Огонь', it_tr_rainbow: 'Радуга',
    it_gl_pink: 'Розовый', it_gl_blue: 'Синий', it_gl_green: 'Зелёный', it_gl_purple: 'Фиолетовый', it_b_magnet: 'Старт с магнитом', it_b_turbo: 'Старт с турбо', it_b_shield: 'Щит: один удар бесплатно',
    m_title: 'Задание дня', m_bananas: 'Собери {n} бананов за забег', m_flips: 'Сделай {n} сальто за забег', m_level: 'Дойди до уровня {n}', m_bike: 'Прокатись на мотоцикле',
    m_dancer: 'Прокати танцовщицу', m_bridge: 'Перепрыгни полицию на мосту', m_score: 'Набери {n} очков за забег', m_powers: 'Возьми {n} особых банана за забег',
    missionDone: '🎯 Задание дня выполнено! +{n}🍌', streakN: '🔥 {n} дней подряд',
    giftTitle: '🎁 Подарок дня!', giftDay: 'День {n} подряд!', giftHint: 'Завтра подарок будет больше', yay: 'Ура!',
    chIn: 'Твой друг набрал {score} в мире «{track}» – сможешь больше?', chBeaten: '🏆 Ты обогнал друга!', challengeBtn: 'Вызов другу',
    cardScored: 'Мой рекорд: {track}', cardBeat: 'Сможешь больше?', cardPlay: '🍌 Играй бесплатно', shareText: '🍌 Я набрал {score} в мире «{track}» в Banana Rob Run! Сможешь больше?',
    tut_lane: 'Проведи влево или вправо', tut_jump: 'Проведи вверх – прыжок', tut_slide: 'Проведи вниз – подкат', tutk_lane: '⬅️ ➡️ смена дорожки', tutk_jump: '⬆️ или Пробел – прыжок', tutk_slide: '⬇️ – подкат', tut_done: '🎉 Отлично! Ты готов!',
    install: 'Установить игру', iosInstall: 'На iPhone: нажми <b>Поделиться</b> ⬆️<br>и <b>«На экран Домой»</b> ➕',
    clips: 'Клипы Роба', clipsSub: 'Каждый новый мир открывает клип', clip_banana: 'BANANA! – официальный клип', clip_shark: 'Акула-карта', clip_parade: 'Мотоцикл и парад', clip_dance: 'Танцуй с Робом!',
    clipWatch: '▶ Смотреть на YouTube', clipLocked: 'Откроется с миром «{track}»', haptics: 'Вибрация',
    lockTitle: '🔒 {track}', lockNeed: 'Набери <b>{score}</b> в мире «{from}», чтобы открыть<br><small>Твой рекорд там: {best}</small>', lockBuy: 'Открыть за {price} 🍌', lockOr: 'или',
    worldOpen: '🔓 Новый мир: {track}!', runReward: '+{nb} 🍌 в кошелёк',
    boostMagnet: '🧲 Буст-магнит!', boostTurbo: '🚀 Турбо-буст!', boostShield: '🛡️ Щит готов', shieldSaved: '🛡️ Щит спас тебя!',
  },
  es: {
    wallet: 'Tus plátanos', shop: 'Tienda', shopSub: 'Gasta los plátanos que recoges', shop_rob: '😎 Accesorios de Rob', shop_trail: '✨ Estela mágica', shop_glow: '🏍️ Neón para la moto', shop_boost: '⚡ Potenciadores para la próxima carrera',
    shop_on: 'Puesto ✓', shop_use: 'Usar',
    it_glasses: 'Gafas de sol de Rob', it_tr_gold: 'Chispas doradas', it_tr_bubbles: 'Burbujas', it_tr_hearts: 'Corazones', it_tr_fire: 'Fuego', it_tr_rainbow: 'Arcoíris',
    it_gl_pink: 'Rosa', it_gl_blue: 'Azul', it_gl_green: 'Verde', it_gl_purple: 'Morado', it_b_magnet: 'Empieza con imán', it_b_turbo: 'Empieza con turbo', it_b_shield: 'Escudo: un golpe gratis',
    m_title: 'Misión de hoy', m_bananas: 'Recoge {n} plátanos en una carrera', m_flips: 'Haz {n} volteretas en una carrera', m_level: 'Llega al nivel {n}', m_bike: 'Monta en la moto',
    m_dancer: 'Lleva a la bailarina en la moto', m_bridge: 'Salta sobre la policía en el puente', m_score: 'Consigue {n} puntos en una carrera', m_powers: 'Coge {n} plátanos especiales en una carrera',
    missionDone: '🎯 ¡Misión de hoy cumplida! +{n}🍌', streakN: '🔥 {n} días seguidos',
    giftTitle: '🎁 ¡Regalo diario!', giftDay: '¡Día {n} seguido!', giftHint: 'Vuelve mañana para un regalo mayor', yay: '¡Bien!',
    chIn: 'Tu amigo hizo {score} en {track} – ¿puedes superarlo?', chBeaten: '🏆 ¡Superaste a tu amigo!', challengeBtn: 'Reta a un amigo',
    cardScored: 'Mi récord en {track}', cardBeat: '¿Puedes superarme?', cardPlay: '🍌 Juega gratis ya', shareText: '🍌 ¡Hice {score} en {track} en Banana Rob Run! ¿Puedes superarme?',
    tut_lane: 'Desliza a izquierda o derecha', tut_jump: 'Desliza arriba para saltar', tut_slide: 'Desliza abajo para deslizarte', tutk_lane: '⬅️ ➡️ cambiar carril', tutk_jump: '⬆️ o Espacio para saltar', tutk_slide: '⬇️ para deslizarte', tut_done: '🎉 ¡Genial! ¡Listo!',
    install: 'Instalar el juego', iosInstall: 'En iPhone: toca <b>Compartir</b> ⬆️<br>y luego <b>"Añadir a pantalla de inicio"</b> ➕',
    clips: 'Vídeos de Rob', clipsSub: 'Cada mundo nuevo abre un vídeo', clip_banana: 'BANANA! – vídeo oficial', clip_shark: 'El tiburón del mapa', clip_parade: 'La moto y el desfile', clip_dance: '¡Baila con Rob!',
    clipWatch: '▶ Ver en YouTube', clipLocked: 'Se abre con {track}', haptics: 'Vibración',
    lockTitle: '🔒 {track}', lockNeed: 'Consigue <b>{score}</b> en {from} para abrirlo<br><small>Tu récord allí: {best}</small>', lockBuy: 'Abrir ya por {price} 🍌', lockOr: 'o',
    worldOpen: '🔓 ¡Nuevo mundo: {track}!', runReward: '+{nb} 🍌 a tu cartera',
    boostMagnet: '🧲 ¡Imán activado!', boostTurbo: '🚀 ¡Turbo activado!', boostShield: '🛡️ Escudo listo', shieldSaved: '🛡️ ¡El escudo te salvó!',
  },
  fr: {
    wallet: 'Tes bananes', shop: 'Boutique', shopSub: 'Dépense les bananes que tu ramasses', shop_rob: '😎 Accessoires de Rob', shop_trail: '✨ Traînée magique', shop_glow: '🏍️ Néon pour la moto', shop_boost: '⚡ Bonus pour la prochaine course',
    shop_on: 'Porté ✓', shop_use: 'Utiliser',
    it_glasses: 'Lunettes de soleil de Rob', it_tr_gold: "Étincelles d'or", it_tr_bubbles: 'Bulles', it_tr_hearts: 'Cœurs', it_tr_fire: 'Feu', it_tr_rainbow: 'Arc-en-ciel',
    it_gl_pink: 'Rose', it_gl_blue: 'Bleu', it_gl_green: 'Vert', it_gl_purple: 'Violet', it_b_magnet: 'Départ avec aimant', it_b_turbo: 'Départ avec turbo', it_b_shield: 'Bouclier : un choc gratuit',
    m_title: 'Mission du jour', m_bananas: 'Ramasse {n} bananes en une course', m_flips: 'Fais {n} saltos en une course', m_level: 'Atteins le niveau {n}', m_bike: 'Monte sur la moto',
    m_dancer: 'Emmène la danseuse en moto', m_bridge: 'Saute par-dessus la police sur le pont', m_score: 'Fais {n} points en une course', m_powers: 'Prends {n} bananes spéciales en une course',
    missionDone: '🎯 Mission du jour réussie ! +{n}🍌', streakN: "🔥 {n} jours d'affilée",
    giftTitle: '🎁 Cadeau du jour !', giftDay: "Jour {n} d'affilée !", giftHint: 'Reviens demain pour un plus gros cadeau', yay: 'Youpi !',
    chIn: 'Ton ami a fait {score} dans {track} – tu peux faire mieux ?', chBeaten: '🏆 Tu as battu ton ami !', challengeBtn: 'Défie un ami',
    cardScored: 'Mon score dans {track}', cardBeat: 'Tu peux me battre ?', cardPlay: '🍌 Joue gratuitement', shareText: '🍌 J’ai fait {score} dans {track} dans Banana Rob Run ! Tu peux me battre ?',
    tut_lane: 'Glisse à gauche ou à droite', tut_jump: 'Glisse vers le haut pour sauter', tut_slide: 'Glisse vers le bas pour glisser', tutk_lane: '⬅️ ➡️ changer de voie', tutk_jump: '⬆️ ou Espace pour sauter', tutk_slide: '⬇️ pour glisser', tut_done: '🎉 Super ! Tu es prêt !',
    install: 'Installer le jeu', iosInstall: 'Sur iPhone : touche <b>Partager</b> ⬆️<br>puis <b>« Sur l’écran d’accueil »</b> ➕',
    clips: 'Les clips de Rob', clipsSub: 'Chaque nouveau monde ouvre un clip', clip_banana: 'BANANA! – clip officiel', clip_shark: 'Le requin de la carte', clip_parade: 'La moto et la parade', clip_dance: 'Danse avec Rob !',
    clipWatch: '▶ Voir sur YouTube', clipLocked: "S'ouvre avec {track}", haptics: 'Vibration',
    lockTitle: '🔒 {track}', lockNeed: 'Fais <b>{score}</b> dans {from} pour l’ouvrir<br><small>Ton record là-bas : {best}</small>', lockBuy: 'Ouvrir pour {price} 🍌', lockOr: 'ou',
    worldOpen: '🔓 Nouveau monde : {track} !', runReward: '+{nb} 🍌 dans ton porte-monnaie',
    boostMagnet: '🧲 Bonus aimant !', boostTurbo: '🚀 Bonus turbo !', boostShield: '🛡️ Bouclier prêt', shieldSaved: '🛡️ Le bouclier t’a sauvé !',
  },
};
for (const k in Y) Object.assign(S[k], Y[k]);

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
