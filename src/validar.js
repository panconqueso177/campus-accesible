'use strict';
// HU-01 / HU-02: reglas de validación del reporte de barrera.
const CATEGORIAS = ['rampa', 'ascensor', 'puerta', 'baño', 'señalización', 'otra'];
const TIPOS_FOTO = ['image/jpeg', 'image/png'];
const MAX_FOTO_BYTES = 5 * 1024 * 1024; // CA-02: foto JPG/PNG <= 5 MB

function validarReporte(d) {
  const errores = {};
  if (!d || typeof d !== 'object') return { categoria: 'Datos inválidos' };
  if (!CATEGORIAS.includes(d.categoria)) errores.categoria = 'Categoría obligatoria o no válida';
  if (!d.ubicacion || String(d.ubicacion).trim().length < 3) errores.ubicacion = 'Ubicación obligatoria';
  if (!d.descripcion || String(d.descripcion).trim().length < 10) errores.descripcion = 'Descripción de al menos 10 caracteres';
  if (d.foto) {
    if (!TIPOS_FOTO.includes(d.foto.tipo)) errores.foto = 'La foto debe ser JPG o PNG';
    else if (!(d.foto.bytes <= MAX_FOTO_BYTES)) errores.foto = 'La foto no puede superar 5 MB';
  }
  return errores;
}
module.exports = { validarReporte, MAX_FOTO_BYTES, CATEGORIAS };
