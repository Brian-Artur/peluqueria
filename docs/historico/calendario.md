---
tipo: nota
estado: activo
tags: [proyecto, peluqueria, frontend]
---

> **Histórico.** Nota de la bóveda personal (v1–v2). El estado y lo estable están en `docs/contexto.md` y los demás documentos de `docs/`; si algo de aquí los contradice, ganan ellos.
# El calendario (frontend)

Rejilla semanal en CSS Grid escrita a mano, sin librería de calendario.

![calendario-semanal.png](../_assets/calendario-semanal.png)

## Rejilla

- 8 columnas: 1 de etiquetas de hora + 7 días.
- 133 filas: 1 de cabecera + 132 franjas de 5 min.
- La malla fina de 5 min está por debajo; las líneas solo se ven en las horas en punto.
- Cada cita se posiciona por columna (día) y por filas (inicio → fin). **La altura del bloque es la duración.**
- Estados con color: reservada azul, completada verde, cancelada gris tachada.

## Componentes

En `src/calendario/`: `CabeceraDias`, `Rejilla`, `FilaHora`, `TarjetaCita`, `ControlesSemana`, `Panel`.
Auxiliares: `constantes.ts`, `posicion.ts`, `fechas.ts`. Tipos en `src/tipos.ts`.

## Navegación de semanas

Estado `lunesVisible` en `Calendario`, con botones de ±7 días.

## Panel

- Click en celda vacía → crear cita: selectores de cliente y servicio + POST.
- Click en tarjeta → ver los datos y cancelar.
- Mover cita con `<input type="datetime-local">`: **a medias**, ver [estado-actual](estado-actual.md).

## Fechas

BD y API en UTC; el navegador convierte a hora local solo para mostrar y para el `datetime-local`. `Date` nativo, sin librería de fechas.

## Aparcado

- **Granularidad de 5 min al crear** — hoy el click resuelve a la hora en punto.
- Arrastrar citas: [ideas-futuras](ideas-futuras.md).
