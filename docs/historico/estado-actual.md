---
tipo: nota
estado: activo
tags: [proyecto, peluqueria, estado]
---

> **Histórico.** Nota de la bóveda personal (v1–v2). El estado y lo estable están en `docs/contexto.md` y los demás documentos de `docs/`; si algo de aquí los contradice, ganan ellos.
# Dónde estoy exactamente

## A medias: "mover cita" con `<input type="datetime-local">`

El código está escrito pero **sin verificar ni commitear**. Quedaban tres ajustes en `Panel.tsx`:

1. Importar `fechaParaInput` (debe vivir en `fechas.ts`).
2. Declarar `const [nuevoInicio, setNuevoInicio] = useState("")`.
3. Corregir el tipo de la prop: `onMover: (id: number, inicio: string) => void` (estaba como `() => void`).

**Pendiente de verificar**: la ida y vuelta de zona horaria — guardar 10:00 y releer 10:00, sin desplazamiento de ±1 h.

## Bloqueo sin resolver

Al arrancar, Vite saltó al puerto 5174 (el 5173 estaba ocupado) y el calendario aparecía vacío. La hipótesis, sin confirmar, era que el backend no estaba levantado o no conectaba a MariaDB en el 3305.

Primer comando al retomar:

```bash
curl http://localhost:4000/health
```

## Tareas próximas

- [ ] Terminar y verificar mover cita.
- [ ] **Filtrar tarjetas por semana visible** (front, pronto) — `.filter` en `Calendario`. Hoy las citas se posicionan solo por día-de-la-semana y hora, así que se ven en todas las semanas.
- [ ] **Cargar citas por rango de fechas** (back, más adelante) — `useEffect` dependiente de `lunesVisible`. Hoy se traen todas de una vez.
- [ ] Pulido estético: texto desbordado en citas de 30 min, color de "cancelada", tema general.

Lo que falta para cerrar la versión, en [roadmap-v1](roadmap-v1.md).
