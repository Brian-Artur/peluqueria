import type { HorasSemana, TramoTurno } from "@peluqueria/compartido";
import { minutosAHoras } from "../horasSemanales";

export function textoTramos(tramos: TramoTurno[]): string {
  return tramos.map((tramo) => `${tramo.entra}–${tramo.sale}`).join(", ");
}

export type ResumenHoras = { texto: string; avisos: string[] };

// Los avisos no bloquean nada: la jornada se cuenta en promedio anual y las horas extra son legales.
export function resumenHoras(horas: HorasSemana): ResumenHoras {
  const trabajadas = `${minutosAHoras(horas.minutos)} h`;
  const avisos: string[] = [];
  if (horas.supera_jornada) avisos.push("Pasa de su jornada: posibles horas extra");
  if (horas.supera_maximo) avisos.push(`Pasa del máximo del salón (${minutosAHoras(horas.maximo_semanal_min)} h)`);
  if (horas.jornada_semanal_min === null) return { texto: `${trabajadas} (sin jornada)`, avisos };
  return { texto: `${trabajadas} / ${minutosAHoras(horas.jornada_semanal_min)} h`, avisos };
}
