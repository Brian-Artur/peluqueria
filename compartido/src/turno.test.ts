import { describe, expect, it } from "vitest";
import { esquemaDatosExcepcionTurno, esquemaDatosTurno, esquemaTramoTurno } from "./turno";

const manana = { entra: "09:00", sale: "14:00" };
const tarde = { entra: "16:00", sale: "20:00" };
const turno = {
  desde: "2027-01-04", hasta: null, semanas_ciclo: 1,
  dias: [{ semana: 1, dia_semana: 2, tramos: [manana, tarde] }],
};

describe("contratos de turnos", () => {
  it("admite un turno partido sin fecha de fin y días sin tramos", () => {
    expect(esquemaDatosTurno.parse(turno)).toEqual(turno);
    expect(esquemaDatosTurno.safeParse({ ...turno, dias: [{ semana: 1, dia_semana: 1, tramos: [] }] }).success).toBe(true);
  });

  it("admite semanas alternas con el mismo día en semanas distintas", () => {
    const alterno = {
      ...turno, semanas_ciclo: 2,
      dias: [{ semana: 1, dia_semana: 6, tramos: [manana] }, { semana: 2, dia_semana: 6, tramos: [] }],
    };
    expect(esquemaDatosTurno.safeParse(alterno).success).toBe(true);
  });

  it.each([0, 3, 1.5, "1", null])("rechaza un ciclo de %j semanas", (semanas_ciclo) => {
    expect(esquemaDatosTurno.safeParse({ ...turno, semanas_ciclo }).success).toBe(false);
  });

  it("rechaza días de la semana 2 en un turno de una semana", () => {
    const dias = [{ semana: 2, dia_semana: 2, tramos: [manana] }];
    expect(esquemaDatosTurno.safeParse({ ...turno, dias }).success).toBe(false);
  });

  it("rechaza el mismo día repetido dentro de una semana del ciclo", () => {
    const dias = [...turno.dias, { semana: 1, dia_semana: 2, tramos: [] }];
    expect(esquemaDatosTurno.safeParse({ ...turno, dias }).success).toBe(false);
  });

  it("rechaza tramos invertidos, desordenados o solapados", () => {
    expect(esquemaTramoTurno.safeParse({ entra: "14:00", sale: "09:00" }).success).toBe(false);
    for (const tramos of [[tarde, manana], [manana, { entra: "13:00", sale: "15:00" }]]) {
      expect(esquemaDatosTurno.safeParse({ ...turno, dias: [{ semana: 1, dia_semana: 2, tramos }] }).success).toBe(false);
    }
  });

  it("una excepción necesita al menos un tramo y vacía el motivo en blanco", () => {
    expect(esquemaDatosExcepcionTurno.safeParse({ fecha: "2027-01-12", motivo: null, tramos: [] }).success).toBe(false);
    expect(esquemaDatosExcepcionTurno.parse({ fecha: "2027-01-12", motivo: "", tramos: [manana] }).motivo).toBeNull();
  });
});
