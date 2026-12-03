#!/usr/bin/env node
// Margin daily briefing: reads news feeds, asks Gemini for a short neutral briefing with a
// "What it means for the UK" line per story, and saves it to DATA_DIR/briefing/.
//   node server/briefing.js            fetch, summarise, save
//   node server/briefing.js --dry-run  fetch feeds and show what would be sent, no AI call
// Env: GEMINI_API_KEY (required unless --dry-run), GEMINI_MODEL (default gemini-3.5-flash-lite),
//      DATA_DIR (same as the server), BRIEFING_KEEP_DAYS (default 30)
'use strict';
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data'));
const OUT_DIR = path.join(DATA_DIR, 'briefing');
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const API = process.env.GEMINI_BASE || 'https://generativelanguage.googleapis.com/v1beta';
const KEEP_DAYS = +process.env.BRIEFING_KEEP_DAYS || 30;
const DRY = process.argv.includes('--dry-run');

// A spread of outlets across the political spectrum, UK and international.
const FEEDS = [
  ['BBC News', 'https://feeds.bbci.co.uk/news/world/rss.xml'],
  ['BBC News', 'https://feeds.bbci.co.uk/news/politics/rss.xml'],
  ['BBC News', 'https://feeds.bbci.co.uk/news/business/rss.xml'],
  ['The Guardian', 'https://www.theguardian.com/world/rss'],
  ['The Guardian', 'https://www.theguardian.com/politics/rss'],
  ['Sky News', 'https://feeds.skynews.com/feeds/rss/world.xml'],
  ['Sky News', 'https://feeds.skynews.com/feeds/rss/politics.xml'],
  ['GB News', 'https://www.gbnews.com/feeds/politics.rss'],
  ['City AM', 'https://www.cityam.com/feed/'],
  ['The Economist', 'https://www.economist.com/international/rss.xml'],
  ['Politico Europe', 'https://www.politico.eu/feed/'],
  ['Al Jazeera', 'https://www.aljazeera.com/xml/rss/all.xml'],
  ['NPR', 'https://feeds.npr.org/1004/rss.xml'],
  ['DW', 'https://rss.dw.com/rdf/rss-en-world'],
];
const PER_FEED = 15, MAX_ITEMS = 160, WINDOW_H = 30;

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'", hellip: '…', mdash: '—', ndash: '–', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', pound: '£', euro: '€' };
const decode = s => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e.toLowerCase()] ?? m));
const clean = s => decode(decode((s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const tag = (block, names) => { for (const n of names) { const m = block.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i')); if (m) return m[1]; } return ''; };
const linkOf = block => { const m = block.match(/<link[^>]*href="([^"]+)"[^>]*\/?>/i); if (m && !/rel="(self|enclosure)"/i.test(m[0])) return decode(m[1]); return clean(tag(block, ['link', 'guid'])); };

function parseFeed(xml, source) {
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) || [];
  return blocks.map(b => {
    const date = new Date(clean(tag(b, ['pubDate', 'dc:date', 'published', 'updated'])));
    return { source, title: clean(tag(b, ['title'])), link: linkOf(b), text: clean(tag(b, ['description', 'summary', 'content'])).slice(0, 280), date: isNaN(date) ? null : date };
  }).filter(i => i.title && /^https?:\/\//.test(i.link));
}

async function getFeed([source, url]) {
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'MarginBriefing/1.0 (private news digest)' }, signal: AbortSignal.timeout(20000), redirect: 'follow' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return { source, url, items: parseFeed(await r.text(), source) };
  } catch (e) { return { source, url, items: [], error: e.message }; }
}

async function gather() {
  const results = await Promise.all(FEEDS.map(getFeed));
  const since = Date.now() - WINDOW_H * 3600e3, seen = new Set(), items = [];
  for (const f of results) {
    let n = 0;
    for (const i of f.items) {
      if (i.date && i.date.getTime() < since) continue;
      const k = i.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (seen.has(k)) continue;
      seen.add(k); items.push(i);
      if (++n >= PER_FEED) break;
    }
  }
  items.sort((a, b) => (b.date || 0) - (a.date || 0));
  return { results, items: items.slice(0, MAX_ITEMS) };
}

const SYSTEM = `You write a short daily world briefing for readers in the United Kingdom.
Rules:
- Use only the news items provided. Do not add facts, figures, names or quotes that are not in them.
- Be neutral and factual. No opinion, no loaded words, no taking sides. Where outlets disagree, say so plainly.
- Pick the 6 to 8 most significant stories on world politics, UK politics, the economy and conflicts. Prefer stories reported by more than one outlet. Skip celebrity, sport and lifestyle.
- For each story write "what": two or three plain sentences on what happened.
- For each story write "uk": one or two sentences on what it could mean for people in the UK (prices, jobs, energy, security, trade, travel, law, public services). Be careful: use "could" or "may" for anything uncertain. If the UK impact is small, say so honestly.
- "region" is one of: UK, Europe, Americas, Middle East, Africa, Asia-Pacific, Global.
- "sources" lists the [id] numbers of the items the story is based on.
- "summary" is one or two sentences giving the big picture of the day.
- Use British English.
Reply with JSON only, in exactly this shape:
{"summary":"...","stories":[{"headline":"...","region":"...","what":"...","uk":"...","sources":[1,2]}]}`;

const userText = items => `Today is ${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' })}.
News items (id | outlet | headline | summary):
${items.map((i, n) => `[${n + 1}] ${i.source} | ${i.title} | ${i.text}`).join('\n')}`;

async function askGemini(items) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY is not set');
  const body = {
    systemInstruction: { parts: [{ text: SYSTEM }] },
    contents: [{ role: 'user', parts: [{ text: userText(items) }] }],
    generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
  };
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(`${API}/models/${encodeURIComponent(MODEL)}:generateContent`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body), signal: AbortSignal.timeout(120000),
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok) {
      const text = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
      if (!text) throw new Error('Empty reply from Gemini' + (j.candidates?.[0]?.finishReason ? ' (' + j.candidates[0].finishReason + ')' : ''));
      return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ''));
    }
    const msg = `Gemini HTTP ${r.status}: ${j.error?.message || 'no details'}`;
    if (attempt >= 3 || ![429, 500, 502, 503, 504].includes(r.status)) throw new Error(msg);
    console.error(msg + ` (retrying in ${attempt * 60}s)`);
    await new Promise(ok => setTimeout(ok, attempt * 60e3));
  }
}

