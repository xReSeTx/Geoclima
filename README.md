# GeoClima

Web interactiva para **explorar los países del mundo** y consultar **el tiempo en directo** de su capital.
ENDTERM **M04 - Lenguajes de Marcas y Sistemas de Gestión de Información**.

**Web en Vercel:** https://geoclima-tawny.vercel.app
**Repositorio:** https://github.com/xReSeTx/Geoclima

---

## Tabla de planificación

| Requisito | Respuesta |
|---|---|
| **Temática** | Guía interactiva de países del mundo con información meteorológica en tiempo real. |
| **Objetivo** | Hacer una web interactiva para explorar los países del mundo y para poder planificar viajes. |
| **Target** | Viajeros, estudiantes y curiosos de la geografía. |
| **Alcance** | Global. |
| **Nombre del sitio** | GeoClima |
| **Logo del sitio** | [`assets/logo.svg`](assets/logo.svg) |
| **Paleta de colores** | Primario **Teal**: `#00796B` (700), oscuro `#004D40` (900), claro `#B2DFDB` (100) · Acento **Amber**: `#FFC107` (500) · Texto `#212121` · Texto secundario `#5F6368` · Bordes `#BDBDBD` |
| **API externa 1** | API del Banco Mundial (países y población) · `https://api.worldbank.org/v2/es/country?format=json&per_page=400` y `https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&mrnev=1&per_page=400` |
| **API externa 2** | Open-Meteo (tiempo actual) · `https://api.open-meteo.com/v1/forecast` |
| **Recurso externo** | FlagCDN (imágenes de banderas) · `https://flagcdn.com/{código}.svg` |
| **Tipografía principal** | Montserrat · H1: 32px (40px en escritorio), H2: 24px (28px), H3: 18px |
| **Tipografía secundaria** | Open Sans · párrafos 16px (1rem) |
| **Repositorio GitHub** | https://github.com/xReSeTx/Geoclima |
| **Despliegue Vercel** | https://geoclima-tawny.vercel.app |

---

## Bocetos

| Móvil (Mobile-First) | Escritorio |
|---|---|
| ![Boceto móvil](assets/boceto-mobile.svg) | ![Boceto escritorio](assets/boceto-escritorio.svg) |

---

## Estructura del proyecto

```
/
├── index.html            Documento HTML principal
├── README.md             Documentación
├── css/
│   └── styles.css        Hoja de estilos (Mobile-First, Grid + Flexbox, variables)
├── js/
│   ├── api.js            Peticiones a las APIs (fetch + async/await)
│   ├── ui.js             Modo oscuro, tamaño de letra, menú, sección activa, panel
│   ├── form.js           Validación del formulario en tiempo real
│   └── main.js           Lógica principal: carga, filtros, tarjetas, tiempo y tabla
└── assets/
    ├── logo.svg
    ├── boceto-mobile.svg
    └── boceto-escritorio.svg
```

---

## Funcionamiento

### 1. Cabecera y navegación
- El menú indica en **qué sección estás** (resaltado en ámbar) mientras haces scroll.
- En móvil el menú se **colapsa** en un botón ☰.
- Botones **A− / A+** para cambiar el tamaño de la letra y para el modo oscuro. Las preferencias se guardan en `localStorage`.

<img width="271" height="632" alt="image" src="https://github.com/user-attachments/assets/74e4ba55-9c6f-4081-9ec4-845e5a1f755a" />

### 2. Explorar países (buscador + filtros)
- Los países y su población se cargan desde la **API del Banco Mundial** con `fetch` y `async/await` (dos peticiones en paralelo con `Promise.all`) dentro de un `try...catch`. Ninguna API necesita clave.
- Mientras carga se muestra un **indicador de carga**. Si falla, aparece un **mensaje de error** con un botón para **reintentar**.
- Búsqueda en **tiempo real** por nombre o capital (sin importar las tildes), filtro por **región** y orden por **nombre** o **población**.

<img width="1427" height="1072" alt="image" src="https://github.com/user-attachments/assets/605adda1-3d9c-4ae9-b834-0c16a5031793" />

### 3. Panel de detalle y tiempo en directo
- Al pulsar **"Ver tiempo"** se abre un panel con los datos del país y se consulta **Open-Meteo** con las coordenadas de la capital.
- El panel se puede **minimizar (▲/▼)** o **cerrar (✕)**.

<img width="1383" height="1141" alt="image" src="https://github.com/user-attachments/assets/96997e98-488e-4f9d-8e4f-9f3c4ba49242" />

### 4. Regiones del mundo en cifras
- Tabla calculada con JavaScript a partir de los datos de la API: número de países, población total y país más poblado de cada región.

<img width="1442" height="657" alt="image" src="https://github.com/user-attachments/assets/ce0454a7-0b11-4d64-b72c-248587ff1d98" />

### 5. Formulario "Planifica tu viaje"
- Campos: nombre, email, continente (`<select>`), fecha, número de viajeros, mensaje y casilla de privacidad.
- Validación **nativa de HTML5** (`required`, `type="email"`, `min`, `max`, `minlength`) con **mensajes en tiempo real**. El botón de enviar está **desactivado** hasta que todo es correcto.

<img width="1425" height="991" alt="image" src="https://github.com/user-attachments/assets/7c341499-7a97-4f02-b61b-e2f049cfb4ca" />

<img width="667" height="145" alt="image" src="https://github.com/user-attachments/assets/85b2ae6c-e877-4012-a252-a2a486ef97b6" />

---

## Uso transparente de IA

| Herramienta | Uso concreto |
|---|---|
| Claude | Lista de todas las bases de datos que pueda usar para la web, Ideas para el diseño y el boceto de la web, ayuda en el diseño de readme.md, propuesta de estructura de archivos, ayuda y corrección de errores en el HMTL, CSS y javascript. |

---

## Créditos
- Datos de países y población: [Banco Mundial](https://data.worldbank.org)
- Banderas: [FlagCDN](https://flagcdn.com)
- Datos meteorológicos: [Open-Meteo](https://open-meteo.com)
- Tipografías: [Google Fonts](https://fonts.google.com)
