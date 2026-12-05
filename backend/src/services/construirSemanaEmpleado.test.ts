import { describe, expect, it } from "vitest";
import type { Contrato, DiaResuelto, Turno } from "@peluqueria/compartido";
import { construirSemanaEmpleado } from "./construirSemanaEmpleado";

const fechas = ["2027-01-04", "2027-01-05", "2027-01-06", "2027-01-07", "2027-01-08", "2027-01-09", "2027-01-10"];
// El salón abre de martes a sábado, de 9 a 20.
const semanaLocal: DiaResuelto[] = fechas.map((fecha, indice) => ({
  fecha, origen: "general", motivo: null, temporada_nombre: null,
  tramos: indice >= 1 && indice <= 5 ? [{ abre: "09:00", cierra: "20:00" }] : [],
}));
const turno: Turno = {
  id: 1, empleado_id: 3, desde: "2027-01-04", hasta: null, semanas_ciclo: 1,
  dias: [
    { semana: 1, dia_semana: 1, tramos: [{ entra: "10:00", sale: "14:00" }] },
    { semana: 1, dia_semana: 2, tramos: [{ entra: "09:00", sale: "17:00" }] },
  ],
};
const contrato: Contrato = {
  id: 1, tipo: "plantilla", desde: "2026-01-01", hasta: null, tutor_id: null, tutor_nombre: null, empresa: null, jornada_semanal_min: 600,
};
const datos = { empleado: { id: 3, nombre: "Ana" }, turnos: [turno], excepciones: [], contratos: [contrato] };

describe("semana de turnos de un empleado", () => {
  it("resuelve los 7 días y marca el que cae con el local cerrado", () => {
    const semana = construirSemanaEmpleado(datos, semanaLocal, 2400, true);
    expect(semana.empleado_id).toBe(3);
    expect(semana.nombre).toBe("Ana");
    expect(semana.dias.map((dia) => dia.fecha)).toEqual(fechas);
    expect(semana.dias[0]).toEqual({ fecha: "2027-01-04", tramos: [{ entra: "10:00", sale: "14:00" }], origen: "turno", motivo: null, fuera_de_horario: true });
    expect(semana.dias[1].fuera_de_horario).toBe(false);
    expect(semana.dias[2].tramos).toEqual([]);
  });

  it("con permiso calcula las horas con la jornada del contrato de esa semana", () => {
    expect(construirSemanaEmpleado(datos, semanaLocal, 2400, true).horas).toEqual({
      minutos: 720, jornada_semanal_min: 600, maximo_semanal_min: 2400, supera_jornada: true, supera_maximo: false,
    });
  });

  it("sin contrato esa semana no hay jornada con la que comparar", () => {
    const futuro = { ...contrato, desde: "2027-02-01" };
    expect(construirSemanaEmpleado({ ...datos, contratos: [futuro] }, semanaLocal, 2400, true).horas?.jornada_semanal_min).toBeNull();
  });

  it("sin permiso no devuelve horas", () => {
    expect(construirSemanaEmpleado(datos, semanaLocal, 2400, false).horas).toBeNull();
  });
});
