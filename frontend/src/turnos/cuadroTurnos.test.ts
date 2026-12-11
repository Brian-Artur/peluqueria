import { describe, expect, it } from "vitest";
import { resumenHoras, textoTramos } from "./cuadroTurnos";

const horas = { minutos: 2820, jornada_semanal_min: 2400, maximo_semanal_min: 2400, supera_jornada: true, supera_maximo: true };

describe("textos del cuadro de turnos", () => {
  it("une los tramos de un día", () => {
    expect(textoTramos([{ entra: "09:00", sale: "14:00" }, { entra: "16:00", sale: "20:00" }])).toBe("09:00–14:00, 16:00–20:00");
    expect(textoTramos([])).toBe("");
  });

  it("muestra las horas frente a la jornada y los dos avisos", () => {
    expect(resumenHoras(horas)).toEqual({
      texto: "47 h / 40 h",
      avisos: ["Pasa de su jornada: posibles horas extra", "Pasa del máximo del salón (40 h)"],
    });
  });

  it("sin avisos cuando no se pasa; sin jornada lo dice", () => {
    expect(resumenHoras({ ...horas, minutos: 2250, jornada_semanal_min: 2250, supera_jornada: false, supera_maximo: false }))
      .toEqual({ texto: "37,5 h / 37,5 h", avisos: [] });
    expect(resumenHoras({ ...horas, minutos: 240, jornada_semanal_min: null, supera_jornada: false, supera_maximo: false }).texto)
      .toBe("4 h (sin jornada)");
  });
});
