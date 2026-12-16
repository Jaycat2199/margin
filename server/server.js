// Margin server: private login, static app, and per-user sync. No dependencies beyond Node.js.
// Env: PORT (default 3100), HOST (default 127.0.0.1), DATA_DIR (default ./data), APP_DIR (default repo root)
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { URLSearchParams } = require('url');
const store = require('./store');

const PORT = +process.env.PORT || 3100;
const HOST = process.env.HOST || '127.0.0.1';
const APP_DIR = path.resolve(process.env.APP_DIR || path.join(__dirname, '..'));
const COOKIE = 'margin_sid';
const MAX_AGE = 180 * 24 * 3600; // stay signed in on phones for about six months
const MAX_STATE = 3 * 1024 * 1024;
const BRIEF_DIR = path.join(store.DATA_DIR, 'briefing');

// Only these files are ever served. Public ones are needed before sign-in (login page, install icons).
const PUBLIC = new Set(['/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/icon-maskable-512.png', '/icons/apple-touch-icon.png']);
const PRIVATE = new Set(['/index.html', '/app.js', '/cards.js', '/guides.js', '/books.js', '/sw.js']);
const isPrivate = p => PRIVATE.has(p) || /^\/texts\/[a-z0-9-]+\.json$/.test(p); // full book texts for the reader
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.json': 'application/json' };

// Simple brute-force protection: 8 failed sign-ins per IP per 15 minutes.
const fails = new Map();
const tooMany = ip => { const f = fails.get(ip); if (!f) return false; if (Date.now() - f.t > 15 * 60e3) { fails.delete(ip); return false; } return f.n >= 8; };
const failed = ip => { const f = fails.get(ip); if (!f || Date.now() - f.t > 15 * 60e3) fails.set(ip, { n: 1, t: Date.now() }); else f.n++; };

