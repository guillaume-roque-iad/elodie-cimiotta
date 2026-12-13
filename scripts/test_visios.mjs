import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseAgenda, mergeAgenda, getAgenda} from './visios.mjs';
import {filterAgenda, onRequest} from '../functions/_middleware.js';

const now = Date.parse('2026-12-13T14:00:00+01:00');
const home = (lang = 'fr') => readFileSync(new URL('../' + (lang === 'fr' ? '' : lang + '/') + 'index.html', import.meta.url), 'utf8');
const day = '2027-04-06';
const start = day + 'T20:00:00+02:00';
const card = '<article data-poa-start="' + start + '" data-poa-format="online"><strong>20 h 00 – 20 h 45</strong>'
  + '<a href="https://invalid.example/" data-session="' + day + '">Test</a></article>';
const form = '<select id="presentation-session"><option value="' + day + '">Date</option></select>';
const agenda = card + form;
const snapshot = {checked: now, sessions: [{start, end:'20:45'}]};
const live = (lang, at = now, data = snapshot) => filterAgenda(mergeAgenda(home(lang), data, at), at);

test('Only public, bookable, non-cancelled video meetings are imported, once', () => {
  assert.deepEqual(parseAgenda(card + agenda), snapshot.sessions);
  assert.deepEqual(parseAgenda(agenda.replace('online','in-person')), []);
  assert.deepEqual(parseAgenda(agenda.replace('<option ', '<option disabled ')), []);
  assert.deepEqual(parseAgenda(agenda.replace('data-session=', 'data-other=')), []);
  const cancelled = {'@type':'Event', eventStatus:'https://schema.org/EventCancelled',startDate:start};
  assert.deepEqual(parseAgenda(agenda + '<script type="application/ld+json">' + JSON.stringify(cancelled) + '</script>'), []);
  assert.throws(() => parseAgenda('Maintenance'));
  assert.throws(() => parseAgenda(agenda.replace('+02:00','+01:00')));
  assert.throws(() => parseAgenda(agenda.replace('20 h 45', '19 h 45')));
});

