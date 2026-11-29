'use strict';
// Ciclo 2 de TDD — RN-04 / HU-05 CA-01:
// el estado de un reporte solo avanza; puede saltar un paso, pero no retroceder.
const test = require('node:test');
const assert = require('node:assert/strict');
const { puedeTransicionar } = require('../src/reglas');

test('HU-05 CA-01: permite avanzar de Recibido a En revisión', () => {
  assert.equal(puedeTransicionar('Recibido', 'En revisión'), true);
});

test('HU-05 CA-01: permite saltar de Recibido a En reparación', () => {
  assert.equal(puedeTransicionar('Recibido', 'En reparación'), true);
});

test('RN-04: no permite retroceder de En reparación a Recibido', () => {
  assert.equal(puedeTransicionar('En reparación', 'Recibido'), false);
});

test('RN-04: no permite salir del estado final Resuelto', () => {
  assert.equal(puedeTransicionar('Resuelto', 'En revisión'), false);
});

test('RN-04: rechaza estados desconocidos en lugar de asumir una transición', () => {
  assert.equal(puedeTransicionar('Recibido', 'Cerrado'), false);
  assert.equal(puedeTransicionar('Pendiente', 'Recibido'), false);
});
