const gallery = document.querySelector('.gallery');
const works = gallery.querySelector('.works');
const slides = Array.from(works.querySelectorAll('img'));
const controls = gallery.querySelector('.gallery-controls');
const rail = gallery.querySelector('.thumbnails');
const status = gallery.querySelector('#gallery-status');
let active = 0;
let touchStart;

const thumbnails = slides.map((slide, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'thumbnail';
  button.setAttribute('aria-label', `第 ${index + 1} 张，${slide.alt}`);
  button.setAttribute('aria-controls', works.id);
  button.tabIndex = -1;

  const image = new Image(240, 135);
  image.alt = '';
  image.loading = 'lazy';
  image.decoding = 'async';
  image.src = slide.getAttribute('src').replace(/\/([^/]+)-1920\.webp$/, '/thumbnails/$1.webp');
  button.append(image);
  button.addEventListener('click', () => showSlide(index));
  rail.append(button);

  slide.hidden = index !== 0;
  return button;
});

function wrap(index) {
  return (index + slides.length) % slides.length;
}

function showSlide(index) {
  const next = wrap(index);
  const moveFocus = thumbnails[active] === document.activeElement && next !== active;
  slides[active].hidden = true;
  thumbnails[active].removeAttribute('aria-current');
  thumbnails[active].tabIndex = -1;

  active = next;
  const slide = slides[active];
  const thumbnail = thumbnails[active];
  slide.loading = 'eager';
  slide.hidden = false;
  thumbnail.setAttribute('aria-current', 'true');
  thumbnail.tabIndex = 0;
  status.textContent = `第 ${active + 1} 张，共 ${slides.length} 张。${slide.alt}`;

  if (moveFocus) thumbnail.focus({ preventScroll: true });
  thumbnail.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  slides[wrap(active - 1)].loading = 'eager';
  slides[wrap(active + 1)].loading = 'eager';
}

gallery.querySelector('.gallery-prev').addEventListener('click', () => showSlide(active - 1));
gallery.querySelector('.gallery-next').addEventListener('click', () => showSlide(active + 1));

document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

  event.preventDefault();
  showSlide(active + (event.key === 'ArrowLeft' ? -1 : 1));
});

works.addEventListener('touchstart', (event) => {
  touchStart = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });

works.addEventListener('touchcancel', () => { touchStart = null; });

works.addEventListener('touchend', (event) => {
  const start = touchStart;
  touchStart = null;
  if (!start || event.touches.length) return;

  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  const dy = end.clientY - start.clientY;
  if (Math.abs(dx) >= 42 && Math.abs(dx) > 1.4 * Math.abs(dy)) {
    showSlide(active + (dx < 0 ? 1 : -1));
  }
}, { passive: true });

gallery.classList.add('is-ready');
controls.hidden = false;
showSlide(0);
