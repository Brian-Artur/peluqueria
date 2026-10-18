---
tipo: proyecto
estado: activo
tags: [proyecto, web, reservas]
---

> **Histórico.** Nota de la bóveda personal (v1–v2). El estado y lo estable están en `docs/contexto.md` y los demás documentos de `docs/`; si algo de aquí los contradice, ganan ellos.
# peluqueria

## Qué es
App de reservas para una peluquería, en monorepo: React + Vite + TypeScript en el
frontend, Node + Express + Zod en el backend, MariaDB 12 en Docker. El calendario
semanal está hecho a mano en CSS Grid, sin librería de calendario.

## Estado
v1 casi cerrada. Backend completo (crear, mover, cancelar, con errores tipados y
máquina de estados). En el frontend queda "mover cita" escrito pero **sin verificar
ni commitear**, y un bloqueo sin confirmar: el calendario aparecía vacío al saltar
Vite al puerto 5174. Todo v2 está aparcado a propósito.

## Lo siguiente
1. Terminar y verificar mover cita — primer comando al retomar: `curl http://localhost:4000/health`.
2. Filtrar tarjetas por semana visible.
3. Pulido estético y tema de color.

## Notas
- [estado-actual](estado-actual.md) — dónde estoy exactamente, el bloqueo y las tareas próximas. **Empieza por aquí.**
- [decisiones](decisiones.md) — stack y decisiones cerradas de diseño. No re-litigar.
- [modelo-datos](modelo-datos.md) — tablas, estados y endpoints de la API.
- [calendario](calendario.md) — cómo está construido el calendario del frontend.
- [roadmap-v1](roadmap-v1.md) — qué entró en v1 y qué falta para cerrarla.
- [roadmap-v2](roadmap-v2.md) — v2 aparcada en bloque, y v3+.
- [ideas-futuras](ideas-futuras.md) — drag & drop, post-v1.
- [ramas-git](ramas-git.md) — estrategia de ramas.
