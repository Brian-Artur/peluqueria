import { describe, expect, it } from "vitest";
import type { DiaTurno, Turno } from "@peluqueria/compartido";
import { añadirTramoTurno, cambiarCiclo, cambiarTramosDelDia, estadoTurno, tramosDelDia, turnoEmpezado } from "./semanaTurno";

const manana = { entra: "09:00", sale: "14:00" };
const dias: DiaTurno[] = [{ semana: 1, dia_semana: 2, tramos: [manana] }, { semana: 1, dia_semana: 6, tramos: [manana] }];

describe("editar los días de un turno", () => {
  it("lee los tramos de un día y semana, o ninguno", () => {
    expect(tramosDelDia(dias, 1, 2)).toEqual([manana]);
    expect(tramosDelDia(dias, 2, 2)).toEqual([]);
  });

  it("cambia un día sin tocar los demás y quita el día si se queda sin tramos", () => {
    const tarde = { entra: "16:00", sale: "20:00" };
    expect(tramosDelDia(cambiarTramosDelDia(dias, 1, 2, [manana, tarde]), 1, 2)).toEqual([manana, tarde]);
    const sinMartes = cambiarTramosDelDia(dias, 1, 2, []);
    expect(sinMartes).toEqual([{ semana: 1, dia_semana: 6, tramos: [manana] }]);
  });

  it("al pasar a 2 semanas copia la semana 1; al volver a 1 quita la semana 2", () => {
    const alterno = cambiarCiclo(dias, 2);
    expect(tramosDelDia(alterno, 2, 6)).toEqual([manana]);
    expect(alterno).toHaveLength(4);
    expect(cambiarCiclo(cambiarTramosDelDia(alterno, 2, 3, [manana]), 1)).toEqual(dias);
  });

  it("añade un tramo una hora después del último, sin pasar de medianoche", () => {
    expect(añadirTramoTurno([])).toEqual([manana]);
    expect(añadirTramoTurno([manana])).toEqual([manana, { entra: "15:00", sale: "19:00" }]);
    expect(añadirTramoTurno([{ entra: "20:00", sale: "23:00" }]).at(-1)).toEqual({ entra: "23:50", sale: "23:55" });
  });
});

describe("estado de un turno", () => {
  const turno: Turno = { id: 1, empleado_id: 3, desde: "2027-01-04", hasta: "2027-06-30", semanas_ciclo: 1, dias: [] };
  it.each([["2027-01-03", "proximo"], ["2027-01-04", "vigente"], ["2027-06-30", "vigente"], ["2027-07-01", "terminado"]])(
    "el %s está %s", (hoy, estado) => {
      expect(estadoTurno(turno, hoy)).toBe(estado);
    },
  );
  it("un turno sin fin nunca termina", () => {
    expect(estadoTurno({ ...turno, hasta: null }, "2099-01-01")).toBe("vigente");
  });
  it("ha empezado desde su primer día", () => {
    expect(turnoEmpezado(turno, "2027-01-03")).toBe(false);
    expect(turnoEmpezado(turno, "2027-01-04")).toBe(true);
  });
});
