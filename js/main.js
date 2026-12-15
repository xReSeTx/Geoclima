/* =========================================================
   main.js · Lógica principal de GeoClima
   - Carga los países desde la API (async/await + try...catch)
   - Buscador y filtros en tiempo real
   - Dibuja las tarjetas, el panel de detalle y la tabla
   - Pide el tiempo de la capital seleccionada
   ========================================================= */

// Regiones del Banco Mundial (código → nombre corto en español)
const NOMBRES_REGION = {
  EAS: 'Asia oriental y Pacífico',
  ECS: 'Europa y Asia central',
  LCN: 'América Latina y Caribe',
  MEA: 'Oriente Medio y Norte de África',
  NAC: 'América del Norte',
  SAS: 'Asia meridional',
  SSF: 'África subsahariana'
};

const formatoNumero = new Intl.NumberFormat('es-ES');

// Estado de la aplicación
let paises = [];
let peticionTiempoActual = 0; // evita mostrar el tiempo de un país anterior si se hace clic rápido

// Referencias al DOM
const lista = document.getElementById('lista-paises');
const estado = document.getElementById('estado-paises');
const buscador = document.getElementById('buscador');
const filtroRegion = document.getElementById('filtro-region');
const selectorOrden = document.getElementById('orden');

/* ---------- Utilidades ---------- */

