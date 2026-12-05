import type { DatosTurno, DiaTurno, Turno } from "@peluqueria/compartido";
import { ErrorConflicto } from "../errores";

function ordenarDias(dias: DiaTurno[]): DiaTurno[] {
  const copia = [...dias];
  copia.sort((a, b) => a.semana - b.semana || a.dia_semana - b.dia_semana);
  return copia;
}

function mismosDias(a: DiaTurno[], b: DiaTurno[]): boolean {
  return JSON.stringify(ordenarDias(a)) === JSON.stringify(ordenarDias(b));
}

// Un turno que ya empezó es historia (horas trabajadas): solo se puede cerrar o
// mover su fecha de fin. Para cambiar el horario se cierra y se crea otro.
export function validarCambioTurno(actual: Turno, datos: DatosTurno, hoy: string): void {
  if (actual.desde > hoy) return;
  const cambiaAlgoMas = datos.desde !== actual.desde
    || datos.semanas_ciclo !== actual.semanas_ciclo
    || !mismosDias(datos.dias, actual.dias);
  if (cambiaAlgoMas) {
    throw new ErrorConflicto("El turno ya ha empezado: solo se puede cambiar su fecha de fin. Para otro horario, ciérralo y crea uno nuevo");
  }
}

export function validarBorradoTurno(actual: Turno, hoy: string): void {
  if (actual.desde <= hoy) {
    throw new ErrorConflicto("El turno ya ha empezado: no se borra, se cierra con una fecha de fin");
  }
}
