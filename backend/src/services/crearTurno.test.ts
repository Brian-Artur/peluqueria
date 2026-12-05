import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { crearTurno } from "./crearTurno";
import { ErrorConflicto, ErrorNoEncontrado } from "../errores";

const dobles = vi.hoisted(() => ({
  conectar: vi.fn(), bloquear: vi.fn(), consultar: vi.fn(), escribir: vi.fn(),
  conexion: { beginTransaction: vi.fn(), commit: vi.fn(), rollback: vi.fn(), release: vi.fn() },
}));
vi.mock("../db", () => ({ pool: { getConnection: dobles.conectar } }));
vi.mock("../repositories/empleadoRepository", () => ({ bloquearEmpleado: dobles.bloquear }));
vi.mock("../repositories/consultarTurnosEmpleado", () => ({ consultarTurnosEmpleado: dobles.consultar }));
vi.mock("../repositories/insertarTurno", () => ({ insertarTurno: dobles.escribir }));
const datos = { desde: "2027-01-04", hasta: null, semanas_ciclo: 1 as const, dias: [] };
beforeEach(() => {
  dobles.conectar.mockResolvedValue(dobles.conexion);
  dobles.bloquear.mockResolvedValue({ id: 3, activo: true, usuario_id: null });
  dobles.consultar.mockResolvedValue([]);
  dobles.escribir.mockResolvedValue(9);
});
afterEach(() => vi.resetAllMocks());

describe("crearTurno", () => {
  it("bloquea al empleado antes de comprobar solapes y confirma", async () => {
    await expect(crearTurno(3, datos)).resolves.toBe(9);
    expect(dobles.bloquear).toHaveBeenCalledWith(3, dobles.conexion);
    expect(dobles.bloquear.mock.invocationCallOrder[0]).toBeLessThan(dobles.consultar.mock.invocationCallOrder[0]!);
    expect(dobles.escribir).toHaveBeenCalledWith(3, datos, dobles.conexion);
    expect(dobles.conexion.commit).toHaveBeenCalledOnce();
    expect(dobles.conexion.release).toHaveBeenCalledOnce();
  });

  it("un empleado inexistente da 404 sin escribir", async () => {
    dobles.bloquear.mockResolvedValue(null);
    await expect(crearTurno(3, datos)).rejects.toThrow(ErrorNoEncontrado);
    expect(dobles.escribir).not.toHaveBeenCalled();
    expect(dobles.conexion.rollback).toHaveBeenCalledOnce();
  });

  it("un solape da 409, revierte y libera la conexión", async () => {
    dobles.consultar.mockResolvedValue([{ ...datos, id: 1, empleado_id: 3 }]);
    await expect(crearTurno(3, datos)).rejects.toThrow(ErrorConflicto);
    expect(dobles.escribir).not.toHaveBeenCalled();
    expect(dobles.conexion.rollback).toHaveBeenCalledOnce();
    expect(dobles.conexion.release).toHaveBeenCalledOnce();
  });
});
