import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Turno } from "@peluqueria/compartido";
import { editarTurno } from "./editarTurno";
import { ErrorConflicto, ErrorNoEncontrado } from "../errores";

const dobles = vi.hoisted(() => ({
  conectar: vi.fn(), hoy: vi.fn(), bloquearTurno: vi.fn(), bloquearEmpleado: vi.fn(), consultar: vi.fn(), escribir: vi.fn(),
  conexion: { beginTransaction: vi.fn(), commit: vi.fn(), rollback: vi.fn(), release: vi.fn() },
}));
vi.mock("../db", () => ({ pool: { getConnection: dobles.conectar } }));
vi.mock("./fechaHoySalon", () => ({ fechaHoySalon: dobles.hoy }));
vi.mock("../repositories/empleadoRepository", () => ({ bloquearEmpleado: dobles.bloquearEmpleado }));
vi.mock("../repositories/consultarTurnosEmpleado", () => ({ consultarTurnosEmpleado: dobles.consultar }));
vi.mock("../repositories/actualizarTurno", () => ({ bloquearTurno: dobles.bloquearTurno, actualizarTurno: dobles.escribir }));

const actual: Turno = { id: 1, empleado_id: 3, desde: "2027-01-04", hasta: null, semanas_ciclo: 1, dias: [] };
const datos = { desde: actual.desde, hasta: actual.hasta, semanas_ciclo: actual.semanas_ciclo, dias: actual.dias };
beforeEach(() => {
  dobles.conectar.mockResolvedValue(dobles.conexion);
  dobles.hoy.mockResolvedValue("2027-02-01");
  dobles.bloquearTurno.mockResolvedValue(3);
  dobles.bloquearEmpleado.mockResolvedValue({ id: 3, activo: true, usuario_id: null });
  dobles.consultar.mockResolvedValue([actual]);
});
afterEach(() => vi.resetAllMocks());

describe("editarTurno", () => {
  it("cierra un turno empezado poniéndole fecha de fin", async () => {
    await editarTurno(1, { ...datos, hasta: "2027-06-30" });
    expect(dobles.escribir).toHaveBeenCalledWith(1, { ...datos, hasta: "2027-06-30" }, dobles.conexion);
    expect(dobles.conexion.commit).toHaveBeenCalledOnce();
  });

  it("un turno inexistente da 404", async () => {
    dobles.bloquearTurno.mockResolvedValue(null);
    await expect(editarTurno(1, datos)).rejects.toThrow(ErrorNoEncontrado);
    expect(dobles.conexion.rollback).toHaveBeenCalledOnce();
  });

  it("cambiar los tramos de un turno empezado da 409 sin escribir", async () => {
    const dias = [{ semana: 1 as const, dia_semana: 2, tramos: [{ entra: "09:00", sale: "14:00" }] }];
    await expect(editarTurno(1, { ...datos, dias })).rejects.toThrow(ErrorConflicto);
    expect(dobles.escribir).not.toHaveBeenCalled();
    expect(dobles.conexion.release).toHaveBeenCalledOnce();
  });

  it("un turno futuro se puede cambiar, pero no hasta pisar a otro", async () => {
    dobles.hoy.mockResolvedValue("2027-01-01");
    const siguiente: Turno = { ...actual, id: 2, desde: "2027-07-01" };
    dobles.consultar.mockResolvedValue([{ ...actual, hasta: "2027-06-30" }, siguiente]);
    await expect(editarTurno(1, { ...datos, hasta: "2027-07-15" })).rejects.toThrow(ErrorConflicto);
    await expect(editarTurno(1, { ...datos, desde: "2027-01-11", hasta: "2027-06-30" })).resolves.toBeUndefined();
  });
});
