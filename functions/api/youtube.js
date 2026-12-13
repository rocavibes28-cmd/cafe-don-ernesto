// functions/api/youtube.js
//
// Función de Cloudflare Pages que lee las canciones de una playlist de
// YouTube para la sección "Música". La clave de YouTube NUNCA se envía al
// navegador ni vive en el código: está guardada como secreto en Cloudflare
// (Settings → Variables and Secrets → YOUTUBE_API_KEY).
//
// Uso desde la página:  /api/youtube?playlist=PLxxxxxxxx
// Responde: { canciones: [ { titulo, videoId, miniatura }, ... ] }

const CACHE_SEGUNDOS = 60 * 60; // 1 hora: ahorra cuota de YouTube

export async function onRequestGet(context) {
  const { request, env } = context;

  if (!env.YOUTUBE_API_KEY) {
    return json({ error: 'El servidor no tiene configurada la clave de YouTube.' }, 500);
  }

  const url = new URL(request.url);
  const playlist = url.searchParams.get('playlist') || '';
  // Solo aceptamos IDs de playlist válidos (letras, números, - y _).
  if (!/^[A-Za-z0-9_-]{10,64}$/.test(playlist)) {
    return json({ error: 'Playlist inválida.' }, 400);
  }

  // Guardamos la respuesta en la caché de Cloudflare para no pedirle a
  // YouTube lo mismo en cada visita.
  const cache = caches.default;
  const cacheKey = new Request(`${url.origin}/api/youtube?playlist=${playlist}`);
  const enCache = await cache.match(cacheKey);
  if (enCache) return enCache;

  const ytUrl = 'https://www.googleapis.com/youtube/v3/playlistItems'
    + `?part=snippet&maxResults=50&playlistId=${encodeURIComponent(playlist)}`
    + `&key=${encodeURIComponent(String(env.YOUTUBE_API_KEY).trim().replace(/^["']|["']$/g, ""))}`;

  const ytRes = await fetch(ytUrl);
  if (!ytRes.ok) {
    const detalle = await ytRes.json().catch(() => ({}));
    const err = detalle.error || {};
    const motivo = (err.errors && err.errors[0] && err.errors[0].reason)
      || (err.details && err.details[0] && err.details[0].reason) || '';
    console.error('Error de YouTube:', ytRes.status, motivo, err.message || '');
    // Solo devolvemos el código y el motivo (nunca la clave) para poder diagnosticar.
    return json({ error: 'No se pudieron leer las canciones.', youtube: { status: ytRes.status, motivo, mensaje: err.message || '' } }, 502);
  }

  const data = await ytRes.json();
  const vistos = new Set();
  const canciones = (data.items || [])
    .filter(it => it.snippet && it.snippet.resourceId && it.snippet.resourceId.videoId)
    .filter(it => {
      const id = it.snippet.resourceId.videoId;
      if (vistos.has(id)) return false; // evita videos repetidos en la lista
      vistos.add(id);
      return true;
    })
    .map(it => {
      const t = it.snippet.thumbnails || {};
      return {
        titulo: it.snippet.title,
        videoId: it.snippet.resourceId.videoId,
        miniatura: ((t.medium || t.default) || {}).url || '',
      };
    });

  const respuesta = json({ canciones }, 200, {
    'cache-control': `public, max-age=${CACHE_SEGUNDOS}`,
  });
  context.waitUntil(cache.put(cacheKey, respuesta.clone()));
  return respuesta;
}

function json(data, status, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=UTF-8', ...extraHeaders },
  });
}
