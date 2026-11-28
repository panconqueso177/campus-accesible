# Pasos de la práctica DevOps — CampusAccesible

Práctica de integración continua (GitHub Actions), pruebas y despliegue reproducible.
Los comandos están escritos para **PowerShell (Windows)**: ejecutar uno por línea, sin `&&`.

## Objetivo
Mostrar que cada cambio se prueba y construye automáticamente, que un error se detecta antes de llegar a `main`, que la aplicación se puede ejecutar de forma reproducible y que se puede volver a una versión estable.

## Requisitos
- Git, Node.js 20 o superior (probado con 22). Docker Desktop es opcional.
- Cuenta de GitHub con acceso al repositorio y un compañero como colaborador (revisión entre pares).

## Estrategia de ramas
- `main`: estable; solo recibe cambios por Pull Request con CI en verde y una aprobación.
- `feat/HU-xx-nombre`: una rama por historia.
- Versiones estables con etiquetas: `v1.0.0`, `v1.0.1`.

## Pasos

### 1. Preparar el repositorio local
```powershell
git clone https://github.com/panconqueso177/campus-accesible.git
cd campus-accesible
npm ci
npm test
npm run build
```
Resultado esperado: `pass 9`, `fail 0` y `Build OK`.

### 2. Línea base en verde
El push de `main` dispara el workflow `.github/workflows/ci.yml`. En la pestaña **Actions** debe verse una ejecución verde.

### 3. Fallo controlado (rojo)
La rama `feat/HU-02-validacion-foto` contiene un commit que cambia `<=` por `<` en `src/validar.js`, de modo que una foto de exactamente 5 MB se rechaza (contra el criterio CA-02).
```powershell
git push origin 6f0d1ba:refs/heads/feat/HU-02-validacion-foto
```
Abrir un Pull Request hacia `main`. El pipeline falla en el paso **Ejecutar pruebas**. Guardar el enlace y una captura.

### 4. Corrección (verde)
```powershell
git push origin feat/HU-02-validacion-foto
```
Se sube el commit `597d9b0`, que restaura `<=`. El pipeline pasa a verde. Guardar el enlace y una captura.

### 5. Revisión entre pares
Un compañero revisa *Files changed*, comenta y pulsa **Approve**. Después se hace **Merge**. El PR se relaciona con la historia HU-02, el criterio CA-02 y las pruebas de `validar.test.js`.

### 6. Etiqueta de versión estable
```powershell
git fetch origin
git checkout main
git reset --hard origin/main
npm version patch -m "chore: version %s"
git push origin main --follow-tags
```

### 7. Secreto
Crear `ADMIN_TOKEN` en *Settings → Secrets and variables → Actions*. El valor nunca va en el código ni en capturas; localmente se define como variable de entorno.

### 8. Ejecutar y verificar la aplicación
```powershell
$env:ADMIN_TOKEN = "valor-de-prueba"
$env:PORT = "3000"
npm start
```
En otra ventana:
```powershell
curl.exe localhost:3000/health
curl.exe localhost:3000/version
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/reportes -Body '{"categoria":"rampa","ubicacion":"Edificio A","descripcion":"Desnivel de 10 cm en la entrada"}'
Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/reportes -Body '{"categoria":"rampa"}'
```
- Recorrido principal: devuelve un código `CA-000001` con estado «Recibido».
- Caso de error: devuelve `422` con mensajes por campo.
- Sin token, `GET /api/reportes` devuelve `403`.

Con Docker (opcional): `docker compose up --build` y `curl.exe localhost:3000/health`.

### 9. Recuperación de una versión estable
```powershell
git tag
git checkout v1.0.0
npm test
git checkout main
```
Al situarse en `v1.0.0` las 9 pruebas pasan. En producción se revierte con `git revert` y un PR, o redesplegando la etiqueta anterior.

## Qué comprueba cada etapa del pipeline
| Etapa | Qué comprueba |
|---|---|
| `npm ci` | Instalación limpia y reproducible |
| `npm test` | Criterios de aceptación de HU-02 y HU-03, caso de error y secreto |
| `npm run build` | Que el código compila y se genera la información de versión |
| Imagen Docker + humo | Que el contenedor arranca y responde en `/health` |

## Evidencias que se entregan
Enlaces o capturas de: ejecución fallida, ejecución exitosa, Pull Request aprobado, lista de secretos (sin valores), aplicación funcionando, y retorno a `v1.0.0`. Demo de 3 a 5 minutos.

## Trazabilidad
| Historia | Criterio | Prueba |
|---|---|---|
| HU-02 | CA-01: código único y estado «Recibido» | `api.test.js` — recorrido principal |
| HU-02 | CA-02: error por campo y foto JPG/PNG de hasta 5 MB | `validar.test.js`, `api.test.js` — caso de error |
| HU-03 | CA-02: «no encontrado» sin filtrar datos | `api.test.js` — 404 |
