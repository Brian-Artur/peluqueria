import type { DiaTurnoResuelto, ExcepcionTurno, Turno } from "@peluqueria/compartido";
import { semanaDelCiclo } from "./semanaDelCiclo";
import { turnoVigente } from "./turnoVigente";

// Recibe los turnos y excepciones de un solo empleado. Manda la excepción, luego el turno vigente.
export function resolverTurnoDia(fecha: string, turnos: Turno[], excepciones: ExcepcionTurno[]): DiaTurnoResuelto {
  const excepcion = excepciones.find((dia) => dia.fecha === fecha);
  if (excepcion) {
    return { fecha, tramos: excepcion.tramos, origen: "excepcion", motivo: excepcion.motivo };
  }

  const turno = turnoVigente(turnos, fecha);
  if (!turno) return { fecha, tramos: [], origen: "sin_turno", motivo: null };

  const semana = semanaDelCiclo(turno.desde, fecha, turno.semanas_ciclo);
  const diaSemana = new Date(`${fecha}T00:00:00Z`).getUTCDay();
  const dia = turno.dias.find((actual) => actual.semana === semana && actual.dia_semana === diaSemana);
  return { fecha, tramos: dia?.tramos ?? [], origen: "turno", motivo: null };
}
