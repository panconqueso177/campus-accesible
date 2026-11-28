'use strict';
// "Construcción": comprueba que todo el código compila y deja un archivo con la versión.
const fs = require('node:fs');
const { execSync } = require('node:child_process');
for (const f of ['src/app.js', 'src/validar.js', 'src/server.js']) execSync(`node --check ${f}`);
fs.mkdirSync('dist', { recursive: true });
const info = { version: require('../package.json').version, commit: process.env.GITHUB_SHA || 'local', fecha: new Date().toISOString() };
fs.writeFileSync('dist/build-info.json', JSON.stringify(info, null, 2));
console.log('Build OK', info);
