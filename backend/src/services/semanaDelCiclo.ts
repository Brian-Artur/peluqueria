import type { SemanasCiclo } from "@peluqueria/compartido";

const MS_POR_DIA = 86_400_000;

function lunesDeLaSemana(fecha: string): number {
  // Una fecha sin hora es un día del salón: UTC aquí solo evita depender de la zona del servidor.
  const dia = new Date(`${fecha}T00:00:00Z`);
  const diasDesdeLunes = (dia.getUTCDay() + 6) % 7;
  return dia.getTime() - diasDesdeLunes * MS_POR_DIA;
}

// Se cuenta desde el lunes de la semana del inicio del turno: si empieza un miércoles,
// el lunes y el martes anteriores no abren una "semana 2" de dos días.
export function semanaDelCiclo(desdeTurno: string, fecha: string, semanasCiclo: SemanasCiclo): SemanasCiclo {
  if (semanasCiclo === 1) return 1;
  const semanas = Math.round((lunesDeLaSemana(fecha) - lunesDeLaSemana(desdeTurno)) / (7 * MS_POR_DIA));
  if (semanas % 2 === 0) return 1;
  return 2;
}
