---
tipo: nota
estado: activo
tags: [proyecto, peluqueria, decisiones]
---

> **Histórico.** Nota de la bóveda personal (v1–v2). El estado y lo estable están en `docs/contexto.md` y los demás documentos de `docs/`; si algo de aquí los contradice, ganan ellos.
# Decisiones cerradas

No se re-litigan. Si alguna se replantea, es decisión mía.

## Stack y entorno

- Kubuntu, VS Code, Node v24, fish shell. Git + GitHub, monorepo.
- **Backend**: Express + TypeScript + Zod + mysql2.
- **Frontend**: React + Vite + TypeScript.
- **MariaDB 12** en Docker, puerto **3305** en desarrollo, atado a loopback. Pasará a 3306 en producción vía `.env`.
- Esquema y semilla versionados en `infra/mariadb/initdb/`, con prefijos numéricos que fuerzan el orden de ejecución. Se ejecutan solos al arrancar con volumen vacío: mismo `docker compose up`, misma BD en cualquier máquina.
- Credenciales fuera del repo, en `db.env` gitignored. Usuario de app (`peluqueria_app`) separado de root, privilegio mínimo.
- El proxy de Vite reenvía `/api` al backend en desarrollo, para evitar CORS; en producción lo resolverá Nginx.

## Backend

- Capas: **repository** (solo SQL, consultas parametrizadas, anti-inyección) → **service** (negocio, sin saber nada de HTTP) → **router** (valida forma con Zod y traduce a HTTP).
- Errores tipados con middleware central, el último en montarse: `ErrorNoEncontrado` → 404, `ErrorConflicto` → 409.
- `/health` comprueba de verdad la conexión a la BD, no devuelve un OK de mentira.

## Frontend

- `Seleccion` es una unión discriminada: `{ tipo: "hueco"; inicio: Date } | { tipo: "cita"; id: number }`, y `null` = panel cerrado.
- Se guardan IDs, no objetos. El objeto se recupera con `.find()` sobre la lista viva.
- El estado vive en el ancestro común más bajo: `citas`, `clientes`, `servicios`, `lunesVisible` y `seleccion` en `Calendario`; los campos de formulario, dentro de `Panel`.
- El hijo avisa, el padre decide. Las hojas reportan, `Calendario` hace los fetch y refresca.
- Refrescar desde el servidor tras crear, mover o cancelar. **Nunca parchear el estado local.**
- La UI respeta la máquina de estados del backend: mover y cancelar solo si `estado === "reservada"`.
- Fechas en UTC al viajar; conversión explícita a local solo para mostrar y para el `datetime-local`.
- `Date` nativo, sin date-fns. Calendario en CSS Grid a mano, sin librería de calendario.
- CSS Modules como plan de estilo.

## Deuda anotada — no "arreglar" por sorpresa

- El orden de la semana está escrito en dos sitios: `DIAS` por posición de array y `getDay()` por fecha real, con puente en `columnaDeDia()`.
