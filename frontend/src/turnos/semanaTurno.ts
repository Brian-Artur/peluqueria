import type { DiaTurno, SemanasCiclo, TramoTurno, Turno } from "@peluqueria/compartido";

export function tramosDelDia(dias: DiaTurno[], semana: SemanasCiclo, diaSemana: number): TramoTurno[] {
  const dia = dias.find((actual) => actual.semana === semana && actual.dia_semana === diaSemana);
  return dia?.tramos ?? [];
}

// Un día sin tramos no se guarda: "no trabaja" es la ausencia del día en la lista.
export function cambiarTramosDelDia(
  dias: DiaTurno[], semana: SemanasCiclo, diaSemana: number, tramos: TramoTurno[],
): DiaTurno[] {
  const otros = dias.filter((dia) => dia.semana !== semana || dia.dia_semana !== diaSemana);
  if (tramos.length === 0) return otros;
  return [...otros, { semana, dia_semana: diaSemana, tramos }];
}

// Al pasar a 2 semanas se copia la semana 1 como punto de partida: lo normal es cambiar
// solo un día (el sábado alterno). Al volver a 1 semana, la semana 2 sobra.
export function cambiarCiclo(dias: DiaTurno[], semanasCiclo: SemanasCiclo): DiaTurno[] {
  const semanaUno = dias.filter((dia) => dia.semana === 1);
  if (semanasCiclo === 1) return semanaUno;
  const copia = semanaUno.map((dia): DiaTurno => ({ ...dia, semana: 2 }));
  return [...semanaUno, ...copia];
}

export function añadirTramoTurno(tramos: TramoTurno[]): TramoTurno[] {
  const ultimo = tramos.at(-1);
  if (!ultimo) return [{ entra: "09:00", sale: "14:00" }];
  const [hora, minuto] = ultimo.sale.split(":").map(Number);
  const entraMinutos = Math.min(hora * 60 + minuto + 60, 1430);
  const saleMinutos = Math.min(entraMinutos + 240, 1435);
  return [...tramos, { entra: aHora(entraMinutos), sale: aHora(saleMinutos) }];
}

function aHora(minutos: number): string {
  return `${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`;
}

export type EstadoTurno = "vigente" | "proximo" | "terminado";

export function estadoTurno(turno: Turno, hoy: string): EstadoTurno {
  if (turno.desde > hoy) return "proximo";
  if (turno.hasta !== null && turno.hasta < hoy) return "terminado";
  return "vigente";
}

// Igual que en el backend: un turno que ya empezó solo deja cambiar su fecha de fin.
export function turnoEmpezado(turno: Turno, hoy: string): boolean {
  return turno.desde <= hoy;
}
