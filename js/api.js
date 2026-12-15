/* =========================================================
   api.js · Comunicación con las APIs externas
   - API del Banco Mundial: países (nombre en español, capital,
     coordenadas, región, nivel de ingresos) y población
     (https://datahelpdesk.worldbank.org/knowledgebase/articles/889392)
   - Open-Meteo: tiempo actual por coordenadas (https://open-meteo.com)
   - FlagCDN: imágenes de las banderas (https://flagcdn.com)
   Ninguna necesita clave (API key).
   ========================================================= */

// "/es/" pide los nombres en español; per_page=400 trae todos los países en una sola página
const URL_PAISES = 'https://api.worldbank.org/v2/es/country?format=json&per_page=400';

// Indicador SP.POP.TOTL = población total; mrnev=1 = el dato más reciente disponible
const URL_POBLACION =
  'https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&mrnev=1&per_page=400';

const URL_TIEMPO = 'https://api.open-meteo.com/v1/forecast';

/** URL de la bandera de un país a partir de su código ISO de 2 letras. */
function urlBandera(codigoIso2) {
  return `https://flagcdn.com/${codigoIso2.toLowerCase()}.svg`;
}

/**
 * Hace una petición GET y devuelve el JSON.
 * Si el servidor responde con un error (404, 500…) lanza una excepción
 * para que la capture el bloque try...catch de quien la llama.
 */
async function pedirJSON(url) {
  const respuesta = await fetch(url);

  if (!respuesta.ok) {
    throw new Error(`El servidor respondió con el código ${respuesta.status}`);
  }

  return respuesta.json();
}

/**
 * La API del Banco Mundial responde con [información de página, lista de datos].
 * Si algo va mal devuelve un mensaje en lugar de la lista: lo tratamos como error.
 */
async function pedirListaBancoMundial(url) {
  const datos = await pedirJSON(url);

  if (!Array.isArray(datos) || !Array.isArray(datos[1])) {
    throw new Error('La respuesta del Banco Mundial no tiene el formato esperado');
  }

  return datos[1];
}

/**
 * Devuelve los países con su población.
 * Las dos peticiones se lanzan a la vez con Promise.all.
 */
async function obtenerPaises() {
  const [paises, poblaciones] = await Promise.all([
    pedirListaBancoMundial(URL_PAISES),
    pedirListaBancoMundial(URL_POBLACION)
  ]);

  // Tabla rápida: código ISO3 → { valor, año }
  const poblacionPorCodigo = {};
  poblaciones.forEach((dato) => {
    poblacionPorCodigo[dato.countryiso3code] = { valor: dato.value, anio: dato.date };
  });

  return paises
    .filter((pais) => pais.region.id !== 'NA') // quitamos los agregados ("Mundo", "Zona euro"…)
    .map((pais) => ({ ...pais, poblacion: poblacionPorCodigo[pais.id] ?? null }));
}

/** Devuelve el tiempo actual en unas coordenadas. */
async function obtenerTiempo(latitud, longitud) {
  const parametros = new URLSearchParams({
    latitude: latitud,
    longitude: longitud,
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day',
    timezone: 'auto'
  });

  return pedirJSON(`${URL_TIEMPO}?${parametros}`);
}

/**
 * Traduce el código meteorológico WMO que devuelve Open-Meteo
 * a un texto en español y un emoji.
 */
function describirTiempo(codigo, esDeDia = true) {
  const sol = esDeDia ? '☀️' : '🌙';
  const tabla = {
    0: ['Despejado', sol],
    1: ['Mayormente despejado', esDeDia ? '🌤️' : '🌙'],
    2: ['Parcialmente nublado', '⛅'],
    3: ['Nublado', '☁️'],
    45: ['Niebla', '🌫️'],
    48: ['Niebla con escarcha', '🌫️'],
    51: ['Llovizna débil', '🌦️'],
    53: ['Llovizna', '🌦️'],
    55: ['Llovizna intensa', '🌧️'],
    56: ['Llovizna helada', '🌧️'],
    57: ['Llovizna helada intensa', '🌧️'],
    61: ['Lluvia débil', '🌦️'],
    63: ['Lluvia', '🌧️'],
    65: ['Lluvia intensa', '🌧️'],
    66: ['Lluvia helada', '🌧️'],
    67: ['Lluvia helada intensa', '🌧️'],
    71: ['Nevada débil', '🌨️'],
    73: ['Nevada', '❄️'],
    75: ['Nevada intensa', '❄️'],
    77: ['Granos de nieve', '🌨️'],
    80: ['Chubascos débiles', '🌦️'],
    81: ['Chubascos', '🌧️'],
    82: ['Chubascos fuertes', '⛈️'],
    85: ['Chubascos de nieve', '🌨️'],
    86: ['Chubascos de nieve fuertes', '🌨️'],
    95: ['Tormenta', '⛈️'],
    96: ['Tormenta con granizo', '⛈️'],
    99: ['Tormenta fuerte con granizo', '⛈️']
  };

  const [texto, icono] = tabla[codigo] ?? ['Desconocido', '🌡️'];
  return { texto, icono };
}
