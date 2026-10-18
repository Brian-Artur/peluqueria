---
tipo: nota
estado: activo
tags: [proyecto, peluqueria, versiones]
---

> **Histórico.** Nota de la bóveda personal (v1–v2). El estado y lo estable están en `docs/contexto.md` y los demás documentos de `docs/`; si algo de aquí los contradice, ganan ellos.
# Roadmap v1

## v0 — esqueleto del monorepo

1. Crear la estructura: React | Node + Express | MariaDB (docker compose).
2. Inicializar Git.
3. El `.gitignore` raíz.
4. El `README.md` de una línea.
5. El primer commit.

![esqueleto-monorepo.excalidraw.svg](../_assets/esqueleto-monorepo.excalidraw.svg)

## v1 — los pasos que se siguieron

- Contenedor de la base de datos, con `db.env` para la contraseña de *root* y la del usuario-app. El usuario *root* se llama así siempre; el de la app da igual cómo se llame.
- `docker-compose.yml` y carpeta `initdb/` con los `.sql` que se ejecutan en la primerísima instancia del volumen, montada con `./initdb:/docker-entrypoint-initdb.d`.
- Backend: `npm init -y`. Producción express + mysql2; desarrollo typescript, @types/node, @types/express y tsx.
- Primer objetivo, un `/health` honesto: `src/db.ts` (el pool), `src/routes/health.ts` (la ruta), `src/index.ts` (arranca el servidor), más el `.env` con dotenv.
- De ahí, del `/health` a un servicio con rutas.

![backend-health.png](../_assets/backend-health.png)

## Construido

- **Infraestructura** — MariaDB 12 en Docker con el puerto atado a loopback; el bypass de UFW que hace Docker se resolvió con el binding en el compose, no tocando el firewall. Detalle en [decisiones](decisiones.md).
- **Modelo y backend** — completos para v1: [modelo-datos](modelo-datos.md).
- **Frontend** — calendario, navegación de semanas y panel de crear / ver / cancelar: [calendario](calendario.md).

## Qué falta para cerrar v1.0

1. Terminar y verificar **mover cita** — [estado-actual](estado-actual.md).
2. **Filtrar tarjetas por semana visible**.
3. **Pulido estético**: texto desbordado en citas de 30 min, "cancelada" se ve medio azul, definir el tema de color.
