'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { crearServidor } = require('../src/app');

async function conServidor(fn, opts) {
  const s = crearServidor(opts);
  await new Promise((r) => s.listen(0, r));
  const base = `http://127.0.0.1:${s.address().port}`;
  try { await fn(base); } finally { s.close(); }
}
const post = (base, body) => fetch(base + '/api/reportes', { method: 'POST', body: JSON.stringify(body) });
const ok = { categoria: 'ascensor', ubicacion: 'Biblioteca, piso 1', descripcion: 'El ascensor no funciona desde el lunes' };

test('Recorrido principal (HU-02 + HU-03): crear y consultar un reporte', async () => {
  await conServidor(async (b) => {
    const r = await post(b, ok);
    assert.strictEqual(r.status, 201);
    const { codigo, estado } = await r.json();
    assert.match(codigo, /^CA-\d{6}$/);
    assert.strictEqual(estado, 'Recibido');
    const c = await fetch(`${b}/api/reportes/${codigo}`);
    assert.strictEqual(c.status, 200);
    assert.strictEqual((await c.json()).estado, 'Recibido');
  });
});
test('Caso de error (HU-02 CA-02): datos inválidos devuelven 422 con error por campo', async () => {
  await conServidor(async (b) => {
    const r = await post(b, { categoria: 'rampa' });
    assert.strictEqual(r.status, 422);
    const { errores } = await r.json();
    assert.ok(errores.ubicacion && errores.descripcion);
  });
});
test('HU-03 CA-02: código inexistente -> 404 sin filtrar datos', async () => {
  await conServidor(async (b) => {
    const r = await fetch(`${b}/api/reportes/CA-999999`);
    assert.strictEqual(r.status, 404);
    assert.deepStrictEqual(await r.json(), { mensaje: 'Reporte no encontrado' });
  });
});
test('Secreto: el listado exige ADMIN_TOKEN y no se expone sin él', async () => {
  await conServidor(async (b) => {
    assert.strictEqual((await fetch(b + '/api/reportes')).status, 403);
    const r = await fetch(b + '/api/reportes', { headers: { Authorization: 'Bearer token-de-prueba' } });
    assert.strictEqual(r.status, 200);
  }, { adminToken: 'token-de-prueba' });
});
