import { describe, expect, it } from "vitest";
import { semanaDelCiclo } from "./semanaDelCiclo";

describe("qué semana del ciclo toca", () => {
  it("un ciclo de una semana siempre es la semana 1", () => {
    expect(semanaDelCiclo("2027-01-04", "2027-01-13", 1)).toBe(1);
  });

  it.each([
    ["2027-01-04", 1], ["2027-01-10", 1], ["2027-01-11", 2], ["2027-01-17", 2], ["2027-01-18", 1], ["2027-03-01", 1],
  ])("con inicio en lunes, el %s es la semana %s", (fecha, semana) => {
    expect(semanaDelCiclo("2027-01-04", fecha, 2)).toBe(semana);
  });

  it("si empieza a mitad de semana, esa semana entera es la 1", () => {
    expect(semanaDelCiclo("2027-01-06", "2027-01-10", 2)).toBe(1);
    expect(semanaDelCiclo("2027-01-06", "2027-01-11", 2)).toBe(2);
  });

  it("no se descuadra al cruzar el cambio de hora de marzo", () => {
    expect(semanaDelCiclo("2027-03-22", "2027-03-29", 2)).toBe(2);
    expect(semanaDelCiclo("2027-03-22", "2027-04-05", 2)).toBe(1);
  });
});
