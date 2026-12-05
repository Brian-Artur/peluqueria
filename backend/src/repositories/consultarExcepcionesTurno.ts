import { esquemaExcepcionTurno, type ExcepcionTurno, type TramoTurno } from "@peluqueria/compartido";
import type { Connection, RowDataPacket } from "mysql2/promise";
import { pool } from "../db";

interface FilaTramo extends RowDataPacket, TramoTurno { excepcion_id: number }

export async function consultarExcepcionesTurno(empleadoId: number, conexion?: Connection): Promise<ExcepcionTurno[]> {
  const consulta = conexion ?? pool;
  const [filas] = await consulta.query<RowDataPacket[]>(
    `SELECT id, empleado_id, DATE_FORMAT(fecha, '%Y-%m-%d') AS fecha, motivo
      FROM excepcion_turno WHERE empleado_id = ? ORDER BY fecha`, [empleadoId],
  );
  const [tramos] = await consulta.query<FilaTramo[]>(
    `SELECT t.excepcion_id, TIME_FORMAT(t.entra, '%H:%i') AS entra, TIME_FORMAT(t.sale, '%H:%i') AS sale
      FROM excepcion_turno_tramo t JOIN excepcion_turno e ON e.id = t.excepcion_id
      WHERE e.empleado_id = ? ORDER BY t.excepcion_id, t.entra`, [empleadoId],
  );
  return filas.map((fila) => {
    const propios = tramos.filter((tramo) => tramo.excepcion_id === fila.id);
    const horario = propios.map((tramo) => ({ entra: tramo.entra, sale: tramo.sale }));
    return esquemaExcepcionTurno.parse({ ...fila, tramos: horario });
  });
}
