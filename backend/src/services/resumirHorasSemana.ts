import type { DiaTurnoResuelto, HorasSemana } from "@peluqueria/compartido";
import { minutosTramos } from "./minutosTramos";

// Avisa, no bloquea: la ley cuenta la jornada en promedio anual y las horas extra son legales.
export function resumirHorasSemana(
  dias: DiaTurnoResuelto[], jornadaSemanalMin: number | null, maximoSemanalMin: number,
): HorasSemana {
  let minutos = 0;
  for (const dia of dias) {
    minutos += minutosTramos(dia.tramos);
  }
  const superaJornada = jornadaSemanalMin !== null && minutos > jornadaSemanalMin;
  return {
    minutos,
    jornada_semanal_min: jornadaSemanalMin,
    maximo_semanal_min: maximoSemanalMin,
    supera_jornada: superaJornada,
    supera_maximo: minutos > maximoSemanalMin,
  };
}
