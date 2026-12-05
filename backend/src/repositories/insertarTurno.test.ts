import { describe, expect, it, vi } from "vitest";
import type { Connection } from "mysql2/promise";
import { insertarTurno } from "./insertarTurno";

describe("insertar turno sin BD", () => {
  it("inserta el turno y un tramo por fila con su semana y día", async () => {
    const consultar = vi.fn().mockResolvedValueOnce([{ insertId: 9 }]).mockResolvedValue([]);
    const datos = {
      desde: "2027-01-04", hasta: null, semanas_ciclo: 2 as const,
      dias: [{ semana: 2 as const, dia_semana: 6, tramos: [{ entra: "09:00", sale: "14:00" }, { entra: "16:00", sale: "20:00" }] }],
    };
    await expect(insertarTurno(3, datos, { query: consultar } as unknown as Connection)).resolves.toBe(9);
    expect(consultar).toHaveBeenNthCalledWith(1, expect.stringContaining("INSERT INTO turno "), [3, "2027-01-04", null, 2]);
    expect(consultar).toHaveBeenNthCalledWith(2, expect.stringContaining("INSERT INTO turno_tramo"), [9, 2, 6, "09:00", "14:00"]);
    expect(consultar).toHaveBeenNthCalledWith(3, expect.stringContaining("INSERT INTO turno_tramo"), [9, 2, 6, "16:00", "20:00"]);
  });
});
