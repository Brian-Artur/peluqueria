import { afterEach, describe, expect, it, vi } from "vitest";
import { obtenerSemanaTurnosRouter } from "./obtenerSemanaTurnos";
import { solicitarEnMemoria } from "./solicitarEnMemoria.pruebas";

const { ejecutar } = vi.hoisted(() => ({ ejecutar: vi.fn() }));
vi.mock("../services/obtenerSemanaTurnos", () => ({ obtenerSemanaTurnos: ejecutar }));
afterEach(() => vi.resetAllMocks());
const semana = { desde: "2027-01-04", empleados: [] };

describe("GET /turnos/semana", () => {
  it("sin sesión da 401", async () => {
    expect((await solicitarEnMemoria(obtenerSemanaTurnosRouter, "GET", "/turnos/semana?desde=2027-01-04")).codigo).toBe(401);
    expect(ejecutar).not.toHaveBeenCalled();
  });

  it.each([
    ["admin", true, true], ["encargado", true, true], ["recepcion", true, false], ["empleado", false, false],
  ] as const)("%s: ver todos = %s, ver horas = %s", async (rol, verTodos, verHoras) => {
    ejecutar.mockResolvedValue(semana);
    expect(await solicitarEnMemoria(obtenerSemanaTurnosRouter, "GET", "/turnos/semana?desde=2027-01-04", undefined, rol))
      .toEqual({ codigo: 200, cuerpo: semana });
    expect(ejecutar).toHaveBeenCalledExactlyOnceWith({ desde: "2027-01-04", usuarioId: 7, verTodos, verHoras });
  });

  it.each(["", "?desde=2027-02-30", "?desde=hoy"])("consulta %j da 400", async (consulta) => {
    expect((await solicitarEnMemoria(obtenerSemanaTurnosRouter, "GET", `/turnos/semana${consulta}`, undefined, "admin")).codigo).toBe(400);
    expect(ejecutar).not.toHaveBeenCalled();
  });
});
