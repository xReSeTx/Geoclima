# 🌍 GeoClima

Aplicación web interactiva para **explorar los países del mundo** y consultar **el tiempo en directo** de su capital.
Proyecto final (ENDTERM) del módulo **M04 · Lenguajes de Marcas y Sistemas de Gestión de Información**.

🔗 **Web en Vercel:** https://NOMBRE-PROYECTO.vercel.app *(pendiente de despliegue)*
📁 **Repositorio:** https://github.com/USUARIO/geoclima

---

## 📋 Tabla de planificación

| Requisito | Respuesta |
|---|---|
| **Temática** | Guía interactiva de países del mundo con información meteorológica en tiempo real. |
| **Objetivo** | Permitir al usuario buscar y filtrar países, consultar sus datos (capital, región, población, nivel de ingresos), ver el tiempo actual de la capital, comparar regiones del mundo en una tabla y enviar una solicitud para planificar un viaje. |
| **Target** | Viajeros, estudiantes y curiosos de la geografía de 14 a 45 años. |
| **Alcance** | Global (incluye todos los países y territorios del mundo). |
| **Nombre del sitio** | GeoClima |
| **Logo del sitio** | [`assets/logo.svg`](assets/logo.svg) |
| **Paleta de colores** | Primario **Teal**: `#00796B` (700), oscuro `#004D40` (900), claro `#B2DFDB` (100) · Acento **Amber**: `#FFC107` (500) · Texto `#212121` · Texto secundario `#5F6368` · Bordes `#BDBDBD` |
| **API externa 1** | API del Banco Mundial (países y población) · `https://api.worldbank.org/v2/es/country?format=json&per_page=400` y `https://api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&mrnev=1&per_page=400` |
| **API externa 2** | Open-Meteo (tiempo actual) · `https://api.open-meteo.com/v1/forecast` |
| **Recurso externo** | FlagCDN (imágenes de banderas) · `https://flagcdn.com/{código}.svg` |
| **Tipografía principal** | Montserrat · H1: 32px (40px en escritorio), H2: 24px (28px), H3: 18px |
| **Tipografía secundaria** | Open Sans · párrafos 16px (1rem) |
| **Repositorio GitHub** | https://github.com/USUARIO/geoclima |
| **Despliegue Vercel** | https://NOMBRE-PROYECTO.vercel.app |

---

## ✏️ Bocetos

| Móvil (Mobile-First) | Escritorio |
|---|---|
| ![Boceto móvil](assets/boceto-mobile.svg) | ![Boceto escritorio](assets/boceto-escritorio.svg) |

---

## 🗂️ Estructura del proyecto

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

## ⚙️ Funcionamiento

### 1. Cabecera y navegación
- El menú indica en **qué sección estás** (resaltado en ámbar) mientras haces scroll.
- En móvil el menú se **colapsa** en un botón ☰.
- Botones **A− / A+** para cambiar el tamaño de la letra y **🌙 / ☀️** para el modo oscuro. Las preferencias se guardan en `localStorage`.

> 📸 *Captura: cabecera en móvil con el menú desplegado*

### 2. Explorar países (buscador + filtros)
- Los países y su población se cargan desde la **API del Banco Mundial** con `fetch` y `async/await` (dos peticiones en paralelo con `Promise.all`) dentro de un `try...catch`. Ninguna API necesita clave.
- Mientras carga se muestra un **indicador de carga**. Si falla, aparece un **mensaje de error** con un botón para **reintentar**.
- Búsqueda en **tiempo real** por nombre o capital (sin importar las tildes), filtro por **región** y orden por **nombre** o **población**.

> 📸 *Captura: buscador filtrando "Europa" y ordenado por población*

### 3. Panel de detalle y tiempo en directo
- Al pulsar **"Ver tiempo"** se abre un panel con los datos del país y se consulta **Open-Meteo** con las coordenadas de la capital.
- El panel se puede **minimizar (▲/▼)** o **cerrar (✕)**.

> 📸 *Captura: panel de detalle con el tiempo de una capital*

### 4. Regiones del mundo en cifras
- Tabla calculada con JavaScript a partir de los datos de la API: número de países, población total y país más poblado de cada región.

> 📸 *Captura: tabla de regiones*

### 5. Formulario "Planifica tu viaje"
- Campos: nombre, email, continente (`<select>`), fecha, número de viajeros, mensaje y casilla de privacidad.
- Validación **nativa de HTML5** (`required`, `type="email"`, `min`, `max`, `minlength`) con **mensajes en tiempo real**. El botón de enviar está **desactivado** hasta que todo es correcto.

> 📸 *Captura: formulario con errores y con el mensaje de éxito*

---

## 🤖 Declaración transparente de IA

| Herramienta | Uso concreto |
|---|---|
| Claude (Anthropic) | Lluvia de ideas sobre la temática, propuesta de estructura de archivos, generación de una primera versión del código HTML, CSS y JavaScript, y de los bocetos en SVG. |
| *(Añade aquí lo que hayas hecho tú: cambios, pruebas, correcciones…)* | |

Todo el código ha sido revisado, probado y adaptado por mí. Entiendo y puedo explicar cada parte.

---

## 🚀 Ejecutar en local

No hace falta instalar nada: abre `index.html` en el navegador o usa la extensión **Live Server** de VS Code.

## 📄 Créditos
- Datos de países y población: [Banco Mundial](https://data.worldbank.org)
- Banderas: [FlagCDN](https://flagcdn.com)
- Datos meteorológicos: [Open-Meteo](https://open-meteo.com)
- Tipografías: [Google Fonts](https://fonts.google.com)
