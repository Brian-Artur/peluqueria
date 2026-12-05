import { describe, expect, it } from "vitest";
import { fueraDeHorario } from "./fueraDeHorario";

const partido = [{ abre: "09:00", cierra: "14:00" }, { abre: "16:00", cierra: "20:00" }];

describe("turno fuera del horario del local", () => {
  it("dentro de los tramos del local no avisa, con los límites incluidos", () => {
    expect(fueraDeHorario([{ entra: "09:00", sale: "14:00" }, { entra: "16:00", sale: "20:00" }], partido)).toBe(false);
    expect(fueraDeHorario([{ entra: "10:00", sale: "12:00" }], partido)).toBe(false);
  });

  it("avisa si empieza antes, acaba después o cae en el cierre de mediodía", () => {
    expect(fueraDeHorario([{ entra: "08:00", sale: "14:00" }], partido)).toBe(true);
    expect(fueraDeHorario([{ entra: "16:00", sale: "20:30" }], partido)).toBe(true);
    expect(fueraDeHorario([{ entra: "13:00", sale: "17:00" }], partido)).toBe(true);
  });

  it("une tramos seguidos del local en un bloque", () => {
    expect(fueraDeHorario([{ entra: "13:00", sale: "15:00" }], [{ abre: "09:00", cierra: "14:00" }, { abre: "14:00", cierra: "20:00" }])).toBe(false);
  });

  it("trabajar con el local cerrado avisa; no trabajar nunca avisa", () => {
    expect(fueraDeHorario([{ entra: "09:00", sale: "12:00" }], [])).toBe(true);
    expect(fueraDeHorario([], [])).toBe(false);
  });
});
