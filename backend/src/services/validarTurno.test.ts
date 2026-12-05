import { describe, expect, it } from "vitest";
import type { Turno } from "@peluqueria/compartido";
import { ErrorConflicto } from "../errores";
import { validarTurno } from "./validarTurno";

const datos = { desde: "2027-01-04", hasta: "2027-06-30", semanas_ciclo: 1 as const, dias: [] };
const actual: Turno = { ...datos, id: 1, empleado_id: 3 };

describe("reglas de turnos (409)", () => {
  it("rechaza un turno que termina antes de empezar y admite uno de un día", () => {
    expect(() => validarTurno({ ...datos, hasta: "2027-01-03" }, [])).toThrow(ErrorConflicto);
    expect(() => validarTurno({ ...datos, hasta: datos.desde }, [])).not.toThrow();
  });

  it.each([
    ["2026-12-01", "2027-01-04"], ["2027-06-30", "2027-07-31"], ["2027-02-01", "2027-02-28"], ["2026-12-01", null],
  ])("rechaza el solape inclusivo %s–%s", (desde, hasta) => {
    expect(() => validarTurno({ ...datos, desde, hasta }, [actual])).toThrow(ErrorConflicto);
  });

  it("un turno sin fin se solapa con cualquiera posterior", () => {
    expect(() => validarTurno({ ...datos, desde: "2028-01-01", hasta: null }, [{ ...actual, hasta: null }])).toThrow(ErrorConflicto);
  });

  it("admite turnos contiguos y editar el propio", () => {
    expect(() => validarTurno({ ...datos, desde: "2027-07-01", hasta: null }, [actual])).not.toThrow();
    expect(() => validarTurno({ ...datos, hasta: "2027-12-31" }, [actual], 1)).not.toThrow();
  });
});
