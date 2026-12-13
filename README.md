# ☕ Café de Don Ernesto

**"Llevamos los boleros en la sangre."**

Un café virtual dedicado al bolero: un lugar para escuchar música, conocer a los artistas
del universo *Boleros en la Sangre* (RocaVibes) y convertir tu propia historia en un
**Bolero Escrito**, con la ayuda de Don Ernesto, el anfitrión del Café.

🌐 **Página publicada:** https://cafededonernesto-bnu.pages.dev

---

## Qué hay en la página

| Sección | Qué hace |
|---|---|
| **El Café** | Presenta a Don Ernesto, el anfitrión. |
| **Música** | Muestra las canciones de las playlists de YouTube (una playlist = un álbum), con un buscador por momento o emoción. |
| **Artistas** | Valery Luna, Trío Nostalgia y un lugar reservado para la próxima voz. |
| **¿Cómo te sientes hoy?** | Eliges un estado de ánimo y Don Ernesto te responde. |
| **Conversa con Don Ernesto** | Chat con Don Ernesto, el barista sabio y de experiencia del Café: escucha, aconseja en positivo, da ánimo y consuelo, responde preguntas y enseña a preparar cafés y tragos caribeños. |
| **Tu Canción** | Cuentas tu historia, la IA escribe un borrador de bolero, lo ajustas y descargas o compartes por WhatsApp tu "Bolero Escrito". Al final puedes guardarlo (si quieres) en El Cancionero. |
| **El Cancionero de Don Ernesto** | Biblioteca pública de boleros que sus autores decidieron compartir. Filtros por ánimo, "Más queridos", ❤️ "Me llegó al corazón", compartir y reportar. Cada bolero tiene su propio enlace (`#bolero-código`). |
| **Tienda / Club / Salón** | Fase 2: todavía en preparación ("Pronto"). |

---

## Archivos del proyecto

```
index.html                 → Toda la página: diseño, textos y funcionamiento.
hero-don-ernesto.png       → Imagen principal de Don Ernesto.
functions/api/bolero.js    → Servidor: escribe los boleros con la IA de Claude (Anthropic).
functions/api/conversar.js → Servidor: la conversación con Don Ernesto (IA de Claude).
functions/api/cancionero.js → Servidor: El Cancionero (guardar, listar, corazones, reportes, borrar) con revisión automática.
functions/api/youtube.js   → Servidor: lee las canciones de las playlists de YouTube.
```

Los archivos de `functions/` corren en el servidor de Cloudflare, no en el navegador.
Por eso ahí viven las llamadas que usan claves secretas.

---

## Cómo se publica

1. El código vive en **GitHub**: `rocavibes28-cmd/cafe-don-ernesto`.
2. El proyecto **cafededonernesto** de **Cloudflare Pages** está conectado a este repositorio.
3. **Cada cambio que se guarda en la rama `main` se publica solo** en 1–2 minutos.
   Otras ramas crean una versión de prueba ("Preview") sin tocar la página real.

> ⚠️ Hay otros proyectos viejos en Cloudflare (`cafe-de-don-ernesto`, `cafedonernesto2`,
> `cde`, el Worker `don-ernesto`…). Son versiones anteriores y **no** son la página actual.
> La página real es la que termina en **`-bnu.pages.dev`**.

---

## Claves secretas (nunca en el código)

Se guardan en **Cloudflare → Workers & Pages → cafededonernesto → Settings →
Variables and secrets**, como tipo **Secret**:

| Nombre | Para qué sirve | Dónde se crea |
|---|---|---|
| `ANTHROPIC_API_KEY` | Que Don Ernesto escriba los boleros y converse con los visitantes. | console.anthropic.com |
| `YOUTUBE_API_KEY` | Leer las canciones de YouTube. Restringida solo a *YouTube Data API v3*. | console.cloud.google.com → APIs & Services → Credentials |

**Importante:**
- **Nunca** pegues una clave en `index.html` ni en ningún archivo: este repositorio es público.
- Después de cambiar una clave en Cloudflare, hay que **volver a publicar** (guardar
  cualquier cambio en `main`, o en Cloudflare: Deployments → "…" → *Retry deployment*)
  para que la nueva clave se use.

---

## Tareas comunes

### Agregar un álbum a "Música"

