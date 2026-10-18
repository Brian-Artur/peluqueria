---
tipo: nota
estado: idea
tags: [proyecto, peluqueria, futuro]
---

> **Histórico.** Nota de la bóveda personal (v1–v2). El estado y lo estable están en `docs/contexto.md` y los demás documentos de `docs/`; si algo de aquí los contradice, ganan ellos.
# v-futura: arrastrar citas (drag & drop)

- Reintroduce la variante de estado `{ tipo: "moviendo"; id }` en `Seleccion` — descartada en v1 porque el `datetime-local` la hacía innecesaria; con drag sí se justifica.
- Auto-avance de semana: temporizador (`setInterval`) que dispara `setLunesVisible(±7)` mientras el puntero está en la franja lateral, y se cancela al volver al centro. Requiere `useEffect` con limpieza del intervalo.
- Casos borde a resolver: soltar fuera de celda válida, soltar sobre otra cita (colisión), soltar fuera de horario, soltar durante el cambio de semana, eventos táctiles.
- **Prerrequisito**: v1 cerrada, con mover funcionando vía formulario — [estado-actual](estado-actual.md).
