const get = (id) => document.getElementById(id);
const book = get('booking');
const bookingForm = get('booking-form');
const date = bookingForm.elements.date;
const status = get('booking-status');
const today = new Date();
date.min = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
document.querySelectorAll('[data-book]').forEach((button) => button.addEventListener('click', () => {
  status.textContent = '';
  book.showModal();
}));
bookingForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const details = new FormData(bookingForm);
  const formatted = new Date(details.get('date') + 'T12:00:00').toLocaleDateString(root.lang, { dateStyle: 'long' });
  const guests = details.get('guests');
  const time = details.get('time');
  const messages = {
    en: `Preview only: table for ${guests} on ${formatted} at ${time}. No reservation was sent.`,
    sw: `Mfano tu. Meza ya wageni ${guests} tarehe ${formatted} saa ${time}. Ombi halikutumwa.`,
    ar: `معاينة فقط: طاولة لعدد ${guests} في ${formatted} الساعة ${time}. لم يُرسل أي حجز.`,
    es: `Solo vista previa: mesa para ${guests} el ${formatted} a las ${time}. No se envió ninguna reserva.`,
    fr: `Aperçu uniquement : table pour ${guests} le ${formatted} à ${time}. Aucune réservation n’a été envoyée.`,
    zh: `仅供预览：${formatted} ${time}，${guests} 位。未发送预订。`,
  };
  status.textContent = messages[root.lang];
});
const nav = get('nav-dialog');
const prefs = get('prefs');
const dishDetail = get('dish-detail');

function openDialog(dialog, opener) {
  dialog.addEventListener('close', () => opener.focus(), { once: true });
  if (dialog === prefs) {
    const anchor = opener.getBoundingClientRect();
    dialog.style.setProperty('--settings-top', `${anchor.bottom + 8}px`);
    dialog.style.setProperty('--settings-left', `${Math.max(12, Math.min(anchor.right - 304, window.innerWidth - 316))}px`);
  }
  dialog.showModal();
}

get('open-menu').addEventListener('click', (event) => openDialog(nav, event.currentTarget));
get('settings').addEventListener('click', (event) => openDialog(prefs, event.currentTarget));
nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => nav.close()));
nav.querySelector('[data-settings]').addEventListener('click', () => {
  nav.addEventListener('close', () => openDialog(prefs, get('open-menu')), { once: true });
  nav.close();
});
for (const dialog of [nav, prefs, book, dishDetail]) {
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}

const filters = [...document.querySelectorAll('[data-filter]')];
const dishes = [...document.querySelectorAll('[data-category]')];
const grid = document.querySelector('.food-grid');
const search = get('menu-search');
const position = get('menu-position');
dishes.forEach((dish, index) => {
  const name = dish.querySelector('h3');
  name.id = `dish-name-${index}`;
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'dish-more';
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', 'dish-detail');
  trigger.setAttribute('aria-labelledby', `dish-action-${index} ${name.id}`);
  const label = document.createElement('span');
  label.id = `dish-action-${index}`;
  label.className = 'sr';
  label.textContent = 'View details';
  const symbol = document.createElement('span');
  symbol.setAttribute('aria-hidden', 'true');
  symbol.textContent = '+';
  trigger.append(label, symbol);
  dish.append(trigger);
  trigger.addEventListener('click', () => {
    const image = dish.querySelector('img');
    const preview = get('dish-detail-image');
    preview.hidden = !image;
    if (image) preview.src = image.src;
    else preview.removeAttribute('src');
    get('dish-detail-title').textContent = name.textContent;
    get('dish-detail-description').textContent = dish.querySelector('.menu-description').textContent;
    get('dish-detail-price').textContent = dish.querySelector('.menu-price').textContent;
    openDialog(dishDetail, trigger);
  });
});
grid.classList.add('menu-enhanced');

let category = 'all';

function closestScore(query, text) {
  const scores = query.split(/\s+/).map(word => {
    const grams = Array.from(word.slice(1), (_, i) => word.slice(i, i + 2));
    return text.includes(word) ? 4 : grams.filter(gram => text.includes(gram)).length;
  });
  return scores.reduce((sum, score) => sum + score, 0);
}

