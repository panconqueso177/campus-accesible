'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { validarReporte, MAX_FOTO_BYTES } = require('../src/validar');

const base = { categoria: 'rampa', ubicacion: 'Edificio A, entrada', descripcion: 'La rampa tiene un desnivel de 10 cm' };

test('HU-02 CA-01: un reporte completo es válido', () => {
  assert.deepStrictEqual(validarReporte(base), {});
});
test('HU-02 CA-02: falta categoría -> error por campo', () => {
  assert.ok(validarReporte({ ...base, categoria: undefined }).categoria);
});
test('HU-02 CA-02: foto PDF es rechazada', () => {
  assert.ok(validarReporte({ ...base, foto: { tipo: 'application/pdf', bytes: 1000 } }).foto);
});
test('HU-02 CA-02: foto de exactamente 5 MB es aceptada (límite inclusivo)', () => {
  assert.deepStrictEqual(validarReporte({ ...base, foto: { tipo: 'image/png', bytes: MAX_FOTO_BYTES } }), {});
});
test('HU-02 CA-02: foto de más de 5 MB es rechazada', () => {
  assert.ok(validarReporte({ ...base, foto: { tipo: 'image/jpeg', bytes: MAX_FOTO_BYTES + 1 } }).foto);
});