// Keep only what the AI was allowed to say: links come from the feeds, never from the model.
const REGIONS = ['UK', 'Europe', 'Americas', 'Middle East', 'Africa', 'Asia-Pacific', 'Global'];
const str = (v, max) => typeof v === 'string' ? v.trim().slice(0, max) : '';
function tidy(ai, items) {
  const stories = (Array.isArray(ai?.stories) ? ai.stories : []).map(s => {
    const ids = [...new Set((Array.isArray(s.sources) ? s.sources : []).map(Number).filter(n => n >= 1 && n <= items.length))];
    return {
      headline: str(s.headline, 160), region: REGIONS.includes(s.region) ? s.region : 'Global', what: str(s.what, 700), uk: str(s.uk, 500),
      sources: ids.slice(0, 4).map(n => ({ name: items[n - 1].source, title: items[n - 1].title, url: items[n - 1].link })),
    };
  }).filter(s => s.headline && s.what && s.uk && s.sources.length).slice(0, 8);
  if (stories.length < 3) throw new Error(`Only ${stories.length} usable stories in the reply`);
  return { summary: str(ai.summary, 400), stories };
}

function save(brief) {
  fs.mkdirSync(OUT_DIR, { recursive: true, mode: 0o700 });
  const id = brief.generated.slice(0, 16).replace(/:/g, '');
  const file = path.join(OUT_DIR, id + '.json'), tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify({ id, ...brief }), { mode: 0o600 });
  fs.renameSync(tmp, file);
  const cutoff = Date.now() - KEEP_DAYS * 864e5;
  for (const f of fs.readdirSync(OUT_DIR)) if (/^\d{4}-\d\d-\d\dT\d{4}\.json$/.test(f) && fs.statSync(path.join(OUT_DIR, f)).mtimeMs < cutoff) fs.unlinkSync(path.join(OUT_DIR, f));
  return file;
}

(async () => {
  const { results, items } = await gather();
  for (const f of results) console.log(`${f.error ? 'FAIL' : 'ok  '} ${String(f.items.length).padStart(3)} ${f.source.padEnd(16)} ${f.error || ''}`);
  console.log(`${items.length} recent items from ${results.filter(f => f.items.length).length} of ${FEEDS.length} feeds`);
  if (items.length < 10) throw new Error('Too few news items to write a briefing');
  if (DRY) { const t = SYSTEM + userText(items); console.log(`Would send about ${Math.round(t.length / 4)} tokens to ${MODEL}.\n\n${userText(items).slice(0, 1500)}…`); return; }
  const brief = tidy(await askGemini(items), items);
  const file = save({ generated: new Date().toISOString(), model: MODEL, outlets: [...new Set(items.map(i => i.source))], ...brief });
  console.log(`Saved ${brief.stories.length} stories to ${file}`);
})().catch(e => { console.error('Briefing failed: ' + e.message); process.exit(1); });
