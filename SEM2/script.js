/* =============================================================
   AnalyticsPro — Lógica de interfaz
   El layout es 100% CSS/Flexbox. El JS solo aporta:
   1) Dibujo del gráfico de líneas
   2) Navegación de los carruseles con scroll snap
   3) Menú lateral en pantallas pequeñas
   ============================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     1. GRÁFICO DE LÍNEAS
     Se dibuja en un SVG con viewBox fijo (600x240) y
     preserveAspectRatio="none": el CSS lo estira al ancho del
     flex item, así que el gráfico es responsive sin recalcular.
     --------------------------------------------------------- */
  var DATOS = {
    max: 6000,
    series: [
      { nombre: 'Sesiones', color: '#5b3ce0', valores: [2800, 3400, 2750, 4250, 3550, 4600, 5250] },
      { nombre: 'Usuarios', color: '#3b82f6', valores: [900, 1650, 1200, 2150, 1500, 2350, 3000] }
    ]
  };

  function dibujarGrafico() {
    var svg = document.getElementById('chart');
    if (!svg) return;

    var W = 600, H = 240, PAD = 6;
    var ns = 'http://www.w3.org/2000/svg';
    svg.textContent = '';

    function crear(tag, attrs) {
      var el = document.createElementNS(ns, tag);
      for (var k in attrs) el.setAttribute(k, attrs[k]);
      return el;
    }

    // Líneas guía horizontales (4 niveles: 0, 2k, 4k, 6k)
    for (var i = 0; i < 4; i++) {
      var y = PAD + (H - PAD * 2) * (i / 3);
      svg.appendChild(crear('line', {
        x1: 0, y1: y, x2: W, y2: y,
        stroke: '#eef0f7', 'stroke-width': 1,
        'vector-effect': 'non-scaling-stroke'
      }));
    }

    var puntosX = function (idx, total) {
      return (W / (total - 1)) * idx;
    };
    var puntoY = function (valor) {
      return H - PAD - ((valor / DATOS.max) * (H - PAD * 2));
    };

    DATOS.series.forEach(function (serie) {
      var n = serie.valores.length;
      var d = serie.valores.map(function (v, i) {
        return (i === 0 ? 'M' : 'L') + puntosX(i, n).toFixed(1) + ' ' + puntoY(v).toFixed(1);
      }).join(' ');

      // Trazo
      svg.appendChild(crear('path', {
        d: d, fill: 'none', stroke: serie.color,
        'stroke-width': 2.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        'vector-effect': 'non-scaling-stroke'
      }));

      // Marcadores. Se usa <circle> con vector-effect para que
      // no se deformen al estirarse el viewBox.
      serie.valores.forEach(function (v, i) {
        var c = crear('circle', {
          cx: puntosX(i, n), cy: puntoY(v), r: 4,
          fill: '#fff', stroke: serie.color, 'stroke-width': 2.5,
          'vector-effect': 'non-scaling-stroke'
        });
        c.style.transform = 'none';
        svg.appendChild(c);

        var titulo = document.createElementNS(ns, 'title');
        titulo.textContent = serie.nombre + ': ' + v.toLocaleString('es-PE');
        c.appendChild(titulo);
      });
    });
  }

  /* ---------------------------------------------------------
     2. CARRUSELES CON SCROLL SNAP
     Las flechas hacen scrollBy de un "paso" = ancho de la
     primera card + gap. El navegador aplica el snap por sí solo.
     --------------------------------------------------------- */
  function pasoDe(track) {
    var card = track.querySelector('li');
    if (!card) return track.clientWidth;
    var gap = parseFloat(getComputedStyle(track).columnGap || '0') || 0;
    return card.getBoundingClientRect().width + gap;
  }

  document.querySelectorAll('[data-scroll]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var track = document.getElementById(btn.dataset.target);
      if (!track) return;
      var dir = btn.dataset.scroll === 'next' ? 1 : -1;
      track.scrollBy({ left: pasoDe(track) * dir, behavior: 'smooth' });
    });
  });

  // Estado de las flechas (deshabilitadas en los extremos)
  function actualizarFlechas(track) {
    var max = track.scrollWidth - track.clientWidth - 1;
    document.querySelectorAll('[data-target="' + track.id + '"]').forEach(function (btn) {
      var esNext = btn.dataset.scroll === 'next';
      btn.disabled = esNext ? track.scrollLeft >= max : track.scrollLeft <= 0;
    });
  }

  /* Puntos de paginación: uno por card visible */
  function construirDots(track) {
    var lista = document.querySelector('[data-dots-for="' + track.id + '"]');
    if (!lista) return null;
    lista.textContent = '';
    var total = track.querySelectorAll('li').length;
    for (var i = 0; i < total; i++) lista.appendChild(document.createElement('li'));
    return lista;
  }

  function actualizarDots(track, lista) {
    if (!lista) return;
    var idx = Math.round(track.scrollLeft / pasoDe(track));
    Array.prototype.forEach.call(lista.children, function (li, i) {
      li.classList.toggle('is-active', i === idx);
    });
  }

  var barra = document.getElementById('galleryProgress');
  function actualizarProgreso(track) {
    if (!barra || track.id !== 'productsTrack') return;
    var max = track.scrollWidth - track.clientWidth;
    var visible = track.clientWidth / track.scrollWidth * 100;
    var avance = max > 0 ? track.scrollLeft / max : 0;
    barra.style.width = Math.max(visible, 10) + '%';
    barra.style.marginLeft = (avance * (100 - Math.max(visible, 10))) + '%';
  }

  document.querySelectorAll('.track').forEach(function (track) {
    var dots = construirDots(track);

    function sincronizar() {
      actualizarFlechas(track);
      actualizarDots(track, dots);
      actualizarProgreso(track);
    }

    track.addEventListener('scroll', sincronizar, { passive: true });
    window.addEventListener('resize', sincronizar);
    sincronizar();

    // Navegación con teclado dentro del carrusel
    track.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      track.scrollBy({ left: pasoDe(track) * (e.key === 'ArrowRight' ? 1 : -1), behavior: 'smooth' });
    });
  });

  /* ---------------------------------------------------------
     3. MENÚ LATERAL (tablet y móvil)
     --------------------------------------------------------- */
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

  /* Arranque */
  dibujarGrafico();
})();