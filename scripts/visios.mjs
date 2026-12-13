// Public agenda only. Never fetch a visitor-supplied URL or forward request data.
const origin = 'https://tribu-immo.com';
const path = '/presentation-opportunites-affaires';
const zone = 'Europe/Paris';
const labels = {
  fr: ['En visio', 'Heure de Paris', 'Je m’inscris gratuitement', 'Visios vérifiées sur Tribu Immo le'],
  es: ['Por videoconferencia', 'Hora de París', 'Inscribirme gratis', 'Videoconferencias verificadas en Tribu Immo el'],
  ca: ['En línia', 'Hora de París', 'Inscripció gratuïta (en castellà)', 'Sessions en línia verificades a Tribu Immo el'],
  pt: ['Online', 'Hora de Paris', 'Inscrever-me gratuitamente', 'Sessões online verificadas na Tribu Immo em'],
  it: ['Online', 'Ora di Parigi', 'Iscriviti gratis', 'Incontri online verificati su Tribu Immo il'],
  de: ['Online', 'Pariser Zeit', 'Kostenlos anmelden', 'Online-Termine bei Tribu Immo geprüft am'],
  en: ['Online', 'Paris time', 'Register for free', 'Online sessions checked on Tribu Immo on'],
};
const isoParis = /^\d{4}-\d\d-\d\dT(?:[01]\d|2[0-3]):[0-5]\d:00\+0[12]:00$/;

// Follow the same date IDs as the registration form. Only import times, never
// third-party HTML, links, tracking scripts or private meeting invitations.
export function parseAgenda(html) {
  const form = html.match(/<select\b[^>]*\bid="presentation-session"[^>]*>([\s\S]*?)<\/select>/i);
  if (!form) throw new Error('Unrecognised calendar');
  const offered = new Set([...form[1].matchAll(/<option\b[^>]*value="(\d{4}-\d\d-\d\d)"[^>]*>/gi)]
    .filter(([tag]) => !/\bdisabled\b/i.test(tag)).map(([, day]) => day));
  const blocked = new Set();
  for (const [, json] of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    const data = JSON.parse(json);
    for (const item of data['@graph'] || [data]) {
      if (item['@type'] === 'Event' && /Event(Cancelled|Postponed)$/.test(item.eventStatus)) {
        blocked.add(item.startDate?.slice(0, 10));
      }
    }
  }
  const sessions = new Map();
  const paris = new Intl.DateTimeFormat('sv-SE', {dateStyle:'short', timeStyle:'short', timeZone:zone});
  for (const [card, tag] of html.matchAll(/(<article\b[^>]*data-poa-start="[^"]+"[^>]*>)[\s\S]*?<\/article>/gi)) {
    if (!tag.includes('data-poa-format="online"')) continue;
    const start = tag.match(/data-poa-start="([^"]+)"/)[1];
    const day = start.slice(0, 10);
    if (!offered.has(day) || blocked.has(day) || !card.includes('data-session="' + day + '"')) continue;
    const times = card.match(/<strong>\s*(\d{1,2})\s*[h:]\s*(\d\d)\s*[–—-]\s*(\d{1,2})\s*[h:]\s*(\d\d)\s*<\/strong>/i);
    if (!isoParis.test(start) || !times || !Number.isFinite(Date.parse(start))) throw new Error('Invalid meeting');
    const begin = times[1].padStart(2, '0') + ':' + times[2];
    const end = times[3].padStart(2, '0') + ':' + times[4];
    if (paris.format(new Date(start)) !== day + ' ' + begin || !/^([01]\d|2[0-3]):[0-5]\d$/.test(end) || end <= begin) {
      throw new Error('Invalid Paris time');
    }
    sessions.set(day, {start, end});
  }
  return [...sessions.values()];
}

const minutes = 3;
export async function getAgenda(context) {
  const key = new URL('/__team-lucky/visios-v1', context.request.url).href;
  const cache = globalThis.caches?.default;
  let previous;
  try {
    const hit = await cache?.match(key);
    if (hit?.ok) previous = await hit.json();
    if (previous && Date.now() - previous.checked < minutes * 60000) return previous;
  } catch { previous = undefined; }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2800);
  try {
    // Older Pages compatibility dates support manual redirects. Reject 3xx via response.ok.
    const response = await fetch(origin + path, {redirect:'manual', signal:controller.signal});
    if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) throw new Error('Calendar unavailable');
    const sessions = parseAgenda(await response.text());
    const snapshot = {checked: Date.now(), sessions};
    if (cache) {
      context.waitUntil(cache.put(key, Response.json(snapshot, {
        headers:{'Cache-Control':'public, max-age=86400'},
      })).catch(() => {}));
    }
    return snapshot;
  } catch {
    // Serve the last known list during outages. Cold caches use the local HTML.
    return previous || null;
  } finally { clearTimeout(timer); }
}

