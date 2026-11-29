'use strict';
// Reglas de negocio del dominio CampusAccesible (HU-04 y HU-05).
// Este módulo se construye con TDD estricto: primero la prueba, luego la
// implementación mínima y, por último, la refactorización.

const MIN_NOTA_CIERRE = 20;

const normalizarTexto = (valor) => String(valor ?? '').trim();

function validarNotaCierre(nota) {
  const texto = normalizarTexto(nota);

  if (texto.length >= MIN_NOTA_CIERRE) return { valido: true };

  return {
    valido: false,
    error: `La nota de cierre debe tener al menos ${MIN_NOTA_CIERRE} caracteres`,
  };
}

const ORDEN_ESTADOS = Object.freeze(['Recibido', 'En revisión', 'En reparación', 'Resuelto']);

const indiceEstado = (estado) => ORDEN_ESTADOS.indexOf(estado);
const esEstadoConocido = (indice) => indice >= 0;

function puedeTransicionar(actual, nuevo) {
  const desde = indiceEstado(actual);
  const hasta = indiceEstado(nuevo);

  return esEstadoConocido(desde) && esEstadoConocido(hasta) && hasta > desde;
}

const MS_POR_HORA = 60 * 60 * 1000;
const HORAS_PARA_VENCER = 24;

const estaCriticoSinAtender = (reporte) =>
  reporte?.severidad === 'Crítica' && reporte?.estado === 'Recibido';

const horasTranscurridas = (desde, hasta) =>
  (new Date(hasta).getTime() - new Date(desde).getTime()) / MS_POR_HORA;

function esVencido(reporte, ahora = new Date()) {
  if (!estaCriticoSinAtender(reporte)) return false;

  const horas = horasTranscurridas(reporte.creadoEn, ahora);
  return Number.isFinite(horas) && horas > HORAS_PARA_VENCER;
}

module.exports = { validarNotaCierre, puedeTransicionar, esVencido };
