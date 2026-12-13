import {getAgenda, mergeAgenda} from '../scripts/visios.mjs';

// Remove expired registration cards and choices from the response between deploys.
export function filterAgenda(html, now) {
  let upcoming = 0;
  const isUpcoming = (start) => Date.parse(start) > now;

  html = html.replace(
    /<article\b[^>]*\bdata-poa-start="([^"]*)"[^>]*>[\s\S]*?<\/article>/g,
    (card, start) => {
      if (!isUpcoming(start)) return '';
      upcoming += 1;
      return card;
    },
  );

  return html
    .replace(/<option\b[^>]*\bdata-poa-option="([^"]*)"[^>]*>[\s\S]*?<\/option>/g,
      (option, start) => isUpcoming(start) ? option : '')
    .replace(/<optgroup\b[^>]*\bdata-meeting-format="[^"]*"[^>]*>\s*<\/optgroup>/g, '')
    .replace(/<p data-agenda-empty(?: hidden)?>/,
      '<p data-agenda-empty hidden>')
    .replace(/<section\b[^>]*\bid="presentations"[^>]*>/,
      tag => upcoming ? tag : tag.replace('<section ', '<section hidden '))
    .replace(/<a href="#presentations"/g, upcoming ? '$&' : '<a hidden href="#presentations"');
}

export async function onRequest(context) {
  const {request, next} = context;
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();

  // The upstream ETag refers to static bytes, not to the time-dependent response.
  const sourceHeaders = new Headers(request.headers);
  for (const header of ['If-None-Match', 'If-Modified-Since', 'If-Range', 'Range']) {
    sourceHeaders.delete(header);
  }
  const response = await next(new Request(request, { headers: sourceHeaders }));
  if (response.status !== 200 || !response.headers.get('Content-Type')?.includes('text/html')) {
    return response;
  }

  const headers = new Headers(response.headers);
  for (const header of ['Content-Length', 'Content-Encoding', 'Last-Modified', 'ETag', 'Accept-Ranges']) {
    headers.delete(header);
  }
  if (new URL(request.url).hostname === 'team-lucky.com') {
    headers.set('Strict-Transport-Security', 'max-age=31536000');
  }
  headers.set('Content-Security-Policy', "frame-ancestors 'self'; base-uri 'self'; object-src 'none'");
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('X-Content-Type-Options', 'nosniff');
  const [html, snapshot] = request.method === 'HEAD' ? [null, null]
    : await Promise.all([response.text(), getAgenda(context)]);
  const now = Date.now();
  const body = html === null ? null : filterAgenda(mergeAgenda(html, snapshot, now), now);
  // Never keep a registration open past the next session. HEAD and query
  // responses revalidate immediately. The browser always revalidates HTML.
  let ttl = body && !new URL(request.url).search ? 90 : 0;
  for (const [, start] of (body || '').matchAll(/data-poa-start="([^"]+)"/g)) {
    ttl = Math.min(ttl, Math.max(0, Math.floor((Date.parse(start) - now) / 1000)));
  }
  headers.set('Cache-Control', 'public, max-age=0, must-revalidate, s-maxage=' + ttl);
  headers.set('Cloudflare-CDN-Cache-Control', 'public, max-age=' + ttl + ', must-revalidate');
  return new Response(body, { status: response.status, headers });
}
