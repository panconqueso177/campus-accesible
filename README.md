# CampusAccesible — API mínima (Kanban–XP)

API para **reportar** (HU-01/HU-02) y **consultar** (HU-03) barreras de accesibilidad en el campus.
Proyecto de Modelado Ágil de Software, ULEAM 2026-2. Equipo: Bryan Chiquito, Juliana Alcívar, Diego Paucar.

## Requisitos
- Node.js 20 o superior (probado con 22). No tiene dependencias externas.
- Opcional: Docker 24+ para el entorno reproducible.

## Ejecutar en local
```bash
cp .env.example .env        # y cambia ADMIN_TOKEN
npm ci
npm test                    # pruebas automáticas
npm run build               # comprueba la compilación y genera dist/build-info.json
ADMIN_TOKEN=mi-secreto npm start   # http://localhost:3000
```

## Ejecutar con Docker (entorno reproducible)
```bash
ADMIN_TOKEN=mi-secreto docker compose up --build
curl http://localhost:3000/health
```

## Endpoints
| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/reportes` | Crea un reporte. Devuelve `201` con `codigo` y estado «Recibido», o `422` con errores por campo |
| GET | `/api/reportes/CA-000001` | Consulta el estado de un reporte (`404` si no existe) |
| GET | `/api/reportes` | Lista todos. Requiere `Authorization: Bearer <ADMIN_TOKEN>` |
| GET | `/health`, `/version` | Estado y versión desplegada |

Ejemplo:
```bash
curl -X POST localhost:3000/api/reportes -d '{"categoria":"rampa","ubicacion":"Edificio A","descripcion":"Desnivel de 10 cm en la entrada"}'
```

## Estrategia de ramas
- `main`: siempre estable y desplegable; solo recibe cambios por Pull Request con CI en verde y una aprobación de un compañero.
- `feat/HU-xx-nombre`: una rama por historia. `fix/nombre`: correcciones.
- Commits con el ID de la historia: `feat(HU-02): valida el tamaño de la foto`.
- Versiones estables se marcan con etiquetas (`v1.0.0`, `v1.0.1`) para poder volver atrás.

## Secretos
Nunca se suben valores a Git. `ADMIN_TOKEN` se define como variable de entorno (local: `.env`, ignorado por Git; GitHub: *Settings → Secrets and variables → Actions*).

## Trazabilidad
| Historia | Criterio | Prueba |
|---|---|---|
| HU-02 | CA-01 reporte con código y estado «Recibido» | `api.test.js` — recorrido principal |
| HU-02 | CA-02 error por campo y foto JPG/PNG ≤ 5 MB | `validar.test.js`, `api.test.js` — caso de error |
| HU-03 | CA-02 «no encontrado» sin filtrar datos | `api.test.js` — 404 |
| HU-04 | CA-03 crítico en «Recibido» > 24 h marcado «Vencido» | `tdd-03-vencimiento.test.js` — `esVencido` |
| HU-05 | CA-01 el estado solo avanza (RN-04) | `tdd-02-transiciones.test.js` — `puedeTransicionar` |
| HU-05 | CA-02 nota de cierre ≥ 20 caracteres (RN-05) | `tdd-01-nota-cierre.test.js` — `validarNotaCierre` |

## Reglas de dominio construidas con TDD
`src/reglas.js` concentra tres reglas puras del dominio, cada una con su ciclo
rojo → verde → refactorización documentado en `docs/evidencias-tdd/`:

| Regla | Función | Ciclo | Evidencia |
|---|---|---|---|
| RN-05: nota de cierre ≥ 20 caracteres | `validarNotaCierre` | 1 | `01-rojo.txt`, `01-verde.txt`, `01-refactor.txt` |
| RN-04: el estado solo avanza | `puedeTransicionar` | 2 | `02-rojo.txt`, `02-verde.txt`, `02-refactor.txt` |
| RN-07 / CA-04.3: crítico > 24 h vencido | `esVencido` | 3 | `03-rojo.txt`, `03-verde.txt`, `03-refactor.txt` |

La suite completa se ejecuta con `npm test` (22 pruebas) y el pipeline de
GitHub Actions la corre antes de construir la imagen Docker.
