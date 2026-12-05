import type { Turno } from "@peluqueria/compartido";

// Los turnos de un empleado no se solapan (validarTurno), así que como mucho uno cumple.
export function turnoVigente(turnos: Turno[], fecha: string): Turno | null {
  const vigente = turnos.find((turno) => turno.desde <= fecha && (turno.hasta === null || fecha <= turno.hasta));
  return vigente ?? null;
}
