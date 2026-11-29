'use strict';
// Ciclo 3 de TDD — RN-07 / HU-04 CA-03:
// un reporte Crítico que sigue en «Recibido» después de 24 h está «Vencido».
const test = require('node:test');
const assert = require('node:assert/strict');
const { esVencido } = require('../src/reglas');

const AHORA = new Date('2026-11-30T12:00:00.000Z');
const hace = (horas) => new Date(AHORA.getTime() - horas * 60 * 60 * 1000).toISOString();

test('HU-04 CA-03: un crítico recibido hace 25 h está vencido', () => {
  assert.equal(esVencido({ severidad: 'Crítica', estado: 'Recibido', creadoEn: hace(25) }, AHORA), true);
});

test('HU-04 CA-03: un crítico recibido hace exactamente 24 h todavía no está vencido', () => {
  assert.equal(esVencido({ severidad: 'Crítica', estado: 'Recibido', creadoEn: hace(24) }, AHORA), false);
});

test('HU-04 CA-03: un crítico que ya está En revisión no está vencido', () => {
  assert.equal(esVencido({ severidad: 'Crítica', estado: 'En revisión', creadoEn: hace(25) }, AHORA), false);
});

test('HU-04 CA-03: un reporte de severidad Alta no se marca vencido', () => {
  assert.equal(esVencido({ severidad: 'Alta', estado: 'Recibido', creadoEn: hace(25) }, AHORA), false);
});

test('HU-04 CA-03: una fecha inválida no produce un falso vencimiento', () => {
  assert.equal(esVencido({ severidad: 'Crítica', estado: 'Recibido', creadoEn: 'no-es-fecha' }, AHORA), false);
});