function render({start, end}, lang) {
  const [badge, timezone, cta] = labels[lang];
  const day = start.slice(0, 10);
  const id = 'visio-' + day;
  const begin = start.slice(11, 16);
  const date = new Date(start);
  const month = new Intl.DateTimeFormat(lang, {month:'long', timeZone:zone}).format(date);
  const [y, m, d] = day.split('-').map(Number);
  let title = d + ' ' + month + ' ' + y;
  if (lang === 'de') title = d + '. ' + month + ' ' + y;
  if (lang === 'en') title = month + ' ' + d + ', ' + y;
  if (lang === 'ca') title = d + ([4,8,10].includes(m) ? ' d’' : ' de ') + month + ' del ' + y;
  if (lang === 'es' || lang === 'pt') title = d + ' de ' + month + ' de ' + y;
  const prefix = lang === 'fr' ? '' : '/' + (lang === 'ca' ? 'es' : lang);
  const url = origin + prefix + path + '?session=' + day + '#inscription';
  const range = begin + ' – ' + end;
  const text = title + ' · ' + (lang === 'fr' ? range : begin + ' · ' + badge);
  const value = lang === 'fr' ? 'Présentation en visio (Google Meet) — ' + text + ' (heure de Paris)' : text;
  return {
    card: '<article class="agenda-card" data-poa-start="' + start + '" data-presentation-id="' + id + '" data-poa-format="visio">'
      + '<span class="eyebrow">' + badge + '</span><h3><time datetime="' + start + '">' + title + '</time></h3>'
      + '<p><strong>' + range + '</strong><br>' + timezone + '</p><p>Google Meet</p>'
      + '<a class="textlink" href="' + url + '" data-evt="presentation-date" data-presentation-id="' + id + '">' + cta + ' ↗</a></article>',
    option: '<option data-poa-option="' + start + '" data-presentation-id="' + id + '" value="' + value + '">' + text + '</option>',
  };
}

function chronological(items) {
  const time = item => Date.parse(item.match(/data-poa-(?:start|option)="([^"]+)"/)[1]);
  return items.sort((a,b) => time(a) - time(b)).join('');
}

export function mergeAgenda(html, snapshot, now) {
  if (!snapshot) return html;
  const lang = html.match(/<html\b[^>]*\blang="([a-z]{2})"/)?.[1];
  if (!labels[lang]) return html;
  const sessions = snapshot.sessions.filter(s => Date.parse(s.start) > now).map(s => render(s, lang));
  const stamp = new Intl.DateTimeFormat(lang, {
    day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit', timeZone:zone,
  }).format(new Date(snapshot.checked));
  const note = '<small class="agenda-checked">' + labels[lang][3] + ' ' + stamp + ' · ' + labels[lang][1] + '</small>';
  return html.replace(/(<div class="agenda-grid">)([\s\S]*?)(<\/div>)/, (_, open, contents, close) => {
    const local = (contents.match(/<article\b[^>]*data-poa-format="presentiel"[^>]*>[\s\S]*?<\/article>/g) || []);
    return open + chronological(local.concat(sessions.map(s => s.card))) + close;
  }).replace(/(<select\b[^>]*id="presentation"[^>]*>)([\s\S]*?)(<\/select>)/, (_, open, body, close) => {
    const online = sessions.map(s => s.option);
    if (lang === 'fr') {
      const group = online.length ? '<optgroup label="Présentation en visio · Google Meet" data-meeting-format="visio">' + chronological(online) + '</optgroup>' : '';
      return open + body.replace(/<optgroup\b[^>]*data-meeting-format="visio"[^>]*>[\s\S]*?<\/optgroup>/g, '')
        .replace('</option>', '</option>' + group) + close;
    }
    const choices = body.match(/<option\b[^>]*>[\s\S]*?<\/option>/g) || [];
    const fixed = choices.filter(s => !s.includes('data-poa-option='));
    const local = choices.filter(s => s.includes('data-poa-option=') && !s.includes('data-presentation-id="visio-'));
    return open + fixed.join('') + chronological(local.concat(online)) + close;
  }).replace(/(<section\b[^>]*id="presentations"[^>]*>[\s\S]*?<p>[^<]*)(<\/p>)/, (_, lead, end) => lead + note + end);
}
