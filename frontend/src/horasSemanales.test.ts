import { describe, expect, it } from "vitest";
import { horasAMinutos, minutosAHoras } from "./horasSemanales";

describe("horas semanales en pantalla", () => {
  it("muestra los minutos como horas con coma decimal", () => {
    expect(minutosAHoras(2400)).toBe("40");
    expect(minutosAHoras(2250)).toBe("37,5");
    expect(minutosAHoras(2420)).toBe("40,33");
  });

  it("convierte horas escritas con coma o punto a minutos", () => {
    expect(horasAMinutos("40")).toBe(2400);
    expect(horasAMinutos(" 37,5 ")).toBe(2250);
    expect(horasAMinutos("37.5")).toBe(2250);
  });

  it("vacío es sin dato; un texto que no es número da NaN", () => {
    expect(horasAMinutos("")).toBeNull();
    expect(horasAMinutos("   ")).toBeNull();
    for (const texto of ["cuarenta", "-5", "4o", "1e3", "37,5,1"]) {
      expect(horasAMinutos(texto)).toBeNaN();
    }
  });

  it("ida y vuelta conserva el valor", () => {
    expect(horasAMinutos(minutosAHoras(2250))).toBe(2250);
  });
});