test('All seven agendas accept new dates after the fallback schedule, with no imported HTML', () => {
  for (const lang of ['fr','es','ca','pt','it','de','en']) {
    const html = live(lang);
    const prefix = lang === 'fr' ? '' : '/' + (lang === 'ca' ? 'es' : lang);
    assert.ok(html.includes('https://tribu-immo.com' + prefix + '/presentation-opportunites-affaires?session=' + day + '#inscription'));
    assert.ok(!html.includes('invalid.example'));
    assert.match(html, /20:00 – 20:45/);
    const expected = ['2027-01-12', day, '2027-04-20', '2027-06-29'];
    assert.deepEqual([...html.matchAll(/data-poa-start="([^T]+)T/g)].map(r=>r[1]), expected);
    const options = [...html.matchAll(/data-poa-option="([^T]+)T/g)].map(r=>r[1]);
    assert.deepEqual(lang === 'fr' ? options.sort() : options, expected);
    const later = {checked:now, sessions:[{start:'2028-04-04T20:00:00+02:00',end:'20:45'}]};
    assert.match(live(lang, Date.parse('2028-01-01'), later), /session=2028-04-04/);
  }
  assert.match(live('ca'), /6 d’abril del 2027/);
  assert.match(live('fr'), /20:00 – 20:45 \(heure de Paris\)/);
});

test('Time changes, removal of last date, and exact start cutoff affect both card and choice', () => {
  const moved = parseAgenda(agenda.replaceAll('20 h', '21 h').replace('T20:', 'T21:'));
  assert.match(live('fr', now, {sessions:moved,checked:now}), /21:00 – 21:45/);
  assert.match(live('fr', Date.parse(start)-1), /session=2027-04-06/);
  for (const html of [live('fr', Date.parse(start)), live('fr', now, {checked:now,sessions:[]})]) {
    assert.doesNotMatch(html, /data-meeting-format="visio"|visio-2027|session=2027/);
    assert.match(html, /billetweb\.fr/);
    assert.match(html, /Je souhaite d’abord des informations/);
  }
});

test('Middleware shares one snapshot, reuses it on outage and falls back on a cold miss', async t => {
  t.mock.method(Date, 'now', () => now);
  const old = globalThis.caches;
  t.after(() => {globalThis.caches = old;});
  let cached;
  globalThis.caches = {default:{
    async match(){return cached?.clone();},
    async put(key,value){assert.doesNotMatch(key,/private/); cached=value;},
  }};
  const context = {
    request:new Request('https://team-lucky.com/?private=1'), waitUntil() {},
    next:async () => new Response(home(),{headers:{'Content-Type':'text/html'}}),
  };
  const loader = t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(init.redirect, 'manual');
    assert.equal(url,'https://tribu-immo.com/presentation-opportunites-affaires');
    return new Response(agenda,{headers:{'Content-Type':'text/html'}});
  });
  const result = await onRequest(context);
  assert.match(await result.text(), /session=2027-04-06/);
  assert.match(result.headers.get('Cache-Control'), /s-maxage=0/);
  assert.deepEqual(await getAgenda(context),snapshot);
  assert.equal(loader.mock.callCount(),1);
  Date.now.mock.mockImplementation(() => now + 240000);
  loader.mock.mockImplementation(async () => {throw new Error('offline');});
  assert.deepEqual(await getAgenda(context),snapshot);
  assert.equal(loader.mock.callCount(),2);
  cached = null;
  assert.equal(await (await onRequest(context)).text(),filterAgenda(home(), Date.now()));
  loader.mock.mockImplementation(async () => Response.redirect('https://invalid.example/', 301));
  assert.equal(await getAgenda(context), null);
});

test('Public HTML cache isolates languages and skips queries, cookies and stale sessions', async t => {
  const clock=t.mock.method(Date,'now',()=>now);
  const old=globalThis.caches;
  t.after(()=>{globalThis.caches=old;});
  let htmlReads=0; const store=new Map();
  const address=k=>typeof k==='string'?k:k.url;
  globalThis.caches={default:{
    async match(key){return store.get(address(key))?.clone()},
    async put(key,value){store.set(address(key),value.clone())}
  }};
  t.mock.method(globalThis,'fetch',async()=>new Response(agenda,{headers:{'Content-Type':'text/html'}}));
  const read=(suffix='',headers={},method='GET')=>onRequest({
    request:new Request('https://team-lucky.com/'+suffix,{headers,method}),waitUntil(){},
    next:async()=>{htmlReads++;return new Response(home(suffix==='en/'?'en':'fr'),{headers:{'Content-Type':'text/html','Vary':'Accept-Encoding'}})}
  });
  assert.equal((await read()).headers.get('X-Team-Lucky-Cache'),'MISS');
  assert.equal((await read()).headers.get('X-Team-Lucky-Cache'),'HIT');
  assert.equal(htmlReads,1);
  assert.match(await (await read('en/')).text(),/<html lang="en">/);
  for(const [suffix,headers] of [['?test=1',{}],['',{Cookie:'test=1'}],['',{Authorization:'test'}]]) {
    assert.equal((await read(suffix,headers)).headers.get('X-Team-Lucky-Cache'),null);
  }
  assert.equal((await read('',{},'HEAD')).headers.get('X-Team-Lucky-Cache'),null);
  store.clear();
  clock.mock.mockImplementation(()=>Date.parse(start)-7000);
  assert.match((await read()).headers.get('Cache-Control'),/s-maxage=7$/);
  const item=[...store.entries()].find(([k])=>k.includes('/home-'));
  assert.match(item[1].headers.get('Cache-Control'),/max-age=6,/);
  store.clear();
  clock.mock.mockImplementation(()=>Date.parse(start));
  assert.doesNotMatch(await (await read()).text(),/session=2027-04-06/);
});
