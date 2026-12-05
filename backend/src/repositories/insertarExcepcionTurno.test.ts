import { describe, expect, it, vi } from "vitest";
import type { Connection } from "mysql2/promise";
import { insertarExcepcionTurno } from "./insertarExcepcionTurno";
import { ErrorConflicto } from "../errores";

const datos = { fecha: "2027-01-16", motivo: "Boda", tramos: [{ entra: "16:00", sale: "20:00" }] };

describe("insertar día extra sin BD", () => {
  it("asocia los tramos al id generado", async () => {
    const consultar = vi.fn().mockResolvedValueOnce([{ insertId: 5 }]).mockResolvedValue([]);
    await expect(insertarExcepcionTurno(3, datos, { query: consultar } as unknown as Connection)).resolves.toBe(5);
    expect(consultar).toHaveBeenNthCalledWith(1, expect.stringContaining("INSERT INTO excepcion_turno "), [3, "2027-01-16", "Boda"]);
    expect(consultar).toHaveBeenNthCalledWith(2, expect.stringContaining("INSERT INTO excepcion_turno_tramo"), [5, "16:00", "20:00"]);
  });

  it("la misma fecha para el mismo empleado da 409", async () => {
    const consultar = vi.fn().mockRejectedValue({ code: "ER_DUP_ENTRY" });
    await expect(insertarExcepcionTurno(3, datos, { query: consultar } as unknown as Connection)).rejects.toThrow(ErrorConflicto);
  });
});
