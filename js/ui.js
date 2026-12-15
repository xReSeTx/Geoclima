/* =========================================================
   ui.js · Controles de la interfaz
   - Modo oscuro / claro
   - Tamaño de letra (A− / A+)
   - Menú hamburguesa colapsable
   - Indicador de la sección activa en el menú
   - Panel de detalle (minimizar / cerrar)
   ========================================================= */

const raiz = document.documentElement;

/* ---------- Modo oscuro / claro ---------- */
function aplicarTema(tema) {
  const botonTema = document.getElementById('btn-tema');
  const iconoTema = document.getElementById('icono-tema');
  const esOscuro = tema === 'oscuro';

  if (esOscuro) {
    raiz.dataset.tema = 'oscuro';
  } else {
    delete raiz.dataset.tema;
  }

  iconoTema.textContent = esOscuro ? '☀️' : '🌙';
  botonTema.setAttribute('aria-pressed', String(esOscuro));
  botonTema.setAttribute('aria-label', esOscuro ? 'Activar modo claro' : 'Activar modo oscuro');
}

function iniciarTema() {
  const guardado = localStorage.getItem('geoclima-tema');
  const prefiereOscuro = window.matchMedia('(prefers-color-scheme: dark)').matches;
  aplicarTema(guardado ?? (prefiereOscuro ? 'oscuro' : 'claro'));

  document.getElementById('btn-tema').addEventListener('click', () => {
    const nuevo = raiz.dataset.tema === 'oscuro' ? 'claro' : 'oscuro';
    aplicarTema(nuevo);
    localStorage.setItem('geoclima-tema', nuevo);
  });
}

/* ---------- Tamaño de letra ---------- */
const ESCALA_MIN = 0.875;
const ESCALA_MAX = 1.25;
const PASO_ESCALA = 0.125;

function aplicarEscala(escala) {
  raiz.style.setProperty('--escala', escala);
  // Se desactivan los botones cuando se llega al límite (acción no permitida)
  document.getElementById('btn-fuente-menos').disabled = escala <= ESCALA_MIN;
  document.getElementById('btn-fuente-mas').disabled = escala >= ESCALA_MAX;
}

function iniciarTamanoFuente() {
  let escala = Number(localStorage.getItem('geoclima-escala')) || 1;
  aplicarEscala(escala);

  const cambiar = (delta) => {
    escala = Math.min(ESCALA_MAX, Math.max(ESCALA_MIN, escala + delta));
    aplicarEscala(escala);
    localStorage.setItem('geoclima-escala', escala);
  };

  document.getElementById('btn-fuente-menos').addEventListener('click', () => cambiar(-PASO_ESCALA));
  document.getElementById('btn-fuente-mas').addEventListener('click', () => cambiar(PASO_ESCALA));
}

/* ---------- Menú hamburguesa (colapsar / desplegar) ---------- */
function iniciarMenu() {
  const cabecera = document.getElementById('cabecera');
  const botonMenu = document.getElementById('btn-menu');

  const ponerMenu = (abierto) => {
    cabecera.classList.toggle('menu-abierto', abierto);
    botonMenu.setAttribute('aria-expanded', String(abierto));
    botonMenu.setAttribute('aria-label', abierto ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
  };

  botonMenu.addEventListener('click', () => {
    ponerMenu(!cabecera.classList.contains('menu-abierto'));
  });

  // Al elegir una sección en móvil, el menú se vuelve a cerrar
  document.querySelectorAll('.navegacion__enlace').forEach((enlace) => {
    enlace.addEventListener('click', () => ponerMenu(false));
  });

  // La tecla Escape también cierra el menú
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') ponerMenu(false);
  });
}

/* ---------- Sección activa en el menú ---------- */
function marcarEnlaceActivo(idSeccion) {
  document.querySelectorAll('.navegacion__enlace').forEach((enlace) => {
    const activo = enlace.getAttribute('href') === `#${idSeccion}`;
    enlace.classList.toggle('activo', activo);
    if (activo) {
      enlace.setAttribute('aria-current', 'location');
    } else {
      enlace.removeAttribute('aria-current');
    }
  });
}

function iniciarNavegacionActiva() {
  const secciones = document.querySelectorAll('main section[id]');

  // Se considera activa la sección que cruza la franja central de la pantalla
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) marcarEnlaceActivo(entrada.target.id);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  secciones.forEach((seccion) => observador.observe(seccion));
  marcarEnlaceActivo('inicio');
}

/* ---------- Panel de detalle ---------- */
function abrirDetalle() {
  const detalle = document.getElementById('detalle');
  detalle.hidden = false;
  ponerDetalleColapsado(false);
  document.querySelector('.explorar__contenido').classList.add('con-detalle');
}

function cerrarDetalle() {
  document.getElementById('detalle').hidden = true;
  document.querySelector('.explorar__contenido').classList.remove('con-detalle');
  document.querySelectorAll('.tarjeta.seleccionada').forEach((t) => t.classList.remove('seleccionada'));
}

function ponerDetalleColapsado(colapsado) {
  const detalle = document.getElementById('detalle');
  const boton = document.getElementById('btn-colapsar-detalle');

  detalle.classList.toggle('colapsado', colapsado);
  boton.setAttribute('aria-expanded', String(!colapsado));
  boton.setAttribute('aria-label', colapsado ? 'Desplegar panel de detalle' : 'Minimizar panel de detalle');
  boton.querySelector('span').textContent = colapsado ? '▼' : '▲';
}

function iniciarDetalle() {
  document.getElementById('btn-colapsar-detalle').addEventListener('click', () => {
    const colapsado = document.getElementById('detalle').classList.contains('colapsado');
    ponerDetalleColapsado(!colapsado);
  });

  document.getElementById('btn-cerrar-detalle').addEventListener('click', cerrarDetalle);
}
