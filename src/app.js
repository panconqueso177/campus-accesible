'use strict';
const http = require('node:http');
const { validarReporte } = require('./validar');
const pkg = require('../package.json');

function crearServidor({ adminToken = process.env.ADMIN_TOKEN } = {}) {
  const reportes = new Map();
  let contador = 0;

  const json = (res, code, body) => {
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(body));
  };

  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const log = (code) => console.log(JSON.stringify({ t: new Date().toISOString(), m: req.method, p: url.pathname, s: code }));
    const send = (code, body) => { log(code); json(res, code, body); };

    if (req.method === 'GET' && url.pathname === '/health') return send(200, { estado: 'ok' });
    if (req.method === 'GET' && url.pathname === '/version') {
      return send(200, { version: pkg.version, commit: process.env.APP_COMMIT || 'local' });
    }

    // HU-01/HU-02: crear reporte
    if (req.method === 'POST' && url.pathname === '/api/reportes') {
      let raw = '';
      req.on('data', (c) => (raw += c));
      req.on('end', () => {
        let datos;
        try { datos = JSON.parse(raw); } catch { return send(400, { errores: { cuerpo: 'JSON inválido' } }); }
        const errores = validarReporte(datos);
        if (Object.keys(errores).length) return send(422, { errores });
        const codigo = 'CA-' + String(++contador).padStart(6, '0');
        const r = { codigo, estado: 'Recibido', creado: new Date().toISOString(), ...datos };
        reportes.set(codigo, r);
        return send(201, { codigo, estado: r.estado });
      });
      return;
    }

    // HU-03: consultar estado por código (sin filtrar datos si no existe)
    const m = url.pathname.match(/^\/api\/reportes\/(CA-\d{6})$/);
    if (req.method === 'GET' && m) {
      const r = reportes.get(m[1]);
      if (!r) return send(404, { mensaje: 'Reporte no encontrado' });
      return send(200, { codigo: r.codigo, estado: r.estado, categoria: r.categoria, creado: r.creado });
    }

    // Listado completo: protegido con secreto del entorno (ADMIN_TOKEN)
    if (req.method === 'GET' && url.pathname === '/api/reportes') {
      if (!adminToken || req.headers['authorization'] !== `Bearer ${adminToken}`) return send(403, { mensaje: 'Acceso denegado' });
      return send(200, [...reportes.values()]);
    }
    return send(404, { mensaje: 'Ruta no encontrada' });
  });
}
module.exports = { crearServidor };
