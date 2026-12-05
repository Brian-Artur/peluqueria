import { describe, expect, it } from "vitest";
import { datosContrato } from "./datosContrato";

describe("datos del formulario de contrato", () => {
  it("no envía tutor ni empresa de otros tipos de contrato", () => {
    expect(datosContrato({ tipo: "plantilla", desde: "2026-10-14", tutor_id: "4", empresa: "Empresa", jornada_horas: "" }))
      .toEqual({ tipo: "plantilla", desde: "2026-10-14", tutor_id: null, empresa: null, jornada_semanal_min: null });
  });
  it("convierte el tutor elegido y admite prácticas sin tutor", () => {
    expect(datosContrato({ tipo: "practicas", desde: "2026-10-14", tutor_id: "4", empresa: "", jornada_horas: "" }).tutor_id).toBe(4);
    expect(datosContrato({ tipo: "practicas", desde: "2026-10-14", tutor_id: "", empresa: "", jornada_horas: "" }).tutor_id).toBeNull();
  });
  it("convierte la jornada de horas a minutos y la deja vacía si no se escribe", () => {
    const base = { tipo: "plantilla" as const, desde: "2026-10-14", tutor_id: "", empresa: "" };
    expect(datosContrato({ ...base, jornada_horas: "37,5" }).jornada_semanal_min).toBe(2250);
    expect(datosContrato({ ...base, jornada_horas: "" }).jornada_semanal_min).toBeNull();
  });
  it("envía la empresa solo para externos", () => {
    expect(datosContrato({ tipo: "externo", desde: "2026-10-14", tutor_id: "4", empresa: "Empresa", jornada_horas: "" }))
      .toEqual({ tipo: "externo", desde: "2026-10-14", tutor_id: null, empresa: "Empresa", jornada_semanal_min: null });
  });
});
