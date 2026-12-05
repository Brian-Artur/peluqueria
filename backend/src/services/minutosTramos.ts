import type { TramoTurno } from "@peluqueria/compartido";

function aMinutos(hora: string): number {
  const [horas, minutos] = hora.split(":");
  return Number(horas) * 60 + Number(minutos);
}

export function minutosTramos(tramos: TramoTurno[]): number {
  let total = 0;
  for (const tramo of tramos) {
    total += aMinutos(tramo.sale) - aMinutos(tramo.entra);
  }
  return total;
}
