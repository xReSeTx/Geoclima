/* =========================================================
   api/banco-mundial.js · Intermediario (función de Vercel)
   La API del Banco Mundial rechaza las peticiones que llegan
   desde una web publicada (error CORS), pero sí responde a un
   servidor. Esta función pide los datos desde el servidor de
   Vercel y se los devuelve a la web.
   Uso: /api/banco-mundial?tipo=paises  o  ?tipo=poblacion
   ========================================================= */

// Solo se permiten estas dos direcciones (no se puede pedir cualquier URL)
const URLS = {
  paises: 'https://api.worldbank.org/v2/es/country?format=json&per_page=400',
  poblacion:
    'https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&mrnev=1&per_page=400'
};

module.exports = async (req, res) => {
  const url = URLS[req.query.tipo];

  if (!url) {
    res.status(400).json({ error: 'Parámetro "tipo" no válido (usa "paises" o "poblacion")' });
    return;
  }

  try {
    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      res.status(502).json({ error: `El Banco Mundial respondió con el código ${respuesta.status}` });
      return;
    }

    const datos = await respuesta.json();

    // Los datos cambian poco: Vercel los guarda en caché 1 día
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=3600');
    res.status(200).json(datos);
  } catch (error) {
    res.status(502).json({ error: 'No se ha podido contactar con el Banco Mundial' });
  }
};
