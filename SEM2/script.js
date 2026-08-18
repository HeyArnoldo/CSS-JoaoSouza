lucide.createIcons();

const app = document.getElementById('app');
const sidebar = document.getElementById('sidebar');
const btnMenu = document.getElementById('btnMenu');
const btnCerrar = document.getElementById('btnCerrar');
const scrim = document.getElementById('scrim');
const movil = window.matchMedia('(max-width:900px)');

function alternarMenu(abrir) {
  app.classList.toggle('is-open', abrir);
  btnMenu.setAttribute('aria-expanded', String(abrir));
  btnMenu.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
  if (abrir) sidebar.querySelector('.nav__item').focus();
}

btnMenu.addEventListener('click', () => alternarMenu(!app.classList.contains('is-open')));
btnCerrar.addEventListener('click', () => alternarMenu(false));
scrim.addEventListener('click', () => alternarMenu(false));

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') alternarMenu(false);
});

movil.addEventListener('change', (e) => {
  if (!e.matches) alternarMenu(false);
});

document.querySelectorAll('.nav__item').forEach((item) => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelector('.nav__item.is-active').classList.remove('is-active');
    item.classList.add('is-active');
    document.querySelector('.topbar__title').textContent = item.querySelector('span').textContent;
    if (movil.matches) alternarMenu(false);
  });
});
