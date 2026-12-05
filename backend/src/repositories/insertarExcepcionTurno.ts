import type { DatosExcepcionTurno } from "@peluqueria/compartido";
import type { Connection, ResultSetHeader } from "mysql2/promise";
import { traducirErrorFechaDuplicada } from "./traducirErrorFechaDuplicada";

export async function insertarExcepcionTurno(
  empleadoId: number, datos: DatosExcepcionTurno, conexion: Connection,
): Promise<number> {
  try {
    const [resultado] = await conexion.query<ResultSetHeader>(
      "INSERT INTO excepcion_turno (empleado_id, fecha, motivo) VALUES (?, ?, ?)",
      [empleadoId, datos.fecha, datos.motivo],
    );
    for (const tramo of datos.tramos) {
      await conexion.query("INSERT INTO excepcion_turno_tramo (excepcion_id, entra, sale) VALUES (?, ?, ?)",
        [resultado.insertId, tramo.entra, tramo.sale]);
    }
    return resultado.insertId;
  } catch (error) {
    traducirErrorFechaDuplicada(error);
  }
}
