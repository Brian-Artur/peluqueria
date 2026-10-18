---
tipo: nota
estado: activo
tags: [proyecto, peluqueria, bd, api]
---

> **Histórico.** Nota de la bóveda personal (v1–v2). El estado y lo estable están en `docs/contexto.md` y los demás documentos de `docs/`; si algo de aquí los contradice, ganan ellos.
# Modelo de datos y API (v1)

## Tablas

- `cliente` (id, nombre, telefono) — el teléfono es opcional (permite NULL) y **texto**, no número.
- `servicio` (id, nombre, duracion_min, precio) — es catálogo. `precio` todavía no se usa, pero está preparado.
- `cita` (id, cliente_id, servicio_id, inicio, fin, estado)
	- FK a cliente y servicio → integridad referencial a nivel de motor.
	- `estado` ENUM (`reservada` / `cancelada` / `completada`): soft-delete, cancelar no borra. Es una máquina de estados.
	- `inicio` y `fin` **congelados en la cita** (patrón snapshot): la cita es dueña de su duración, así que cambiar el catálogo no altera las citas ya creadas.

## Endpoints

**Lectura**

- `GET /api/servicios`
- `GET /api/clientes`
- `GET /api/citas` — con JOIN que resuelve los nombres de cliente y servicio.

**Escritura**

- `POST /api/citas` — Zod valida `cliente_id`, `servicio_id` e `inicio` (string ISO). El `fin` lo calcula el backend.
- `PATCH /api/citas/:id` — mover: solo llega `inicio`, el service recalcula el `fin`.
- `POST /api/citas/:id/cancelar`.

**Reglas de transición, defendidas en el service**: solo se mueven o cancelan citas en estado `reservada`. Si no → 409.

## Lo que v1 NO valida

No hay detección de solapes: v1 asume una sola persona implícita y permite citas superpuestas sin control. Eso llega en [roadmap-v2](roadmap-v2.md) y depende de tablas que todavía no existen.

Antes de proponer cualquier cambio de esquema, mirar aquí y en [decisiones](decisiones.md).
