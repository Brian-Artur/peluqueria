import type { Tramo, TramoTurno } from "@peluqueria/compartido";

// Une tramos del local seguidos (9–14 y 14–20 son un bloque 9–20): si no, un turno
// de 13 a 15 parecería fuera de horario aunque el salón no cierre en medio.
function bloquesAbiertos(tramosLocal: Tramo[]): Tramo[] {
  const bloques: Tramo[] = [];
  for (const tramo of tramosLocal) {
    const ultimo = bloques[bloques.length - 1];
    if (ultimo && ultimo.cierra === tramo.abre) {
      ultimo.cierra = tramo.cierra;
    } else {
      bloques.push({ ...tramo });
    }
  }
  return bloques;
}

// Las horas "HH:MM" se comparan bien como texto.
export function fueraDeHorario(tramosEmpleado: TramoTurno[], tramosLocal: Tramo[]): boolean {
  const bloques = bloquesAbiertos(tramosLocal);
  for (const tramo of tramosEmpleado) {
    const dentro = bloques.some((bloque) => bloque.abre <= tramo.entra && tramo.sale <= bloque.cierra);
    if (!dentro) return true;
  }
  return false;
}
