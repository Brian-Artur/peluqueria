import type { DatosExcepcionTurno } from "@peluqueria/compartido";
import type { Connection, RowDataPacket } from "mysql2/promise";
import { traducirErrorFechaDuplicada } from "./traducirErrorFechaDuplicada";

export async function bloquearExcepcionTurno(id: number, conexion: Connection): Promise<boolean> {
  const [filas] = await conexion.query<RowDataPacket[]>("SELECT id FROM excepcion_turno WHERE id = ? FOR UPDATE", [id]);
  return filas.length > 0;
}

export async function actualizarExcepcionTurno(id: number, datos: DatosExcepcionTurno, conexion: Connection): Promise<void> {
  try {
    await conexion.query("UPDATE excepcion_turno SET fecha = ?, motivo = ? WHERE id = ?", [datos.fecha, datos.motivo, id]);
    await conexion.query("DELETE FROM excepcion_turno_tramo WHERE excepcion_id = ?", [id]);
    for (const tramo of datos.tramos) {
      await conexion.query("INSERT INTO excepcion_turno_tramo (excepcion_id, entra, sale) VALUES (?, ?, ?)",
        [id, tramo.entra, tramo.sale]);
    }
  } catch (error) {
    traducirErrorFechaDuplicada(error);
  }
}
