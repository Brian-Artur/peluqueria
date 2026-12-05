import { describe, expect, it } from "vitest";
import type { Turno } from "@peluqueria/compartido";
import { ErrorConflicto } from "../errores";
import { validarBorradoTurno, validarCambioTurno } from "./validarCambioTurno";

const manana = { entra: "09:00", sale: "14:00" };
const actual: Turno = {
  id: 1, empleado_id: 3, desde: "2027-01-04", hasta: null, semanas_ciclo: 1,
  dias: [{ semana: 1, dia_semana: 2, tramos: [manana] }, { semana: 1, dia_semana: 3, tramos: [manana] }],
};
const datos = { desde: actual.desde, hasta: actual.hasta, semanas_ciclo: actual.semanas_ciclo, dias: actual.dias };

describe("cambiar o borrar un turno", () => {
  it("un turno futuro se puede cambiar entero y borrar", () => {
    expect(() => validarCambioTurno(actual, { ...datos, desde: "2027-02-01", dias: [] }, "2027-01-03")).not.toThrow();
    expect(() => validarBorradoTurno(actual, "2027-01-03")).not.toThrow();
  });

  it("un turno empezado solo deja cambiar la fecha de fin, aunque los días lleguen en otro orden", () => {
    const desordenados = [actual.dias[1], actual.dias[0]];
    expect(() => validarCambioTurno(actual, { ...datos, hasta: "2027-06-30", dias: desordenados }, "2027-01-04")).not.toThrow();
  });

  it.each([
    ["el inicio", { desde: "2027-01-05" }],
    ["el ciclo", { semanas_ciclo: 2 as const }],
    ["los tramos", { dias: [{ semana: 1 as const, dia_semana: 2, tramos: [{ entra: "10:00", sale: "14:00" }] }] }],
  ])("un turno empezado no deja cambiar %s", (_nombre, cambio) => {
    expect(() => validarCambioTurno(actual, { ...datos, ...cambio }, "2027-01-10")).toThrow(ErrorConflicto);
  });

  it("un turno empezado no se borra", () => {
    expect(() => validarBorradoTurno(actual, "2027-01-04")).toThrow(ErrorConflicto);
  });
});