function updateMenu() {
  const query = search.value.trim().toLowerCase();
  const eligible = dishes.filter(dish => category === 'all' || dish.dataset.category === category);
  const searchable = dish => `${dish.dataset.search || ""} ${dish.querySelector('div').textContent}`.toLowerCase();
  const direct = eligible.filter(dish => searchable(dish).includes(query));
  const suggested = query && direct.length === 0;
  const score = dish => 4 * closestScore(query, dish.dataset.search.toLowerCase()) +
    closestScore(query, searchable(dish));
  const shown = suggested ? eligible.slice().sort((a, b) => score(b) - score(a)) : direct;
  for (const dish of dishes) {
    dish.hidden = !shown.includes(dish);
  }
  if (suggested) for (const dish of shown) grid.append(dish);
  else for (const dish of dishes) grid.append(dish);
  grid.toggleAttribute('data-single', shown.length === 1);
  const count = new Intl.NumberFormat(root.lang).format(shown.length);
  const counts = {
    en: `${count} menu ${shown.length === 1 ? 'item' : 'items'} shown.`,
    sw: `Idadi ya vyakula: ${count}`, ar: `عدد الأصناف المعروضة: ${count}`,
    es: `Platos mostrados: ${count}`, fr: `Articles affichés : ${count}`, zh: `显示 ${count} 项菜单内容`,
  };
  get('filter-status').textContent = suggested ? translate('Improve words for better results.') : counts[root.lang];
  updateMenuLayout(shown.length);
  grid.scrollTo({ left: 0, behavior: 'instant' });
  updateMenuStops();
}

filters.forEach(button => button.addEventListener('click', () => {
  category = button.dataset.filter;
  filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
  updateMenu();
}));
search.addEventListener('input', updateMenu);
let menuStops = [];
function syncMenuPosition() {
  let closest = 0;
  for (let index = 1; index < menuStops.length; index++) {
    if (Math.abs(Math.abs(grid.scrollLeft) - menuStops[index]) < Math.abs(Math.abs(grid.scrollLeft) - menuStops[closest])) {
      closest = index;
    }
  }
  position.value = String(closest);
}
function updateMenuStops() {
  const limit = Math.max(0, grid.scrollWidth - grid.clientWidth);
  const bounds = grid.getBoundingClientRect();
  const rtl = document.documentElement.dir === 'rtl';
  const edge = rtl ? bounds.right : bounds.left;
  const offsets = [...grid.querySelectorAll('article:not([hidden])')].map(card =>
    Math.min(limit, Math.max(0, Math.round(Math.abs(grid.scrollLeft) + (rtl ? edge - card.getBoundingClientRect().right : card.getBoundingClientRect().left - edge)))));
  menuStops = [...new Set([0, ...offsets, limit])].sort((a, b) => a - b);
  position.max = String(menuStops.length - 1);
  position.parentElement.hidden = limit <= 1;
  syncMenuPosition();
}

function updateMenuLayout(count) {
  const width = grid.clientWidth;
  const gap = parseFloat(getComputedStyle(grid).columnGap);
  const desktop = matchMedia('(min-width:671px)').matches;
  const section = grid.closest('.menu-section');
  // Mobile browser bars resize the visible viewport while the visitor scrolls.
  const layoutHeight = desktop ? window.innerHeight : parseFloat(getComputedStyle(section, '::before').height);
  const fitWidth = columns => Math.floor((width - (columns - 1) * gap) / columns);
  const oneRowSize = Math.min(fitWidth(count), layoutHeight - (desktop ? 160 : 285), desktop ? 360 : 240);
  const twoRowSize = desktop && count >= 4
    ? Math.min(fitWidth(Math.ceil(count / 2)), (window.innerHeight - 215) / 2, 360)
    : 0;
  const useTwoRows = twoRowSize > oneRowSize + 24;
  const size = useTwoRows ? twoRowSize : oneRowSize;
  const fits = (desktop || count <= 2) && size >= (desktop ? 145 : 110);
  grid.toggleAttribute('data-fit', fits);
  if (fits) grid.style.setProperty('--fit-tile-size', `${Math.floor(size)}px`);
  else grid.style.removeProperty('--fit-tile-size');
  if (desktop) {
    grid.toggleAttribute('data-stack', fits ? useTwoRows : count > 2);
    return;
  }
  const sectionStyle = getComputedStyle(section);
  const top = grid.getBoundingClientRect().top - section.getBoundingClientRect().top;
  const slider = position.parentElement.getBoundingClientRect().height;
  const clearance = parseFloat(sectionStyle.paddingBottom) + parseFloat(sectionStyle.rowGap);
  const available = layoutHeight - top - slider - clearance;
  const gridStyle = getComputedStyle(grid);
  const tile = parseFloat(gridStyle.gridAutoColumns);
  const captions = [...grid.querySelectorAll('article:not([hidden]) > div')];
  const captionHeight = Math.max(0, ...captions.map(caption =>
    caption.querySelector('h3').getBoundingClientRect().height + parseFloat(getComputedStyle(caption).paddingTop)));
  const gapBetweenRows = parseFloat(gridStyle.rowGap);
  const rowsThatFit = Math.floor((available + gapBetweenRows) / (tile + captionHeight + gapBetweenRows));
  const columnsThatFit = Math.max(1, Math.floor((width + gap + 0.5) / (tile + gap)));
  const rowLimit = Math.min(3, Math.ceil(count / columnsThatFit));
  grid.dataset.mobileRows = String(Math.max(1, Math.min(rowLimit, rowsThatFit)));
}

