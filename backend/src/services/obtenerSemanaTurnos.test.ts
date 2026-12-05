import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { obtenerSemanaTurnos } from "./obtenerSemanaTurnos";

const dobles = vi.hoisted(() => ({
  conectar: vi.fn(), horario: vi.fn(), local: vi.fn(), todos: vi.fn(), propio: vi.fn(),
  turnos: vi.fn(), excepciones: vi.fn(), contratos: vi.fn(),
  conexion: { beginTransaction: vi.fn(), commit: vi.fn(), rollback: vi.fn(), release: vi.fn() },
}));
vi.mock("../db", () => ({ pool: { getConnection: dobles.conectar } }));
vi.mock("./obtenerHorario", () => ({ obtenerHorario: dobles.horario }));
vi.mock("./obtenerLocal", () => ({ obtenerLocal: dobles.local }));
vi.mock("../repositories/empleadoRepository", () => ({ consultarEmpleados: dobles.todos }));
vi.mock("../repositories/consultarEmpleadoDeUsuario", () => ({ consultarEmpleadoDeUsuario: dobles.propio }));
vi.mock("../repositories/consultarTurnosEmpleado", () => ({ consultarTurnosEmpleado: dobles.turnos }));
vi.mock("../repositories/consultarExcepcionesTurno", () => ({ consultarExcepcionesTurno: dobles.excepciones }));
vi.mock("../repositories/contratoEmpleadoRepository", () => ({ consultarContratos: dobles.contratos }));

const opciones = { desde: "2027-01-04", usuarioId: 7, verTodos: true, verHoras: true };
beforeEach(() => {
  dobles.conectar.mockResolvedValue(dobles.conexion);
  dobles.horario.mockResolvedValue({ general: [], temporadas: [], excepciones: [] });
  dobles.local.mockResolvedValue({ nombre: "Salón", zona_horaria: "Europe/Madrid", maximo_semanal_min: 2400 });
  dobles.todos.mockResolvedValue([{ id: 1, nombre: "Ana" }, { id: 2, nombre: "Beatriz" }]);
  dobles.propio.mockResolvedValue({ id: 2, nombre: "Beatriz" });
  dobles.turnos.mockResolvedValue([]);
  dobles.excepciones.mockResolvedValue([]);
  dobles.contratos.mockResolvedValue([]);
});
afterEach(() => vi.resetAllMocks());

describe("obtenerSemanaTurnos", () => {
  it("con ver_todos devuelve a todos los empleados activos, con 7 días y horas", async () => {
    const semana = await obtenerSemanaTurnos(opciones);
    expect(dobles.todos).toHaveBeenCalledWith(false);
    expect(semana.empleados.map((empleado) => empleado.nombre)).toEqual(["Ana", "Beatriz"]);
    expect(semana.empleados[0].dias).toHaveLength(7);
    expect(semana.empleados[0].horas?.maximo_semanal_min).toBe(2400);
    expect(dobles.turnos).toHaveBeenCalledWith(1, dobles.conexion);
    expect(dobles.conexion.commit).toHaveBeenCalledOnce();
    expect(dobles.conexion.release).toHaveBeenCalledOnce();
  });

  it("sin ver_todos solo devuelve el empleado del usuario, sin horas", async () => {
    const semana = await obtenerSemanaTurnos({ ...opciones, verTodos: false, verHoras: false });
    expect(dobles.todos).not.toHaveBeenCalled();
    expect(dobles.propio).toHaveBeenCalledWith(7);
    expect(semana.empleados).toHaveLength(1);
    expect(semana.empleados[0].empleado_id).toBe(2);
    expect(semana.empleados[0].horas).toBeNull();
  });

  it("un usuario sin empleado enlazado no ve a nadie", async () => {
    dobles.propio.mockResolvedValue(null);
    expect((await obtenerSemanaTurnos({ ...opciones, verTodos: false })).empleados).toEqual([]);
  });

  it("si falla una lectura, revierte y libera la conexión", async () => {
    dobles.turnos.mockRejectedValue(new Error("fallo"));
    await expect(obtenerSemanaTurnos(opciones)).rejects.toThrow("fallo");
    expect(dobles.conexion.rollback).toHaveBeenCalledOnce();
    expect(dobles.conexion.release).toHaveBeenCalledOnce();
  });
});
