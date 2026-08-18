(function () {
  'use strict';

  var app = document.getElementById('app');
  var btnMenu = document.getElementById('btnMenu');
  var scrim = document.getElementById('scrim');

  function alternarMenu(abrir) {
    app.classList.toggle('is-open', abrir);
    scrim.hidden = !abrir;
    btnMenu.setAttribute('aria-expanded', String(abrir));
    btnMenu.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
  }

  btnMenu.addEventListener('click', function () {
    alternarMenu(!app.classList.contains('is-open'));
  });
  scrim.addEventListener('click', function () { alternarMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') alternarMenu(false);
  });

  // Al navegar en móvil, el panel se cierra solo
  document.querySelectorAll('.nav__item').forEach(function (item) {
    item.addEventListener('click', function () {
      document.querySelectorAll('.nav__item').forEach(function (n) { n.classList.remove('is-active'); });
      item.classList.add('is-active');
      var titulo = document.querySelector('.topbar__title');
      if (titulo) titulo.textContent = item.textContent.trim();
      if (window.matchMedia('(max-width:900px)').matches) alternarMenu(false);
    });
  });
})();