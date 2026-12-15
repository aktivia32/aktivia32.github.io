'use strict';
const one = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
const strings = {
  ru: {
    navigation: 'На сайте', game: 'Игра', screens: 'Скриншоты', about: 'О студии',
    support: 'Поддержка', menu: 'Меню', choose: 'Выбрать язык',
    intro: 'Собери команду механиков, открой мастерскую у залива и верни к жизни три машины мечты.',
    store: 'Загрузить в App Store', watch: 'Трейлер', trailer: 'PIT CREW — трейлер',
    shots: 'Кадры из игры', prev: 'Предыдущий кадр', next: 'Следующий кадр', close: 'Закрыть',
    bio: 'Alkhov Games — независимая студия мобильных игр. В PIT CREW можно заглянуть на одну смену или провести целый вечер за восстановлением любимого купе.',
    help: 'Вопрос по игре или покупке? Напиши нам.', helpLink: 'Помощь по игре',
    privacy: 'Конфиденциальность', license: 'Лицензия',
    names: ['Вечерняя смена', 'Первая встреча с купе', 'Доска заказов', 'Выбор механика', 'Улучшения мастерской']
  },
  en: {
    navigation: 'Main navigation', game: 'Game', screens: 'Screenshots', about: 'About us',
    support: 'Support', menu: 'Menu', choose: 'Choose a language',
    intro: 'Run a waterfront workshop, build your crew of mechanics and bring three dream cars back to life.',
    store: 'Download on the App Store', watch: 'Trailer', trailer: 'PIT CREW — trailer in Russian',
    shots: 'Screenshots', prev: 'Previous screenshot', next: 'Next screenshot', close: 'Close',
    bio: 'Alkhov Games is an independent mobile game studio. In PIT CREW, you can drop in for a single shift or spend the evening restoring your favorite coupe.',
    help: 'Questions about the game or a purchase? Email us.', helpLink: 'Game support',
    privacy: 'Privacy policy', license: 'License',
    names: ['Evening shift', 'Meet the coupe', 'Customer orders', 'Choosing a mechanic', 'Workshop upgrades']
  }
};
const scenes = ['busy-garage','story-coupe-reveal','order-board','mechanic-assignment','workshop-upgrades'];
const strip = one('#strip');
const viewer = one('#viewer');
const video = one('video');
const photos = one('.photograph');
const menu = one('.menu');
const nav = one('nav');
const lang = one('.lang');
const options = one('#languages');
let index = 0;
let locale = navigator.language.toLowerCase().startsWith('ru') ? 'ru' : 'en';
try {
  const saved = localStorage.getItem('alkhov-language');
  if (saved === 'ru' || saved === 'en') locale = saved;
} catch { /* Local files may not have access to web storage. */ }
const scenePath = i => 'alkhov-games/assets/' + locale + '-' + scenes[i] + '.webp';

function translate(language) {
  locale = language;
  const copy = strings[locale];
  document.documentElement.lang = locale;
  all('[data-text]').forEach(el => { el.textContent = copy[el.dataset.text]; });
  all('[data-label]').forEach(el => el.setAttribute('aria-label',copy[el.dataset.label]));
  all('[data-language]').forEach(el => el.setAttribute('aria-pressed',el.dataset.language === locale));
  one('.lang span').textContent = locale.toUpperCase();
  one('.store img').src = 'alkhov-games/assets/appstore-' + locale + '.svg';
  one('.store img').alt = copy.store;
  one('#policy').hash = locale === 'ru' ? 'privacy' : 'privacy-en';
  strip.replaceChildren();
  strip.scrollLeft = 0;
  scenes.forEach((name, i) => {
    const button = document.createElement('button');
    button.className = 'shot';
    button.type = 'button';
    button.innerHTML = '<img width="1800" height="828" loading="lazy"><svg aria-hidden="true"><use href="#expand"/></svg>';
    const img = button.querySelector('img');
    img.src = scenePath(i);
    img.alt = copy.names[i];
    button.addEventListener('click', () => {
      video.hidden = true;
      photos.hidden = false;
      showFrame(i);
      viewer.showModal();
    });
    strip.append(button);
  });
}
translate(locale);

function toggleMenu(open) {
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  menu.querySelector('use').setAttribute('href',open ? '#cross' : '#hamburger');
}
function toggleLanguages(open) {
  options.hidden = !open;
  lang.setAttribute('aria-expanded',open);
}
lang.addEventListener('click', () => toggleLanguages(options.hidden));
menu.addEventListener('click', () => toggleMenu(!nav.classList.contains('open')));
all('[data-language]').forEach(el => el.addEventListener('click', () => {
  translate(el.dataset.language);
  try { localStorage.setItem('alkhov-language',locale); } catch { /* Keep selection for this page. */ }
  toggleLanguages(false);
  lang.focus({preventScroll: true});
}));
document.addEventListener('click', e => {
  if (!e.target.closest('.menu')) toggleMenu(false);
  if (!e.target.closest('.language')) toggleLanguages(false);
});
document.addEventListener('keydown', e => {
  if (viewer.open) {
    if (!photos.hidden && e.key === 'ArrowRight') showFrame(index+1);
    if (!photos.hidden && e.key === 'ArrowLeft') showFrame(index-1);
  } else if (e.key === 'Escape') {
    if (!options.hidden) lang.focus();
    if (nav.classList.contains('open')) menu.focus();
    toggleLanguages(false);
    toggleMenu(false);
  }
});

const motion = matchMedia('(prefers-reduced-motion: reduce)');
all('[data-step]').forEach(button => button.addEventListener('click', () => {
  const stride = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
  const end = strip.scrollWidth - strip.clientWidth;
  const step = Number(button.dataset.step);
  let target = (Math.round(strip.scrollLeft / stride) + step) * stride;
  if (step > 0 && strip.scrollLeft >= end - 2) target = 0;
  if (step < 0 && strip.scrollLeft <= 2) target = end;
  strip.scrollTo({left:target,behavior:motion.matches ? 'instant' : 'smooth'});
}));
function showFrame(i) {
  index = (i + scenes.length) % scenes.length;
  one('#photo').src = scenePath(index);
  one('#photo').alt = strings[locale].names[index];
  one('#caption').textContent = strings[locale].names[index];
  one('#counter').textContent = (index + 1) + ' / ' + scenes.length;
}
all('[data-slide]').forEach(button => button.addEventListener('click', () => showFrame(index + Number(button.dataset.slide))));
let start;
one('#photo').addEventListener('touchstart', e => { start = e.touches.length === 1 ? e.touches[0] : null; }, {passive:true});
one('#photo').addEventListener('touchend', e => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  const dy = e.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(50, Math.abs(dy)*1.5)) showFrame(index - Math.sign(dx));
  start = null;
}, {passive:true});

one('.watch').addEventListener('click', () => {
  photos.hidden = true;
  video.hidden = false;
  one('#caption').textContent = strings[locale].trailer;
  viewer.showModal();
  if (!video.src) video.src = 'alkhov-games/assets/pit-crew-ru.mp4';
  video.play().catch(() => { /* Native controls remain available. */ });
});
one('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });
viewer.addEventListener('close', () => {
  video.pause();
  if (video.readyState) video.currentTime = 0;
});