function resizeMenu() {
  updateMenuLayout(dishes.filter(dish => !dish.hidden).length);
  updateMenuStops();
}
new ResizeObserver(resizeMenu).observe(grid);
window.addEventListener('resize', resizeMenu);
position.addEventListener('input', () => {
  grid.scrollTo({ left: (document.documentElement.dir === 'rtl' ? -1 : 1) * menuStops[Number(position.value)], behavior: 'instant' });
});
grid.addEventListener('scroll', syncMenuPosition, { passive: true });

let photoDrag;
grid.addEventListener('dragstart', event => {
  if (event.target.closest('.dish-photo')) event.preventDefault();
});
grid.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0 ||
      !event.target.closest('.dish-photo') || menuStops.length < 2) return;
  photoDrag = { id: event.pointerId, x: event.clientX, left: grid.scrollLeft };
});
grid.addEventListener('pointermove', event => {
  if (photoDrag?.id !== event.pointerId) return;
  if ((event.buttons & 1) === 0) {
    finishPhotoDrag(event);
    return;
  }
  const distance = photoDrag.x - event.clientX;
  if (!grid.hasAttribute('data-dragging')) {
    if (Math.abs(distance) < 5) return;
    grid.setPointerCapture(event.pointerId);
    grid.setAttribute('data-dragging', '');
  }
  event.preventDefault();
  grid.scrollLeft = photoDrag.left + distance;
});
function finishPhotoDrag(event) {
  if (photoDrag?.id !== event.pointerId) return;
  photoDrag = undefined;
  if (!grid.hasAttribute('data-dragging')) return;
  syncMenuPosition();
  const sign = document.documentElement.dir === 'rtl' ? -1 : 1;
  const target = sign * menuStops[Number(position.value)];
  grid.removeAttribute('data-dragging');
  const reduced = document.documentElement.dataset.motion === 'reduced' ||
    (document.documentElement.dataset.motion !== 'normal' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  grid.scrollTo({ left: target, behavior: reduced ? 'instant' : 'smooth' });
}
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture', 'pointerleave']) {
  grid.addEventListener(type, event => {
    if (type === 'pointerleave' && grid.hasPointerCapture(event.pointerId)) return;
    finishPhotoDrag(event);
  });
}


const root = document.documentElement;
const themeChoices = [...prefs.querySelectorAll('[name=theme]')];
const heroImage = document.querySelector('.hero-image');
function applyTheme(theme) {
  root.dataset.theme = theme;
  themeChoices.forEach(choice => { choice.checked = choice.value === theme; });
  const scene = theme === 'light' ? 'daylight' : 'night';
  document.querySelector('.brand img').src = theme === 'light' ? 'assets/address-logo-dark.png' : 'assets/address-logo.png';
  get('hero-portrait').srcset = `assets/hero-family-table-${scene}-portrait.webp`;
  heroImage.src = `assets/hero-family-table-${scene}.webp`;
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(root).getPropertyValue('--paper').trim();
}

applyTheme(root.dataset.theme);
themeChoices.forEach(choice => choice.addEventListener('change', () => {
  applyTheme(choice.value);
  try { localStorage.setItem('address-theme', choice.value); } catch {}
}));

const motionChoices = [...prefs.querySelectorAll('[name=motion]')];
let savedMotion;
try { savedMotion = localStorage.getItem('address-motion'); } catch {}
root.dataset.motion = ['normal', 'reduced'].includes(savedMotion) ? savedMotion : 'system';
motionChoices.forEach(choice => {
  choice.checked = choice.value === root.dataset.motion;
  choice.addEventListener('change', () => {
    root.dataset.motion = choice.value;
    try { localStorage.setItem('address-motion', choice.value); } catch {}
  });
});
get('year').textContent = new Date().getFullYear();

