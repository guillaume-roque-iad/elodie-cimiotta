// The static calendar is generated from editorial/presentations.json.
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
      upcoming ? '<p data-agenda-empty hidden>' : '<p data-agenda-empty>');
}

export async function onRequest({ request, next }) {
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
    headers.set('Strict-Transport-Security', 'max-age=15552000');
  }
  headers.set('Cache-Control', 'no-store');
  headers.set('Cloudflare-CDN-Cache-Control', 'no-store');
  const body = request.method === 'HEAD' ? null : filterAgenda(await response.text(), Date.now());
  return new Response(body, { status: response.status, headers });
}
