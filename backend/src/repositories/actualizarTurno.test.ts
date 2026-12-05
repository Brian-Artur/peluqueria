import { describe, expect, it, vi } from "vitest";
import type { Connection } from "mysql2/promise";
import { actualizarTurno, bloquearTurno } from "./actualizarTurno";

describe("actualizar turno sin BD", () => {
  it("bloquea la fila y devuelve su empleado, o null si no existe", async () => {
    const consultar = vi.fn().mockResolvedValueOnce([[{ empleado_id: 3 }]]).mockResolvedValueOnce([[]]);
    const conexion = { query: consultar } as unknown as Connection;
    await expect(bloquearTurno(1, conexion)).resolves.toBe(3);
    await expect(bloquearTurno(2, conexion)).resolves.toBeNull();
    expect(consultar.mock.calls[0][0]).toContain("FOR UPDATE");
  });

  it("actualiza la cabecera y sustituye los tramos", async () => {
    const consultar = vi.fn().mockResolvedValue([]);
    const datos = { desde: "2027-01-04", hasta: "2027-06-30", semanas_ciclo: 1 as const, dias: [{ semana: 1 as const, dia_semana: 2, tramos: [{ entra: "09:00", sale: "14:00" }] }] };
    await actualizarTurno(1, datos, { query: consultar } as unknown as Connection);
    expect(consultar).toHaveBeenNthCalledWith(1, expect.stringContaining("UPDATE turno SET"), ["2027-01-04", "2027-06-30", 1, 1]);
    expect(consultar).toHaveBeenNthCalledWith(2, expect.stringContaining("DELETE FROM turno_tramo"), [1]);
    expect(consultar).toHaveBeenNthCalledWith(3, expect.stringContaining("INSERT INTO turno_tramo"), [1, 1, 2, "09:00", "14:00"]);
  });
});
