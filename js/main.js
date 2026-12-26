'use strict';

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));

const burger = $('.burger');
const nav = $('#navigation');

function setNavigation(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Закрыть навигацию' : 'Открыть навигацию');
}

burger.addEventListener('click', event => {
  setNavigation(!nav.classList.contains('open'));
  if (event.detail === 0 && nav.classList.contains('open')) nav.querySelector('a').focus();
});
document.addEventListener('click', event => {
  if (!burger.contains(event.target)) setNavigation(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.header')) setNavigation(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setNavigation(false);
    burger.focus();
  }
});
matchMedia('(max-width: 920px)').addEventListener('change', () => setNavigation(false));

function bindSlider(container, change) {
  container.querySelector('.prev').onclick = () => change(-1);
  container.querySelector('.next').onclick = () => change(1);
  container.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') change(-1);
    if (event.key === 'ArrowRight') change(1);
  });

  let start;
  container.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  container.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.6)) change(dx < 0 ? 1 : -1);
    start = null;
  });
}

const slides = $$('.slide');
let currentSlide = 0;
bindSlider($('.hero'), step => {
  currentSlide = (currentSlide + step + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.classList.toggle('active', i === currentSlide);
    slide.setAttribute('aria-hidden', i !== currentSlide);
  });
  $('#current').textContent = String(currentSlide + 1).padStart(2, '0');
  $('.track').style.setProperty('--offset', currentSlide * 100 + '%');
  $('#slide-title').textContent = slides[currentSlide].alt;
});

const khinkali = ['Хинкали по-городски', 'Говядина и свинина, кинза, душистый перец и горячий бульон.', '3 шт. · 270 г', 390];
const adjarian = ['Хачапури по-аджарски', 'Лодочка с двумя видами сыра, сливочным маслом и яичным желтком.', '380 г', 650];
const lamb = ['Каре ягнёнка', 'Корейка на углях с томатами, тонким лавашом и гранатовым соусом.', '320 г', 1690];
const menu = {
  hits: [
    khinkali, adjarian,
    ['Баклажаны с орехами', 'Рулетики с кремом из грецкого ореха, чесноком и зёрнами граната.', '180 г', 490],
    lamb
  ],
  dough: [
    khinkali,
    ['Хинкали с бараниной', 'Рубленая баранина с луком, зирой и свежей зеленью.', '3 шт. · 270 г', 480],
    adjarian,
    ['Хачапури по-мегрельски', 'Круглый пирог с сыром внутри и румяной корочкой из сулугуни.', '450 г', 730]
  ],
  grill: [
    lamb,
    ['Шашлык из свиной шеи', 'Мясо в луковом маринаде с домашним сацебели и красным луком.', '300 г', 790],
    ['Черноморская барабуля', 'Мелкую рыбу жарим целиком и подаём с лимоном и чесночным соусом.', '250 г', 850],
    ['Форель на углях', 'Целая форель с эстрагоном, печёным лимоном и пряным маслом.', '350 г', 1150]
  ],
  drinks: [
    ['Саперави', 'Красное сухое из Кахетии с нотами спелой вишни и ежевики.', '150 мл', 520],
    ['Цинандали', 'Белое сухое с ароматом груши, цитрусов и полевых цветов.', '150 мл', 490],
    ['Домашний тархун', 'Лимонад из свежего эстрагона с соком лайма и колотым льдом.', '400 мл', 340],
    ['Гранатовый лимонад', 'Гранатовый сок, мята, апельсин и газированная вода.', '400 мл', 380]
  ]
};

