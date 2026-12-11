import { describe, expect, it } from "vitest";
import { esquemaDatosAusencia, esquemaDatosTipoAusencia, esquemaFranjaAusencia } from "./ausencia";

const vacaciones = { tipo_ausencia_id: 1, desde: "2027-08-03", hasta: "2027-08-14", franja: null, nota: null };
const medico = { tipo_ausencia_id: 3, desde: "2027-01-12", hasta: "2027-01-12", franja: { inicio: "10:00", fin: "12:00" }, nota: "Revisión" };

describe("contratos de ausencias", () => {
  it("admite días completos, una franja de un día y una baja sin fecha de fin", () => {
    expect(esquemaDatosAusencia.parse(vacaciones)).toEqual(vacaciones);
    expect(esquemaDatosAusencia.parse(medico)).toEqual(medico);
    expect(esquemaDatosAusencia.safeParse({ ...vacaciones, hasta: null }).success).toBe(true);
  });

  it("rechaza una franja que no empieza y termina el mismo día", () => {
    expect(esquemaDatosAusencia.safeParse({ ...medico, hasta: "2027-01-13" }).success).toBe(false);
    expect(esquemaDatosAusencia.safeParse({ ...medico, hasta: null }).success).toBe(false);
  });

  it("rechaza una franja invertida o con horas que no son múltiplo de 5", () => {
    expect(esquemaFranjaAusencia.safeParse({ inicio: "12:00", fin: "10:00" }).success).toBe(false);
    expect(esquemaFranjaAusencia.safeParse({ inicio: "10:00", fin: "10:00" }).success).toBe(false);
    expect(esquemaFranjaAusencia.safeParse({ inicio: "10:03", fin: "12:00" }).success).toBe(false);
  });

  it("vacía la nota en blanco y rechaza un tipo que no es un id", () => {
    expect(esquemaDatosAusencia.parse({ ...vacaciones, nota: "  " }).nota).toBeNull();
    expect(esquemaDatosAusencia.safeParse({ ...vacaciones, tipo_ausencia_id: 0 }).success).toBe(false);
  });

  it("un tipo necesita nombre", () => {
    expect(esquemaDatosTipoAusencia.safeParse({ nombre: " ", activo: true }).success).toBe(false);
    expect(esquemaDatosTipoAusencia.parse({ nombre: " Lactancia ", activo: true }).nombre).toBe("Lactancia");
  });
});
