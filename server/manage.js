#!/usr/bin/env node
// Manage Margin accounts.
//   node server/manage.js add <username> "<Display name>"   creates an account and prints a new password
//   node server/manage.js reset <username>                  sets a new password (signs them out everywhere)
//   node server/manage.js remove <username>                 deletes the account and its saved data
//   node server/manage.js list                              lists accounts
'use strict';
const crypto = require('crypto');
const store = require('./store');

const words = ['amber', 'birch', 'cedar', 'delta', 'ember', 'fable', 'grove', 'harbor', 'ivory', 'juniper', 'kestrel', 'lantern', 'maple', 'north', 'orchard', 'pebble', 'quartz', 'river', 'saffron', 'timber', 'umber', 'valley', 'willow', 'zephyr'];
const newPassword = () => [0, 1, 2].map(() => words[crypto.randomInt(words.length)]).join('-') + '-' + crypto.randomInt(10, 100);

(async () => {
  store.init();
  const [cmd, rawName, display] = process.argv.slice(2);
  const name = (rawName || '').toLowerCase();
  const users = store.readUsers();
  if (cmd === 'list') {
    const rows = Object.entries(users);
    if (!rows.length) return console.log('No accounts yet.');
    for (const [u, d] of rows) console.log(`${u.padEnd(20)} ${d.name.padEnd(24)} created ${d.created.slice(0, 10)}`);
    return;
  }
  if (!['add', 'reset', 'remove'].includes(cmd) || !name) {
    console.log('Usage: node server/manage.js add <username> "<Display name>" | reset <username> | remove <username> | list');
    process.exit(1);
  }
  if (!store.validName(name)) { console.error('Usernames are 2-32 characters: letters, numbers, dot, dash or underscore.'); process.exit(1); }
  if (cmd === 'add') {
    if (users[name]) { console.error(`${name} already exists. Use reset to give them a new password.`); process.exit(1); }
    const pw = newPassword();
    await store.setPassword(name, pw, display || name);
    console.log(`Created ${name}\nPassword: ${pw}\nThey can change it under You > Account once signed in.`);
  } else if (cmd === 'reset') {
    if (!users[name]) { console.error(`No account called ${name}.`); process.exit(1); }
    const pw = newPassword();
    await store.setPassword(name, pw);
    console.log(`New password for ${name}: ${pw}\nThey have been signed out on all devices.`);
  } else if (cmd === 'remove') {
    console.log(store.removeUser(name) ? `Removed ${name} and their saved data.` : `No account called ${name}.`);
  }
})();
