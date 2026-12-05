import { describe, expect, it, vi } from "vitest";
import type { Connection } from "mysql2/promise";
import { consultarTurnosEmpleado } from "./consultarTurnosEmpleado";

describe("consultar los turnos de un empleado sin BD", () => {
  it("agrupa los tramos por turno, semana y día, y filtra por empleado", async () => {
    const consultar = vi.fn()
      .mockResolvedValueOnce([[
        { id: 1, empleado_id: 3, desde: "2027-01-04", hasta: "2027-06-30", semanas_ciclo: 2 },
        { id: 2, empleado_id: 3, desde: "2027-07-01", hasta: null, semanas_ciclo: 1 },
      ]])
      .mockResolvedValueOnce([[
        { turno_id: 1, semana: 1, dia_semana: 2, entra: "09:00", sale: "14:00" },
        { turno_id: 1, semana: 1, dia_semana: 2, entra: "16:00", sale: "20:00" },
        { turno_id: 1, semana: 2, dia_semana: 2, entra: "09:00", sale: "14:00" },
      ]]);
    const conexion = { query: consultar } as unknown as Connection;
    expect(await consultarTurnosEmpleado(3, conexion)).toEqual([
      {
        id: 1, empleado_id: 3, desde: "2027-01-04", hasta: "2027-06-30", semanas_ciclo: 2,
        dias: [
          { semana: 1, dia_semana: 2, tramos: [{ entra: "09:00", sale: "14:00" }, { entra: "16:00", sale: "20:00" }] },
          { semana: 2, dia_semana: 2, tramos: [{ entra: "09:00", sale: "14:00" }] },
        ],
      },
      { id: 2, empleado_id: 3, desde: "2027-07-01", hasta: null, semanas_ciclo: 1, dias: [] },
    ]);
    expect(consultar.mock.calls[0]).toEqual([expect.stringContaining("WHERE empleado_id = ?"), [3]]);
    expect(consultar.mock.calls[1]).toEqual([expect.stringContaining("ORDER BY t.turno_id, t.semana, t.dia_semana, t.entra"), [3]]);
  });
});
