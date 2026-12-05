import { afterEach, describe, expect, it, vi } from "vitest";
import type { Router } from "express";
import { solicitarEnMemoria } from "./solicitarEnMemoria.pruebas";
import { ErrorConflicto, ErrorNoEncontrado } from "../errores";
import { obtenerTurnosEmpleadoRouter } from "./obtenerTurnosEmpleado";
import { crearTurnoRouter } from "./crearTurno";
import { editarTurnoRouter } from "./editarTurno";
import { eliminarTurnoRouter } from "./eliminarTurno";
import { crearExcepcionTurnoRouter } from "./crearExcepcionTurno";
import { editarExcepcionTurnoRouter } from "./editarExcepcionTurno";
import { eliminarExcepcionTurnoRouter } from "./eliminarExcepcionTurno";

const casos = vi.hoisted(() => ({
  obtener: vi.fn(), crear: vi.fn(), editar: vi.fn(), eliminar: vi.fn(),
  crearExcepcion: vi.fn(), editarExcepcion: vi.fn(), eliminarExcepcion: vi.fn(),
}));
vi.mock("../services/obtenerTurnosEmpleado", () => ({ obtenerTurnosEmpleado: casos.obtener }));
vi.mock("../services/crearTurno", () => ({ crearTurno: casos.crear }));
vi.mock("../services/editarTurno", () => ({ editarTurno: casos.editar }));
vi.mock("../services/eliminarTurno", () => ({ eliminarTurno: casos.eliminar }));
vi.mock("../services/crearExcepcionTurno", () => ({ crearExcepcionTurno: casos.crearExcepcion }));
vi.mock("../services/editarExcepcionTurno", () => ({ editarExcepcionTurno: casos.editarExcepcion }));
vi.mock("../services/eliminarExcepcionTurno", () => ({ eliminarExcepcionTurno: casos.eliminarExcepcion }));
afterEach(() => vi.resetAllMocks());

const turno = { desde: "2027-01-04", hasta: null, semanas_ciclo: 1, dias: [{ semana: 1, dia_semana: 2, tramos: [{ entra: "09:00", sale: "14:00" }] }] };
const diaExtra = { fecha: "2027-01-16", motivo: "Boda", tramos: [{ entra: "16:00", sale: "20:00" }] };

type Ruta = {
  nombre: string; router: Router; metodo: string; url: string; urlMala: string; cuerpo?: unknown;
  caso: ReturnType<typeof vi.fn>; resultado: unknown; esperado: { codigo: number; cuerpo: unknown }; argumentos: unknown[];
};
const rutas: Ruta[] = [
  { nombre: "GET /empleados/:id/turnos", router: obtenerTurnosEmpleadoRouter, metodo: "GET", url: "/empleados/3/turnos", urlMala: "/empleados/abc/turnos",
    caso: casos.obtener, resultado: { turnos: [], excepciones: [] }, esperado: { codigo: 200, cuerpo: { turnos: [], excepciones: [] } }, argumentos: [3] },
  { nombre: "POST /empleados/:id/turnos", router: crearTurnoRouter, metodo: "POST", url: "/empleados/3/turnos", urlMala: "/empleados/0/turnos", cuerpo: turno,
    caso: casos.crear, resultado: 9, esperado: { codigo: 201, cuerpo: { id: 9 } }, argumentos: [3, turno] },
  { nombre: "PATCH /turnos/:id", router: editarTurnoRouter, metodo: "PATCH", url: "/turnos/1", urlMala: "/turnos/1.5", cuerpo: turno,
    caso: casos.editar, resultado: undefined, esperado: { codigo: 204, cuerpo: undefined }, argumentos: [1, turno] },
  { nombre: "DELETE /turnos/:id", router: eliminarTurnoRouter, metodo: "DELETE", url: "/turnos/1", urlMala: "/turnos/-1",
    caso: casos.eliminar, resultado: undefined, esperado: { codigo: 204, cuerpo: undefined }, argumentos: [1] },
  { nombre: "POST /empleados/:id/excepciones-turno", router: crearExcepcionTurnoRouter, metodo: "POST", url: "/empleados/3/excepciones-turno", urlMala: "/empleados/x/excepciones-turno", cuerpo: diaExtra,
    caso: casos.crearExcepcion, resultado: 5, esperado: { codigo: 201, cuerpo: { id: 5 } }, argumentos: [3, diaExtra] },
  { nombre: "PATCH /excepciones-turno/:id", router: editarExcepcionTurnoRouter, metodo: "PATCH", url: "/excepciones-turno/5", urlMala: "/excepciones-turno/0", cuerpo: diaExtra,
    caso: casos.editarExcepcion, resultado: undefined, esperado: { codigo: 204, cuerpo: undefined }, argumentos: [5, diaExtra] },
  { nombre: "DELETE /excepciones-turno/:id", router: eliminarExcepcionTurnoRouter, metodo: "DELETE", url: "/excepciones-turno/5", urlMala: "/excepciones-turno/abc",
    caso: casos.eliminarExcepcion, resultado: undefined, esperado: { codigo: 204, cuerpo: undefined }, argumentos: [5] },
];

describe.each(rutas)("$nombre", (ruta) => {
  const pedir = (rol?: "admin" | "encargado" | "recepcion" | "empleado", url = ruta.url, cuerpo = ruta.cuerpo) =>
    solicitarEnMemoria(ruta.router, ruta.metodo, url, cuerpo, rol);

  it("sin sesión da 401 sin ejecutar el caso de uso", async () => {
    expect((await pedir()).codigo).toBe(401);
    expect(ruta.caso).not.toHaveBeenCalled();
  });
  it.each(["recepcion", "empleado"] as const)("%s recibe 403", async (rol) => {
    expect((await pedir(rol)).codigo).toBe(403);
    expect(ruta.caso).not.toHaveBeenCalled();
  });
  it.each(["admin", "encargado"] as const)("%s puede", async (rol) => {
    ruta.caso.mockResolvedValue(ruta.resultado);
    expect(await pedir(rol)).toEqual(ruta.esperado);
    expect(ruta.caso).toHaveBeenCalledExactlyOnceWith(...ruta.argumentos);
  });
  it("un id inválido da 400", async () => {
    expect((await pedir("admin", ruta.urlMala)).codigo).toBe(400);
    expect(ruta.caso).not.toHaveBeenCalled();
  });
  if (ruta.cuerpo !== undefined) {
    it("un cuerpo inválido da 400", async () => {
      expect((await pedir("admin", ruta.url, { ...(ruta.cuerpo as object), tramos: "mal", dias: "mal" })).codigo).toBe(400);
      expect(ruta.caso).not.toHaveBeenCalled();
    });
  }
  it.each([[new ErrorConflicto("Se solapa"), 409], [new ErrorNoEncontrado("No encontrado"), 404]] as const)("traduce %s a %s", async (error, codigo) => {
    ruta.caso.mockRejectedValue(error);
    expect(await pedir("encargado")).toEqual({ codigo, cuerpo: { error: error.message } });
  });
});
