const find = selector => document.querySelector(selector);

const root = document.documentElement;
const theme = find('#theme');
const artwork = [...document.querySelectorAll('img[data-night]')];
artwork.forEach(img => img.dataset.day = img.getAttribute('src'));

function setTheme(night) {
  root.classList.toggle('night', night);
  theme.setAttribute('aria-pressed', night);
  theme.title = night ? 'Switch to day mode' : 'Switch to night mode';
  find('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--paper').trim();
  artwork.forEach(img => {
    const src = night ? img.dataset.night : img.dataset.day;
    if (img.getAttribute('src') !== src) img.src = src;
  });
}
setTheme(root.classList.contains('night'));
theme.hidden = false;
theme.onclick = () => {
  const night = !root.classList.contains('night');
  try {
    localStorage.setItem('portfolio-theme', night ? 'night' : 'day');
  } catch {}
  if (document.startViewTransition && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    document.startViewTransition(() => {
      setTheme(night);
      return Promise.allSettled(artwork.map(img => img.decode()));
    });
  } else {
    setTheme(night);
  }
};

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'America/Argentina/Buenos_Aires', hour: '2-digit', minute: '2-digit'
});
function updateClock() {
  find('#local-time').textContent = clock.format(new Date()) + ' ART';
}
updateClock();
setInterval(updateClock, 15000);
find('#year').textContent = new Date().getFullYear();

const menu = find('.menu');
function setMenu(open) {
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
find('nav').addEventListener('focusout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) setMenu(false);
});

const more = find('#more');
const other = find('#other-work');
other.hidden = true;
more.hidden = false;
more.onclick = () => {
  other.hidden = !other.hidden;
  more.setAttribute('aria-expanded', !other.hidden);
  find('#more span').textContent = other.hidden ? 'View all projects' : 'Show fewer';
  if (!other.hidden) {
    other.focus({preventScroll: true});
    other.scrollIntoView({block: 'start'});
  }
};

const slides = [...document.querySelectorAll('figure')];
let current = 0;
function showQuote(index) {
  current = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => slide.hidden = i !== current);
  find('#counter').textContent = (current + 1) + ' / ' + slides.length;
}
showQuote(0);
find('#controls').hidden = false;
find('#controls button:first-child').onclick = () => showQuote(current - 1);
find('#controls button:last-child').onclick = () => showQuote(current + 1);

const copy = find('#copy');
copy.hidden = !navigator.clipboard;
let timeout;
copy.onclick = async () => {
  const result = find('#result');
  try {
    await navigator.clipboard.writeText(find('.email a').textContent);
    result.textContent = 'Copied!';
  } catch {
    result.textContent = 'Select the address to copy it manually.';
  }
  clearTimeout(timeout);
  timeout = setTimeout(() => result.textContent = '', 3000);
};
