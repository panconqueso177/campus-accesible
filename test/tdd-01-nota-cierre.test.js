'use strict';
// Ciclo 1 de TDD — RN-05 / HU-05 CA-02:
// cerrar un reporte exige una nota de cierre de al menos 20 caracteres.
const test = require('node:test');
const assert = require('node:assert/strict');
const { validarNotaCierre } = require('../src/reglas');

test('HU-05 CA-02: acepta exactamente 20 caracteres (límite inclusivo)', () => {
  assert.deepEqual(validarNotaCierre('Rampa reparada en A.'), { valido: true });
});

test('HU-05 CA-02: rechaza una nota de 19 caracteres', () => {
  const resultado = validarNotaCierre('Rampa reparada en A');

  assert.equal(resultado.valido, false);
  assert.match(resultado.error, /20/);
});

test('HU-05 CA-02: rechaza una nota vacía o compuesta solo por espacios', () => {
  assert.equal(validarNotaCierre('   ').valido, false);
});