const language = get('language');
function translate(text) {
  return addressLocales[root.lang]?.[text] ?? text;
}
const localeKeys = new Set(Object.values(addressLocales).flatMap(locale => Object.keys(locale)));
const translatable = [];
const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
for (let node = walker.nextNode(); node; node = walker.nextNode()) {
  if (node.parentElement.closest('[lang], script') === root && localeKeys.has(node.textContent.trim())) {
    const original = node.textContent;
    translatable.push(() => { node.textContent = original.replace(original.trim(), translate(original.trim())); });
  }
}
for (const attribute of ['aria-label', 'placeholder', 'alt']) {
  for (const node of document.querySelectorAll(`[${attribute}]`)) {
    const original = node.getAttribute(attribute);
    if (localeKeys.has(original)) translatable.push(() => node.setAttribute(attribute, translate(original)));
  }
}
function applyLanguage(value) {
  root.lang = Object.hasOwn(addressLocales, value) ? value : 'en';
  root.dir = root.lang === 'ar' ? 'rtl' : 'ltr';
  language.value = root.lang;
  document.querySelectorAll('[data-language] span').forEach(label => { label.textContent = root.lang.toUpperCase(); });
  const menuNote = get('menu-note');
  menuNote.hidden = root.lang === 'en';
  menuNote.textContent = translate('Menu items are listed in English.');
  document.querySelector('meta[name=description]').content = translate('Browse The Address Restaurant menu, prices and venue photos.');
  translatable.forEach(apply => apply());
  status.textContent = '';
  updateMenu();
}
let savedLanguage;
try { savedLanguage = localStorage.getItem('address-language'); } catch {}
applyLanguage(savedLanguage);
language.addEventListener('change', () => {
  applyLanguage(language.value);
  try { localStorage.setItem('address-language', language.value); } catch {}
});

function enhanceSelect(select) {
  const disclosure = document.createElement('details');
  disclosure.className = 'select-disclosure';
  const summary = document.createElement('summary');
  const value = document.createElement('span');
  const options = document.createElement('div');
  options.className = 'select-options';
  summary.setAttribute('aria-labelledby', select.labels[0].id + ' ' + select.id + '-value');
  value.id = select.id + '-value';
  summary.append(value);
  disclosure.append(summary, options);
  select.after(disclosure);
  select.hidden = true;

  for (const option of select.options) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = option.textContent;
    button.dataset.value = option.value;
    if (option.lang) button.lang = option.lang;
    if (option.dir) button.dir = option.dir;
    button.addEventListener('click', () => {
      select.value = option.value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
      disclosure.open = false;
      summary.focus();
    });
    options.append(button);
  }
  function sync() {
    value.textContent = select.selectedOptions[0].textContent;
    value.lang = select.selectedOptions[0].lang;
    for (const button of options.children) {
      button.setAttribute('aria-pressed', String(button.dataset.value === select.value));
    }
  }
  disclosure.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !disclosure.open) return;
    event.preventDefault();
    event.stopPropagation();
    disclosure.open = false;
    summary.focus();
  });
  disclosure.addEventListener('toggle', () => {
    if (!disclosure.open) return;
    for (const other of disclosure.closest('dialog').querySelectorAll('.select-disclosure[open]')) {
      if (other !== disclosure) other.open = false;
    }
  });
  disclosure.closest('dialog').addEventListener('close', () => { disclosure.open = false; });
  select.addEventListener('change', sync);
  sync();
}
for (const select of document.querySelectorAll('.choice-field select')) {
  select.labels[0].id = select.id + '-label';
  enhanceSelect(select);
}
for (const button of document.querySelectorAll('[data-language]')) {
  button.addEventListener('click', () => {
    openDialog(prefs, button);
    const languagePanel = language.nextElementSibling;
    languagePanel.open = true;
    languagePanel.querySelector('summary').focus();
  });
}



const sectionLinks = [...document.querySelectorAll('.section-rail a')];
const sections = sectionLinks.map(link => document.querySelector(link.hash));
let sectionUpdate;
function syncSectionRail() {
  sectionUpdate = undefined;
  const closest = sections.reduce((previous, section) =>
    Math.abs(section.getBoundingClientRect().top) < Math.abs(previous.getBoundingClientRect().top)
      ? section : previous);
  sectionLinks.forEach((link, index) => {
    if (sections[index] === closest) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', () => {
  if (sectionUpdate === undefined) sectionUpdate = requestAnimationFrame(syncSectionRail);
}, { passive: true });
sectionLinks.forEach((link, index) => link.addEventListener('click', () => {
  sections[index].focus({ preventScroll: true });
}));
syncSectionRail();

function updateScreenFit() {
  root.toggleAttribute('data-sections-fit', sections.every(section =>
    section.getBoundingClientRect().height <= window.innerHeight + 1));
}
const sectionSizes = new ResizeObserver(updateScreenFit);
sections.forEach(section => sectionSizes.observe(section));
window.addEventListener('resize', updateScreenFit);
updateScreenFit();
