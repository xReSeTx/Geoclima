// Pide los nombres en Español
const URL_PAISES = 'https://api.worldbank.org/v2/es/country?format=json&per_page=400';

// Indica la población total
const URL_POBLACION =
  'https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&mrnev=1&per_page=400';

const URL_TIEMPO = 'https://api.open-meteo.com/v1/forecast';

/** URL de la bandera de un país a partir de su código ISO de 2 letras. */
function urlBandera(codigoIso2) {
  return `https://flagcdn.com/${codigoIso2.toLowerCase()}.svg`;
}

async function pedirJSON(url) {
  const respuesta = await fetch(url);

  if (!respuesta.ok) {
    throw new Error(`El servidor respondió con el código ${respuesta.status}`);
  }

  return respuesta.json();
}

// El Banco Mundial solo deja pedir datos desde local; en Vercel se usa el intermediario /api/banco-mundial
const ES_LOCAL = ['localhost', '127.0.0.1', ''].includes(location.hostname);

function extraerLista(datos) {
  if (!Array.isArray(datos) || !Array.isArray(datos[1])) {
    throw new Error('La respuesta del Banco Mundial no tiene el formato esperado');
  }
  return datos[1];
}

// Prueba primero el camino adecuado (directo en local, intermediario en Vercel) y, si falla, el otro
async function pedirListaBancoMundial(url, tipo) {
  const urlIntermediario = `/api/banco-mundial?tipo=${tipo}`;
  const [primera, segunda] = ES_LOCAL ? [url, urlIntermediario] : [urlIntermediario, url];

  try {
    return extraerLista(await pedirJSON(primera));
  } catch (error) {
    console.warn(`Falló ${primera}, probando ${segunda}`, error);
    return extraerLista(await pedirJSON(segunda));
  }
}

async function obtenerPaises() {
  const [paises, poblaciones] = await Promise.all([
    pedirListaBancoMundial(URL_PAISES, 'paises'),
    pedirListaBancoMundial(URL_POBLACION, 'poblacion')
  ]);

  // Codigo ISO
  const poblacionPorCodigo = {};
  poblaciones.forEach((dato) => {
    poblacionPorCodigo[dato.countryiso3code] = { valor: dato.value, anio: dato.date };
  });

  return paises
    .filter((pais) => pais.region.id !== 'NA') // quitamos los agregados ("Mundo", "Zona euro"…)
    .map((pais) => ({ ...pais, poblacion: poblacionPorCodigo[pais.id] ?? null }));
}

// Tiempo actual de país
async function obtenerTiempo(latitud, longitud) {
  const parametros = new URLSearchParams({
    latitude: latitud,
    longitude: longitud,
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day',
    timezone: 'auto'
  });

  return pedirJSON(`${URL_TIEMPO}?${parametros}`);
}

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
