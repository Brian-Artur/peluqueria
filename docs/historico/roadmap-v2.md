---
tipo: nota
estado: pausado
tags: [proyecto, peluqueria, versiones]
---

> **Histórico.** Nota de la bóveda personal (v1–v2). El estado y lo estable están en `docs/contexto.md` y los demás documentos de `docs/`; si algo de aquí los contradice, ganan ellos.
# Roadmap v2 y v3+

**v2 está aparcada en bloque, a propósito.** No se toca hasta cerrar v1.

## Regla madre

Casi toda la complejidad de v2 nace de dos recursos que se agotan: **empleados** y **recursos físicos**. Sin ellos, ninguno de los problemas de abajo existe → **van juntos o no van**.

## Modelo: de "una cita = un servicio" a cabecera/líneas

- `cita` pasa a ser el *sobre*: cliente, ventana en el local, estado. Su `fin` será el máximo de sus líneas.
- `cita_servicio` (nueva): cada servicio dentro de una cita, con su empleado, su recurso y su propia ventana inicio/fin. Es lo que permite servicios en paralelo (uñas y tinte a la vez).
- `empleado` y `empleado_skill`: matriz de habilidad y preferencia por servicio; contempla al empleado nuevo al que se está testeando.
- `recurso` (butacas, camillas): contable, y el tipo depende del servicio — depilación pide camilla, no butaca.
- **Migración desde v1 ya probada como no destructiva**: la `cita` conserva su identidad y cada cita vieja genera una línea en `cita_servicio` con empleado NULL.

## Tipos de proceso

- Un servicio puede tener fases: activa, pasiva, e intermedia o de revisión — un tinte que hay que vigilar por si quema, sin estar encima.
- Invariante central: **procesos activos ≤ empleados disponibles**. Los pasivos solo los limitan los recursos físicos, tantos como butacas o camillas haya.
- Es lo que permite el solape *correcto*: dos clientas a la vez sí, si hay recursos y ningún choque de procesos activos.

## Detección de solapes

En v1 no existe. En v2 la pregunta cambia: ya no es "¿esta franja está ocupada?" sino **"¿este empleado y este recurso están libres en esta ventana?"**. Depende enteramente de las tablas nuevas.

## Disponibilidad y horarios variables

- Horario de apertura como dato en BD, no como constante en código: cierre al mediodía, horario de verano distinto, domingos según evento.
- Láser corporal: profesional externo subcontratado, disponible un par de días al mes. Es el caso que rompe el modelo ingenuo.

## v3+ — "muy profesional"

- Estadísticas y dashboard: % de cancelaciones, ocupación, tiempo real frente a estimado (¿se pasó?, ¿llamo a quien libraba?).
- Zona de espera y gestión de cola.
- Congelar el precio en la cita al vender, igual que el `fin` → histórico inmutable de facturación.