1. En YouTube, crea una playlist con las canciones del álbum.
2. Copia el código que aparece después de `list=` en el enlace de la playlist.
3. En `index.html`, busca `const ALBUMES = [` y agrega una línea como esta:

   ```js
   { artista:'Valery Luna', album:'Nombre del álbum', playlist:'CÓDIGO_DE_LA_PLAYLIST', tema:'amor, nostalgia, despedida' },
   ```

   (`tema` son palabras sueltas para que el buscador encuentre el álbum).
4. Guarda el cambio (*Commit changes*). Las canciones que agregues después a esa
   playlist aparecen solas, sin tocar el código.

### Cambiar la personalidad de Don Ernesto en "Tu Canción"

Edita el texto `DON_ERNESTO_SYSTEM` en `functions/api/bolero.js`.

### Cambiar cómo conversa Don Ernesto

Edita el texto `DON_ERNESTO_CONVERSA` en `functions/api/conversar.js` (personalidad,
su oficio de barista, largo de las respuestas, qué temas evita). El saludo inicial y las sugerencias rápidas
están en `index.html` (busca `CHAT_SALUDO` y `chatChips`). Cada visitante puede enviar
hasta `MAX_CHAT_MENSAJES` mensajes por visita (hoy: 20).

### Cambiar cuántos boleros puede pedir cada visitante

En `index.html`, `MAX_CALLS_PER_SESSION` (hoy: 5 por visita, contando el borrador y
cada ajuste). En `functions/api/bolero.js` están los demás límites de costo
(`MAX_TURNOS`, `MAX_CARACTERES_MSG`, `MAX_TOKENS_RESPUESTA`).

---

## El Cancionero de Don Ernesto

**Base de datos.** Los boleros se guardan en una base de datos **Cloudflare D1**. Para
que funcione, en Cloudflare: *Storage & Databases → D1* → crear una base (por ejemplo
`cancionero`), y luego en *Workers & Pages → cafededonernesto → Settings → Bindings*
agregar una **D1 database** con el nombre de variable **`DB`** apuntando a esa base.
Después hay que volver a publicar. Las tablas se crean solas la primera vez. Sin esa
conexión, la sección muestra "El Cancionero todavía se está preparando".

**Términos.** Para guardar, el visitante debe aceptar los Términos del Cancionero (el
texto está en `index.html`, en el panel `libPanel`). Si cambias los términos, cambia
también la fecha `TERMINOS_VERSION` en `functions/api/cancionero.js` y `CANC_TERMINOS`
en `index.html` (deben ser iguales). Cada bolero guarda la versión que se aceptó y la fecha.

**Revisión automática.** Antes de publicar, la IA revisa cada bolero con las reglas de
`MODERACION_SISTEMA` (sin groserías, sexo explícito, violencia o maltrato, odio, datos
personales, publicidad). Si la revisión no está disponible, el bolero **no** se publica.
Además se bloquean enlaces, correos y teléfonos.

**Reportes y borrado.** Con `REPORTES_PARA_OCULTAR` reportes (hoy 3) un bolero se oculta
solo. El autor recibe un código para borrarlo (en el bolero → "Reportar" → `borrar CÓDIGO`).
Para ocultar uno a mano: en Cloudflare → D1 → la base → *Console*:
`UPDATE boleros SET estado = 'oculto' WHERE slug = 'código';`

Otros límites: `MAX_GUARDADOS_POR_DIA` (5 por visitante), largos máximos en `LARGO`.

---

## Probar en tu computadora (opcional)

Con [Node.js](https://nodejs.org) instalado, desde la carpeta del proyecto:

```bash
npx wrangler pages dev . --d1=DB
```

Para que funcionen los boleros y la música, crea un archivo `.dev.vars` (no se sube a
GitHub) con las claves:

```
ANTHROPIC_API_KEY=tu-clave
YOUTUBE_API_KEY=tu-clave
```

---

## Pendiente / Fase 2

- [ ] Agregar más álbumes a "Música" (Alma de Fuego, Euforia, Con Alma Latina…).
- [ ] Conectar el formulario del **Club** a un lugar real donde guardar los correos.
- [ ] Abrir la **Tienda** (café de la casa, tazas, ropa, regalos).
- [ ] Crear el **Salón del Café** (conversación entre visitantes).
- [ ] Límite más firme de boleros por persona (hoy se reinicia al abrir otra pestaña).

---

*Café de Don Ernesto — el universo musical de Boleros en la Sangre · RocaVibes*
