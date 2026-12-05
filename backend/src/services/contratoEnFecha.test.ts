import { describe, expect, it } from "vitest";
import type { Contrato } from "@peluqueria/compartido";
import { contratoEnFecha } from "./contratoEnFecha";

const base = { tutor_id: null, tutor_nombre: null, empresa: null, jornada_semanal_min: 2400 };
const prueba: Contrato = { ...base, id: 1, tipo: "prueba", desde: "2026-01-01", hasta: "2026-03-31" };
const plantilla: Contrato = { ...base, id: 2, tipo: "plantilla", desde: "2026-04-01", hasta: null };

describe("contrato en vigor en una fecha", () => {
  it("encuentra el contrato de cada fecha, con los límites incluidos", () => {
    expect(contratoEnFecha([plantilla, prueba], "2026-03-31")?.id).toBe(1);
    expect(contratoEnFecha([plantilla, prueba], "2026-04-01")?.id).toBe(2);
    expect(contratoEnFecha([plantilla, prueba], "2030-01-01")?.id).toBe(2);
  });

  it("antes del primer contrato no hay ninguno", () => {
    expect(contratoEnFecha([plantilla, prueba], "2025-12-31")).toBeNull();
  });
});