const clientIp = req => (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress;
const cookies = req => Object.fromEntries((req.headers.cookie || '').split(';').map(c => c.trim().split('=')).filter(p => p[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]));
const secure = req => req.headers['x-forwarded-proto'] === 'https' || process.env.FORCE_SECURE === '1';
const setCookie = (req, res, val, age) => res.setHeader('Set-Cookie', `${COOKIE}=${encodeURIComponent(val)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure(req) ? '; Secure' : ''}`);
const userOf = req => store.verifySession(cookies(req)[COOKIE]);

const send = (res, code, body, type = 'text/plain; charset=utf-8', extra = {}) => { res.writeHead(code, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', ...extra }); res.end(body); };
const json = (res, code, obj) => send(res, code, JSON.stringify(obj), 'application/json', { 'Cache-Control': 'no-store' });
const readBody = (req, limit) => new Promise((ok, bad) => { let n = 0; const chunks = []; req.on('data', c => { n += c.length; if (n > limit) { bad(new Error('too large')); req.destroy(); } else chunks.push(c); }); req.on('end', () => ok(Buffer.concat(chunks).toString('utf8'))); req.on('error', bad); });

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const loginPage = (msg = '', user = '') => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>Sign in · Margin</title>
<meta name="theme-color" content="#2340d8"><link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/icons/apple-touch-icon.png"><link rel="icon" href="/icons/icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Margin">
<style>
*{box-sizing:border-box}html,body{margin:0;height:100%}
body{background:#2340d8;color:#14161f;font:16px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;display:grid;place-items:center;padding:max(24px,env(safe-area-inset-top)) 16px 24px}
.c{background:#fff;border-radius:10px;width:min(400px,100%);padding:0 28px 28px;box-shadow:0 10px 40px rgba(0,0,0,.25);border-top:0;background-image:linear-gradient(#e5322d,#e5322d);background-size:100% 3px;background-position:0 52px;background-repeat:no-repeat}
.h{height:55px;display:flex;align-items:center;gap:10px;font:600 26px/1 Georgia,serif}
h1{font:600 22px/1.2 Georgia,serif;margin:22px 0 4px}p{margin:0 0 18px;color:#5b6075}
label{display:block;font-weight:600;margin:14px 0 6px}
input{width:100%;min-height:48px;border:1.5px solid #d5ddf6;border-radius:10px;padding:10px 14px;font-size:16px}
input:focus{outline:3px solid #ffe14d;border-color:#2340d8}
button{width:100%;min-height:50px;margin-top:22px;border:0;border-radius:999px;background:#14161f;color:#fff;font-size:17px;font-weight:600;cursor:pointer}
.e{background:#fdecea;color:#a3221e;border-radius:8px;padding:10px 12px;margin:16px 0 0;font-size:15px}
</style></head><body><main class="c"><div class="h"><svg width="22" height="26" viewBox="0 0 26 30" aria-hidden="true"><rect x="1" y="1" width="24" height="28" rx="3" fill="#2340d8"/><rect x="1" y="7" width="24" height="2" fill="#e5322d"/></svg>Margin</div>
<h1>Welcome back</h1><p>Margin is private. Sign in with the account you were given.</p>
${msg ? `<div class="e" role="alert">${esc(msg)}</div>` : ''}
<form method="post" action="/login"><label for="u">Username</label><input id="u" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required value="${esc(user)}">
<label for="p">Password</label><input id="p" name="password" type="password" autocomplete="current-password" required>
<button type="submit">Sign in</button></form></main></body></html>`;

function serveFile(res, urlPath) {
  const rel = urlPath === '/' ? '/index.html' : urlPath;
  const file = path.join(APP_DIR, rel);
  if (!file.startsWith(APP_DIR)) return send(res, 404, 'Not found');
  fs.readFile(file, (err, data) => {
    if (err) return send(res, 404, 'Not found');
    const type = TYPES[path.extname(file)] || 'application/octet-stream';
    const cache = rel === '/sw.js' || rel === '/index.html' ? 'no-cache' : 'private, max-age=300';
    send(res, 200, data, type, { 'Cache-Control': cache, ...(rel === '/sw.js' ? { 'Service-Worker-Allowed': '/' } : {}) });
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    const p = url.pathname;

    if (p === '/login' && req.method === 'GET') {
      if (userOf(req)) { res.writeHead(302, { Location: '/' }); return res.end(); }
      return send(res, 200, loginPage(), 'text/html; charset=utf-8', { 'Cache-Control': 'no-store' });
    }
    if (p === '/login' && req.method === 'POST') {
      const ip = clientIp(req);
      if (tooMany(ip)) return send(res, 429, loginPage('Too many attempts. Please wait 15 minutes and try again.'), 'text/html; charset=utf-8');
      const f = new URLSearchParams(await readBody(req, 4096));
      const username = (f.get('username') || '').trim().toLowerCase();
      const user = await store.checkPassword(username, f.get('password') || '');
      if (!user) { failed(ip); return send(res, 401, loginPage('That username and password do not match.', username), 'text/html; charset=utf-8'); }
      fails.delete(ip);
      setCookie(req, res, store.createSession(user, MAX_AGE), MAX_AGE);
      res.writeHead(303, { Location: '/' }); return res.end();
    }
    if (p === '/logout' && req.method === 'POST') {
      setCookie(req, res, '', 0); res.writeHead(303, { Location: '/login' }); return res.end();
    }

    if (PUBLIC.has(p)) return serveFile(res, p);

    const user = userOf(req);

    if (p.startsWith('/api/')) {
      if (!user) return json(res, 401, { error: 'signed out' });
      // API writes must be same-origin JSON (blocks cross-site form posts).
      if (req.method !== 'GET' && !(req.headers['content-type'] || '').startsWith('application/json')) return json(res, 415, { error: 'json only' });
      if (p === '/api/me' && req.method === 'GET') return json(res, 200, { user: user.username, name: user.name });
      if (p === '/api/state' && req.method === 'GET') return json(res, 200, store.readState(user.username));
      if (p === '/api/state' && req.method === 'PUT') {
        const body = JSON.parse(await readBody(req, MAX_STATE));
        if (!body || typeof body.state !== 'object' || !body.state) return json(res, 400, { error: 'bad state' });
        return json(res, 200, store.writeState(user.username, body.state));
      }
      if (p === '/api/password' && req.method === 'POST') {
        const body = JSON.parse(await readBody(req, 4096));
        if (!(await store.checkPassword(user.username, body.current || ''))) return json(res, 403, { error: 'Current password is wrong.' });
        if (String(body.next || '').length < 8) return json(res, 400, { error: 'Use at least 8 characters.' });
        const u = await store.setPassword(user.username, body.next);
        setCookie(req, res, store.createSession(u, MAX_AGE), MAX_AGE);
        return json(res, 200, { ok: true });
      }
      if (p === '/api/briefing' && req.method === 'GET') {
        // Latest briefing, or a past one with ?id=YYYY-MM-DDTHHMM. Also returns the list of past ones.
        let files = [];
        try { files = fs.readdirSync(BRIEF_DIR).filter(f => /^\d{4}-\d\d-\d\dT\d{4}\.json$/.test(f)).sort().reverse(); } catch {}
        const want = url.searchParams.get('id');
        const file = want ? (files.includes(want + '.json') ? want + '.json' : null) : files[0];
        if (!file) return json(res, 404, { error: 'No briefing yet.', list: [] });
        try { return json(res, 200, { ...JSON.parse(fs.readFileSync(path.join(BRIEF_DIR, file), 'utf8')), list: files.slice(0, 30).map(f => f.slice(0, -5)) }); }
        catch { return json(res, 500, { error: 'Briefing could not be read.' }); }
      }
      return json(res, 404, { error: 'not found' });
    }

    if (p === '/' || isPrivate(p)) {
      if (!user) {
        if (p === '/' || p === '/index.html') { res.writeHead(302, { Location: '/login', 'Cache-Control': 'no-store' }); return res.end(); }
        return send(res, 401, 'Sign in required');
      }
      return serveFile(res, p);
    }
    send(res, 404, 'Not found');
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(res, e.message === 'too large' ? 413 : 400, 'Bad request');
  }
});

store.init();
server.listen(PORT, HOST, () => console.log(`Margin listening on http://${HOST}:${PORT} (app ${APP_DIR}, data ${store.DATA_DIR})`));