const tabs = $$('[role=tab]');
const dishes = $('#dishes');
function showMenu(tab) {
  for (const item of tabs) {
    item.setAttribute('aria-selected', item === tab);
    item.tabIndex = item === tab ? 0 : -1;
  }
  dishes.setAttribute('aria-labelledby', tab.id);
  dishes.replaceChildren(...menu[tab.id].map(([name, description, weight, price]) => {
    const card = document.createElement('article');
    card.className = 'dish';
    card.innerHTML = '<h3></h3><strong></strong><p></p><small></small>';
    card.querySelector('h3').textContent = name;
    card.querySelector('strong').textContent = price + ' ₽';
    card.querySelector('p').textContent = description;
    card.querySelector('small').textContent = weight;
    return card;
  }));
}
tabs.forEach((tab, i) => {
  tab.onclick = () => showMenu(tab);
  tab.onkeydown = event => {
    const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    const next = tabs[(keys[event.key] + tabs.length) % tabs.length];
    showMenu(next);
    next.focus();
  };
});
showMenu(tabs[0]);

const viewer = $('#viewer');
const photos = $$('.gallery img');
let currentPhoto = 0;
function viewPhoto(index) {
  currentPhoto = (index + photos.length) % photos.length;
  const photo = photos[currentPhoto];
  $('#viewer img').src = photo.getAttribute('src');
  $('#viewer figcaption').textContent = photo.alt;
}
photos.forEach((photo, i) => {
  const button = photo.closest('button');
  button.insertAdjacentHTML('beforeend', '<svg class="icon" aria-hidden="true"><use href="#zoom"/></svg>');
  button.onclick = () => {
    viewPhoto(i);
    viewer.showModal();
  };
});
bindSlider(viewer, step => viewPhoto(currentPhoto + step));
$$('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
});

// Время бронирования всегда местное для Анапы.
const form = $('#reservation');
const guest = $('#guest');
const phone = $('#phone');
const date = $('#date');
const time = $('#time');
const guests = $('#guests');
const localClock = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});

for (let n = 1; n <= 12; n++) {
  const noun = n === 1 ? 'гость' : n < 5 ? 'гостя' : 'гостей';
  guests.add(new Option(n + ' ' + noun, String(n), n === 2, n === 2));
}
for (let m = 11 * 60; m < 23 * 60; m += 30) {
  const value = Math.floor(m / 60) + (m % 60 ? ':30' : ':00');
  time.add(new Option(value, value));
}

function updateSlots() {
  const parts = localClock.formatToParts(new Date());
  const { year, month, day, hour, minute } = Object.fromEntries(parts.map(part => [part.type, part.value]));
  const today = [year, month, day].join('-');
  const now = hour + ':' + minute;
  date.min = today;
  for (const slot of time.options) {
    slot.disabled = !!slot.value && date.value === today && slot.value <= now;
  }
  if (time.selectedOptions[0]?.disabled) time.value = '';
  date.setCustomValidity(time.lastElementChild.disabled ? 'На сегодня время закончилось. Выберите другую дату.' : '');
}

date.addEventListener('input', updateSlots);
time.addEventListener('focus', updateSlots);
guest.oninput = () => guest.setCustomValidity(guest.value.trim() ? '' : 'Введите имя.');
phone.oninput = () => {
  const valid = /^\+?[\d ()-]+$/.test(phone.value.trim()) && /^\d{10,15}$/.test(phone.value.replace(/\D/g, ''));
  phone.setCustomValidity(valid ? '' : 'Введите телефон с кодом города или оператора, от 10 до 15 цифр.');
};

form.addEventListener('submit', event => {
  event.preventDefault();
  updateSlots();
  guest.oninput();
  phone.oninput();
  if (!form.reportValidity()) return;

  const day = new Date(date.value + 'T12:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  $('#details').textContent = guest.value.trim() + ', ' + day + ' в ' + time.value + ' · ' + guests.selectedOptions[0].textContent;
  $('#confirmation').showModal();
  form.reset();
  updateSlots();
});
updateSlots();
form.querySelector('button').disabled = false;

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.replace('pending', 'visible');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px 50px' });
  $$('.reveal').forEach(block => {
    block.classList.add('pending');
    observer.observe(block);
  });
}
