import { esquemaTurno, type DiaTurno, type TramoTurno, type Turno } from "@peluqueria/compartido";
import type { Connection, RowDataPacket } from "mysql2/promise";
import { pool } from "../db";

interface FilaTurno extends RowDataPacket {
  id: number;
  empleado_id: number;
  desde: string;
  hasta: string | null;
  semanas_ciclo: number;
}
interface FilaTramo extends RowDataPacket, TramoTurno {
  turno_id: number;
  semana: number;
  dia_semana: number;
}

// El SELECT ya ordena por semana, día y entrada: cada fila se añade al día que le toca.
function agruparDias(tramos: FilaTramo[]): DiaTurno[] {
  const dias: DiaTurno[] = [];
  for (const fila of tramos) {
    let dia = dias.find((actual) => actual.semana === fila.semana && actual.dia_semana === fila.dia_semana);
    if (!dia) {
      dia = { semana: fila.semana === 2 ? 2 : 1, dia_semana: fila.dia_semana, tramos: [] };
      dias.push(dia);
    }
    dia.tramos.push({ entra: fila.entra, sale: fila.sale });
  }
  return dias;
}

export async function consultarTurnosEmpleado(empleadoId: number, conexion?: Connection): Promise<Turno[]> {
  const consulta = conexion ?? pool;
  // DATE_FORMAT conserva días civiles como texto, sin conversión de zona horaria del pool.
  const [filas] = await consulta.query<FilaTurno[]>(
    `SELECT id, empleado_id, DATE_FORMAT(desde, '%Y-%m-%d') AS desde, DATE_FORMAT(hasta, '%Y-%m-%d') AS hasta, semanas_ciclo
      FROM turno WHERE empleado_id = ? ORDER BY desde`, [empleadoId],
  );
  const [tramos] = await consulta.query<FilaTramo[]>(
    `SELECT t.turno_id, t.semana, t.dia_semana, TIME_FORMAT(t.entra, '%H:%i') AS entra, TIME_FORMAT(t.sale, '%H:%i') AS sale
      FROM turno_tramo t JOIN turno ON turno.id = t.turno_id
      WHERE turno.empleado_id = ? ORDER BY t.turno_id, t.semana, t.dia_semana, t.entra`, [empleadoId],
  );
  return filas.map((fila) => {
    const propios = tramos.filter((tramo) => tramo.turno_id === fila.id);
    return esquemaTurno.parse({ ...fila, dias: agruparDias(propios) });
  });
}