/** Pasa a minúsculas y quita las tildes: "Japón" → "japon". */
function normalizarTexto(texto) {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Convierte un país de la API en un objeto más cómodo de usar. */
function adaptarPais(pais) {
  const capital = pais.capitalCity || 'Sin capital';
  const tieneCoordenadas = pais.latitude !== '' && pais.longitude !== '';

  return {
    nombre: pais.name,
    capital,
    codigo: pais.iso2Code,
    region: pais.region.id,
    regionES: NOMBRES_REGION[pais.region.id] ?? pais.region.value.trim(),
    ingresos: pais.incomeLevel.value.trim(),
    poblacion: pais.poblacion?.valor ?? 0, // 0 = sin datos
    anioPoblacion: pais.poblacion?.anio ?? '',
    bandera: urlBandera(pais.iso2Code),
    // En el Banco Mundial, latitud y longitud son las de la capital
    coordenadas: tieneCoordenadas ? [Number(pais.latitude), Number(pais.longitude)] : null,
    textoBusqueda: normalizarTexto(`${pais.name} ${capital}`)
  };
}

/** Texto de población, o "Sin datos" si la API no la tiene. */
function textoPoblacion(pais) {
  return pais.poblacion > 0 ? `${formatoNumero.format(pais.poblacion)} hab.` : 'Sin datos';
}

/** Si una bandera no existe en el CDN, se muestra el logo en su lugar. */
function banderaDeRespaldo(imagen) {
  imagen.addEventListener('error', () => { imagen.src = 'assets/logo.svg'; }, { once: true });
}

function mostrarEstado(texto, tipo = 'normal') {
  estado.textContent = texto;
  estado.classList.toggle('estado--error', tipo === 'error');
  estado.classList.toggle('cargando', tipo === 'cargando');
}

/* ---------- 1. Carga de países (API externa) ---------- */
async function cargarPaises() {
  mostrarEstado('Cargando países…', 'cargando');

  try {
    const datos = await obtenerPaises();
    paises = datos.map(adaptarPais);

    document.getElementById('cifra-paises').textContent = paises.length;
    pintarTablaContinentes();
    aplicarFiltros();
  } catch (error) {
    console.error('Error al cargar los países:', error);
    mostrarEstado('No se han podido cargar los países. Comprueba tu conexión a Internet.', 'error');

    // Botón para reintentar
    const reintentar = document.createElement('button');
    reintentar.type = 'button';
    reintentar.className = 'boton';
    reintentar.textContent = 'Reintentar';
    reintentar.addEventListener('click', cargarPaises);
    estado.append(reintentar);

    document.getElementById('tabla-continentes').innerHTML =
      '<tr><td colspan="4">No hay datos disponibles.</td></tr>';
  }
}

/* ---------- 2. Buscador y filtros en tiempo real ---------- */
function aplicarFiltros() {
  const texto = normalizarTexto(buscador.value);
  const region = filtroRegion.value;
  const [campo, sentido] = selectorOrden.value.split('-');

  const resultado = paises
    .filter((p) => region === 'todas' || p.region === region)
    .filter((p) => p.textoBusqueda.includes(texto))
    .sort((a, b) => {
      const comparacion = campo === 'nombre'
        ? a.nombre.localeCompare(b.nombre, 'es')
        : a.poblacion - b.poblacion;
      return sentido === 'asc' ? comparacion : -comparacion;
    });

  pintarTarjetas(resultado);
  mostrarEstado(`Mostrando ${resultado.length} de ${paises.length} países y territorios.`);
}

/* ---------- 3. Dibujar las tarjetas ---------- */
function crearTarjeta(pais) {
  const item = document.createElement('li');
  const tarjeta = document.createElement('article');
  tarjeta.className = 'tarjeta';

  const bandera = document.createElement('img');
  bandera.className = 'tarjeta__bandera';
  banderaDeRespaldo(bandera);
  bandera.src = pais.bandera;
  bandera.alt = `Bandera de ${pais.nombre}`;
  bandera.loading = 'lazy';

  const titulo = document.createElement('h3');
  titulo.textContent = pais.nombre;

  const info = document.createElement('p');
  info.className = 'tarjeta__info';
  info.textContent = `${pais.capital} · ${pais.regionES} · ${textoPoblacion(pais)}`;

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'boton';
  boton.textContent = 'Ver tiempo';
  boton.setAttribute('aria-label', `Ver detalle y tiempo de ${pais.nombre}`);
  boton.addEventListener('click', () => {
    document.querySelectorAll('.tarjeta.seleccionada').forEach((t) => t.classList.remove('seleccionada'));
    tarjeta.classList.add('seleccionada');
    mostrarDetalle(pais);
  });

  tarjeta.append(bandera, titulo, info, boton);
  item.append(tarjeta);
  return item;
}

function pintarTarjetas(listaPaises) {
  lista.replaceChildren(); // vacía la lista sin recargar la página

  if (listaPaises.length === 0) {
    const vacio = document.createElement('li');
    vacio.className = 'sin-resultados';
    vacio.textContent = 'No hay países que coincidan con tu búsqueda. Prueba con otro nombre o continente.';
    lista.append(vacio);
    return;
  }

  // DocumentFragment: se añaden todas las tarjetas al DOM de una sola vez
  const fragmento = document.createDocumentFragment();
  listaPaises.forEach((pais) => fragmento.append(crearTarjeta(pais)));
  lista.append(fragmento);
}

/* ---------- 4. Panel de detalle + tiempo ---------- */
function mostrarDetalle(pais) {
  document.getElementById('detalle-titulo').textContent = pais.nombre;
  const bandera = document.getElementById('detalle-bandera');
  banderaDeRespaldo(bandera);
  bandera.src = pais.bandera;
  bandera.alt = `Bandera de ${pais.nombre}`;
  document.getElementById('detalle-capital').textContent = pais.capital;
  document.getElementById('detalle-region').textContent = pais.regionES;
  document.getElementById('detalle-poblacion').textContent =
    pais.poblacion > 0 ? `${textoPoblacion(pais)} (${pais.anioPoblacion})` : 'Sin datos';
  document.getElementById('detalle-ingresos').textContent = pais.ingresos;
  document.getElementById('detalle-codigo').textContent = pais.codigo;

  abrirDetalle();

  // En móvil el panel queda debajo de las tarjetas: lo llevamos a la vista
  if (window.matchMedia('(max-width: 63.99rem)').matches) {
    document.getElementById('detalle').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  cargarTiempo(pais);
}

async function cargarTiempo(pais) {
  const contenedor = document.getElementById('tiempo');
  const idPeticion = ++peticionTiempoActual;

  if (!pais.coordenadas) {
    contenedor.innerHTML = '<p class="tiempo__estado">No hay coordenadas disponibles para este lugar.</p>';
    return;
  }

  contenedor.innerHTML = '<p class="tiempo__estado cargando">Consultando el tiempo…</p>';

  try {
    const [latitud, longitud] = pais.coordenadas;
    const datos = await obtenerTiempo(latitud, longitud);

    if (idPeticion !== peticionTiempoActual) return; // el usuario ya eligió otro país

    pintarTiempo(contenedor, pais, datos.current);
  } catch (error) {
    if (idPeticion !== peticionTiempoActual) return;
    console.error('Error al cargar el tiempo:', error);
    contenedor.innerHTML = '<p class="tiempo__estado tiempo__estado--error">No se ha podido obtener el tiempo. Inténtalo de nuevo más tarde.</p>';
  }
}

function pintarTiempo(contenedor, pais, actual) {
  const { texto, icono } = describirTiempo(actual.weather_code, actual.is_day === 1);
  const hora = actual.time.slice(11, 16); // hora local del lugar, formato "HH:MM"

  const titulo = document.createElement('h4');
  titulo.textContent = `Tiempo ahora en ${pais.capital}`;

  const principal = document.createElement('p');
  principal.className = 'tiempo__principal';
  principal.innerHTML = `
    <span class="tiempo__icono" aria-hidden="true">${icono}</span>
    <span><span class="tiempo__temp">${Math.round(actual.temperature_2m)} °C</span><br>${texto}</span>`;

  const detalles = document.createElement('ul');
  detalles.className = 'tiempo__lista';
  detalles.innerHTML = `
    <li>Sensación: ${Math.round(actual.apparent_temperature)} °C</li>
    <li>Humedad: ${actual.relative_humidity_2m} %</li>
    <li>Viento: ${Math.round(actual.wind_speed_10m)} km/h</li>
    <li>Hora local: ${hora}</li>`;

  contenedor.replaceChildren(titulo, principal, detalles);
}

/* ---------- 5. Tabla de continentes (datos calculados) ---------- */
function pintarTablaContinentes() {
  const resumen = {};

  paises.forEach((pais) => {
    if (!resumen[pais.region]) {
      resumen[pais.region] = { cantidad: 0, poblacion: 0, masPoblado: pais };
    }
    const r = resumen[pais.region];
    r.cantidad += 1;
    r.poblacion += pais.poblacion;
    if (pais.poblacion > r.masPoblado.poblacion) r.masPoblado = pais;
  });

  const filas = Object.entries(resumen)
    .sort((a, b) => b[1].poblacion - a[1].poblacion)
    .map(([region, datos]) => {
      const fila = document.createElement('tr');
      const celdas = [
        [NOMBRES_REGION[region] ?? region, ''],
        [datos.cantidad, 'numero'],
        [formatoNumero.format(datos.poblacion), 'numero'],
        [datos.masPoblado.nombre, '']
      ];
      celdas.forEach(([valor, clase], indice) => {
        const celda = document.createElement(indice === 0 ? 'th' : 'td');
        if (indice === 0) celda.scope = 'row';
        if (clase) celda.className = clase;
        celda.textContent = valor;
        fila.append(celda);
      });
      return fila;
    });

  document.getElementById('tabla-continentes').replaceChildren(...filas);
}

/* ---------- Inicio de la aplicación ---------- */
function iniciar() {
  iniciarTema();
  iniciarTamanoFuente();
  iniciarMenu();
  iniciarNavegacionActiva();
  iniciarDetalle();
  iniciarFormulario();

  // Eventos del buscador y filtros: se actualiza mientras se escribe
  buscador.addEventListener('input', aplicarFiltros);
  filtroRegion.addEventListener('change', aplicarFiltros);
  selectorOrden.addEventListener('change', aplicarFiltros);
  document.getElementById('form-filtros').addEventListener('submit', (e) => e.preventDefault());

  cargarPaises();
}

iniciar();
