import type { DatosTurno, Turno } from "@peluqueria/compartido";
import { ErrorConflicto } from "../errores";

// Sin fecha de fin el turno sigue para siempre; una fecha lejana deja comparar como texto.
const SIN_FIN = "9999-12-31";

export function validarTurno(datos: DatosTurno, turnos: Turno[], id?: number): void {
  if (datos.hasta !== null && datos.hasta < datos.desde) {
    throw new ErrorConflicto("El turno no puede terminar antes de empezar");
  }
  const hasta = datos.hasta ?? SIN_FIN;
  for (const turno of turnos) {
    if (turno.id === id) continue;
    const hastaOtro = turno.hasta ?? SIN_FIN;
    if (datos.desde <= hastaOtro && turno.desde <= hasta) {
      throw new ErrorConflicto(`El turno se solapa con el que empieza el ${turno.desde}`);
    }
  }
}
