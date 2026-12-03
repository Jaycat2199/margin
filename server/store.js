// Margin storage: users, signed session tokens and per-user state, kept as JSON files in DATA_DIR.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data'));
const USERS = path.join(DATA_DIR, 'users.json');
const SECRET = path.join(DATA_DIR, 'secret.key');
const STATE_DIR = path.join(DATA_DIR, 'state');
let secret;

const writeAtomic = (file, text) => { const tmp = file + '.' + process.pid + '.tmp'; fs.writeFileSync(tmp, text, { mode: 0o600 }); fs.renameSync(tmp, file); };
const readUsers = () => { try { return JSON.parse(fs.readFileSync(USERS, 'utf8')); } catch { return {}; } };
const saveUsers = u => writeAtomic(USERS, JSON.stringify(u, null, 2));
const validName = n => /^[a-z0-9][a-z0-9._-]{1,31}$/.test(n);

function init() {
  fs.mkdirSync(STATE_DIR, { recursive: true, mode: 0o700 });
  if (!fs.existsSync(SECRET)) writeAtomic(SECRET, crypto.randomBytes(32).toString('hex'));
  secret = fs.readFileSync(SECRET, 'utf8').trim();
  if (!fs.existsSync(USERS)) saveUsers({});
}

const scrypt = (pw, salt) => new Promise((ok, bad) => crypto.scrypt(pw, salt, 64, { N: 16384, r: 8, p: 1 }, (e, k) => e ? bad(e) : ok(k)));

async function setPassword(username, password, name) {
  const users = readUsers();
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(password, salt);
  const prev = users[username] || { name: name || username, created: new Date().toISOString(), tv: 0 };
  users[username] = { ...prev, name: name || prev.name, salt: salt.toString('hex'), hash: hash.toString('hex'), tv: (prev.tv || 0) + 1 };
  saveUsers(users);
  return { username, ...users[username] };
}

async function checkPassword(username, password) {
  const u = readUsers()[username];
  // Always run scrypt so response time does not reveal whether a username exists.
  const hash = await scrypt(password, u ? Buffer.from(u.salt, 'hex') : Buffer.alloc(16));
  if (!u) return null;
  const ok = crypto.timingSafeEqual(hash, Buffer.from(u.hash, 'hex'));
  return ok ? { username, ...u } : null;
}

// Session token: username.tokenVersion.expiry.hmac  (resetting a password bumps tokenVersion and signs everyone out)
const sign = s => crypto.createHmac('sha256', secret).update(s).digest('base64url');
function createSession(user, maxAge) {
  const body = `${user.username}.${user.tv}.${Math.floor(Date.now() / 1000) + maxAge}`;
  return body + '.' + sign(body);
}
function verifySession(token) {
  if (!token) return null;
  const i = token.lastIndexOf('.');
  if (i < 0) return null;
  const body = token.slice(0, i), mac = token.slice(i + 1);
  const good = sign(body);
  if (mac.length !== good.length || !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(good))) return null;
  const [username, tv, exp] = body.split('.');
  if (+exp < Date.now() / 1000) return null;
  const u = readUsers()[username];
  if (!u || String(u.tv) !== tv) return null;
  return { username, name: u.name };
}

const stateFile = username => path.join(STATE_DIR, username + '.json');
function readState(username) {
  try { return JSON.parse(fs.readFileSync(stateFile(username), 'utf8')); } catch { return { state: null, updatedAt: null }; }
}
function writeState(username, state) {
  const rec = { state, updatedAt: new Date().toISOString() };
  writeAtomic(stateFile(username), JSON.stringify(rec));
  return { updatedAt: rec.updatedAt };
}

function removeUser(username) {
  const users = readUsers();
  if (!users[username]) return false;
  delete users[username];
  saveUsers(users);
  try { fs.unlinkSync(stateFile(username)); } catch {}
  return true;
}

module.exports = { DATA_DIR, init, readUsers, validName, setPassword, checkPassword, createSession, verifySession, readState, writeState, removeUser };
