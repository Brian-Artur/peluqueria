import { describe, expect, it } from "vitest";
import type { ExcepcionTurno, Turno } from "@peluqueria/compartido";
import { resolverTurnoDia } from "./resolverTurnoDia";

const manana = { entra: "09:00", sale: "14:00" };
const tarde = { entra: "16:00", sale: "20:00" };
const normal: Turno = {
  id: 1, empleado_id: 3, desde: "2027-01-04", hasta: "2027-06-30", semanas_ciclo: 2,
  dias: [
    { semana: 1, dia_semana: 2, tramos: [manana, tarde] },
    { semana: 1, dia_semana: 6, tramos: [manana] },
    { semana: 2, dia_semana: 2, tramos: [manana, tarde] },
  ],
};
const verano: Turno = { id: 2, empleado_id: 3, desde: "2027-07-01", hasta: null, semanas_ciclo: 1, dias: [{ semana: 1, dia_semana: 2, tramos: [manana] }] };
const extra: ExcepcionTurno = { id: 5, empleado_id: 3, fecha: "2027-01-16", motivo: "Boda", tramos: [tarde] };

describe("resolver el turno de un empleado en un día", () => {
  it("usa los tramos del día en la semana del ciclo que toca", () => {
    expect(resolverTurnoDia("2027-01-05", [normal], [])).toEqual({ fecha: "2027-01-05", tramos: [manana, tarde], origen: "turno", motivo: null });
    expect(resolverTurnoDia("2027-01-09", [normal], []).tramos).toEqual([manana]);
  });

  it("el sábado de la semana 2 no trabaja", () => {
    expect(resolverTurnoDia("2027-01-16", [normal], [])).toEqual({ fecha: "2027-01-16", tramos: [], origen: "turno", motivo: null });
  });

  it("la excepción manda sobre el turno y conserva el motivo", () => {
    expect(resolverTurnoDia("2027-01-16", [normal], [extra])).toEqual({ fecha: "2027-01-16", tramos: [tarde], origen: "excepcion", motivo: "Boda" });
  });

  it("cambia de turno al pasar la fecha de fin, con los límites incluidos", () => {
    expect(resolverTurnoDia("2027-06-29", [normal, verano], []).tramos).toEqual([manana, tarde]);
    expect(resolverTurnoDia("2027-07-06", [normal, verano], []).tramos).toEqual([manana]);
    expect(resolverTurnoDia("2027-06-30", [normal], []).origen).toBe("turno");
  });

  it("sin turno vigente ni excepción, no trabaja", () => {
    expect(resolverTurnoDia("2027-01-03", [normal], [])).toEqual({ fecha: "2027-01-03", tramos: [], origen: "sin_turno", motivo: null });
  });

  it("un externo sin turno trabaja solo los días de sus excepciones", () => {
    expect(resolverTurnoDia("2027-01-16", [], [extra]).origen).toBe("excepcion");
    expect(resolverTurnoDia("2027-01-17", [], [extra]).origen).toBe("sin_turno");
  });
});
