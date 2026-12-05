import { describe, expect, it } from "vitest";
import type { DiaTurnoResuelto } from "@peluqueria/compartido";
import { resumirHorasSemana } from "./resumirHorasSemana";

function dia(fecha: string, tramos: { entra: string; sale: string }[]): DiaTurnoResuelto {
  return { fecha, tramos, origen: "turno", motivo: null };
}
// 5 días de 9 a 14 y de 16 a 20 = 5 × 9 h = 45 h = 2700 min.
const semana = ["2027-01-04", "2027-01-05", "2027-01-06", "2027-01-07", "2027-01-08"]
  .map((fecha) => dia(fecha, [{ entra: "09:00", sale: "14:00" }, { entra: "16:00", sale: "20:00" }]));

describe("resumen de horas de la semana", () => {
  it("suma los minutos y avisa si pasa de la jornada y del máximo", () => {
    expect(resumirHorasSemana(semana, 2400, 2400)).toEqual({
      minutos: 2700, jornada_semanal_min: 2400, maximo_semanal_min: 2400, supera_jornada: true, supera_maximo: true,
    });
  });

  it("igualar la jornada no es superarla", () => {
    const resumen = resumirHorasSemana(semana, 2700, 3000);
    expect(resumen.supera_jornada).toBe(false);
    expect(resumen.supera_maximo).toBe(false);
  });

  it("sin jornada en el contrato solo se compara con el máximo", () => {
    const resumen = resumirHorasSemana(semana, null, 2400);
    expect(resumen.supera_jornada).toBe(false);
    expect(resumen.supera_maximo).toBe(true);
  });

  it("una semana sin turnos suma cero", () => {
    expect(resumirHorasSemana([], 2400, 2400).minutos).toBe(0);
  });
});
