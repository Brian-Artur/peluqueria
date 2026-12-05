# Contexto — dónde estoy

> **Este archivo se reescribe, no se amplía.** Solo el estado de ahora. Lo que deja de ser cierto se borra; la historia vive en los tags y commits de Git. Lo estable está en los demás documentos de `docs/`.

Actualizado: **05/12/2026**

| | |
|---|---|
| **Última versión cerrada** | `v4.4.1` (14/10/2026): Horario y Recursos separados a pantalla completa. Antes `v4.4.0` horario del local y `v4.3.0` recursos. |
| **En curso** | **v4.5: turnos** — decisiones tomadas (vigencia sin solapes, ciclo de 1–2 semanas, excepciones, jornada con avisos, permisos, ficha + cuadro; ver [decisiones.md](decisiones.md)). Backend hecho (turnos, días extra, jornada, máximo y `GET /api/turnos/semana`). Siguiente: parte 2, frontend. |
| **Siguiente** | v4.5 turnos · v4.6 ausencias · v4.7 bloqueos · v4.8 plano del local · v4.9 incidencias de clientes. Detalle en el roadmap. |
| **Pendiente de mí** | Usuarios demo para desarrollo: `admin`, `encargado`, `recepcion`, `empleado` (contraseña `demo1234`). Crear el usuario real con `npm run crear-usuario`. El despliegue queda aparcado (el Windows de bot_trading va justo). |

## Para retomar

Todos los comandos, cómo montar desde cero y los usuarios de prueba: [`README.md`](../README.md).

```bash
npm install                      # desde la raíz, si cambiaron dependencias
docker compose -f infra/mariadb/docker-compose.yml up -d
cd backend && npm run migrar     # por si hay migraciones nuevas
cd backend && npm run dev        # y comprobar: curl http://127.0.0.1:3100/health
cd frontend && npm run dev       # http://127.0.0.1:5180
```

## Mapa

- [arquitectura.md](arquitectura.md) — cómo está construido hoy.
- [decisiones.md](decisiones.md) — lo cerrado, la deuda anotada y las lecciones de infraestructura.
- [roadmap.md](roadmap.md) — qué viene, en qué orden, y las decisiones abiertas.
- [dominio.md](dominio.md) — hacia dónde va el sistema: empleados, tiempos, recursos, motor de asignación, dinero, asistentes, plano.
- [`AGENTS.md`](../AGENTS.md) — cómo trabajan Claude y Codex en este repo, y cómo trabajo yo.

## Al cerrar una versión

1. Tag en Git.
2. Esta tabla: reescribir las cuatro filas.
3. [roadmap.md](roadmap.md): moverla a "Hecho" con una línea.
4. Si cambió cómo está construido algo, [arquitectura.md](arquitectura.md); si se tomó una decisión, [decisiones.md](decisiones.md).
