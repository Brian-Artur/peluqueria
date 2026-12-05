import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Turno } from "@peluqueria/compartido";
import { eliminarTurno } from "./eliminarTurno";
import { ErrorConflicto, ErrorNoEncontrado } from "../errores";

const dobles = vi.hoisted(() => ({
  conectar: vi.fn(), hoy: vi.fn(), bloquear: vi.fn(), consultar: vi.fn(), borrar: vi.fn(),
  conexion: { beginTransaction: vi.fn(), commit: vi.fn(), rollback: vi.fn(), release: vi.fn() },
}));
vi.mock("../db", () => ({ pool: { getConnection: dobles.conectar } }));
vi.mock("./fechaHoySalon", () => ({ fechaHoySalon: dobles.hoy }));
vi.mock("../repositories/consultarTurnosEmpleado", () => ({ consultarTurnosEmpleado: dobles.consultar }));
vi.mock("../repositories/actualizarTurno", () => ({ bloquearTurno: dobles.bloquear }));
vi.mock("../repositories/borrarTurno", () => ({ borrarTurno: dobles.borrar }));

const futuro: Turno = { id: 1, empleado_id: 3, desde: "2027-03-01", hasta: null, semanas_ciclo: 1, dias: [] };
beforeEach(() => {
  dobles.conectar.mockResolvedValue(dobles.conexion);
  dobles.hoy.mockResolvedValue("2027-02-01");
  dobles.bloquear.mockResolvedValue(3);
  dobles.consultar.mockResolvedValue([futuro]);
});
afterEach(() => vi.resetAllMocks());

describe("eliminarTurno", () => {
  it("borra un turno que aún no ha empezado", async () => {
    await eliminarTurno(1);
    expect(dobles.borrar).toHaveBeenCalledWith(1, dobles.conexion);
    expect(dobles.conexion.commit).toHaveBeenCalledOnce();
  });

  it("un turno empezado da 409 sin borrar", async () => {
    dobles.hoy.mockResolvedValue("2027-03-01");
    await expect(eliminarTurno(1)).rejects.toThrow(ErrorConflicto);
    expect(dobles.borrar).not.toHaveBeenCalled();
    expect(dobles.conexion.rollback).toHaveBeenCalledOnce();
  });

  it("un turno inexistente da 404", async () => {
    dobles.bloquear.mockResolvedValue(null);
    await expect(eliminarTurno(1)).rejects.toThrow(ErrorNoEncontrado);
    expect(dobles.conexion.release).toHaveBeenCalledOnce();
  });
});
