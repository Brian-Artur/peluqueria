import type { DatosTurno } from "@peluqueria/compartido";
import type { Connection, RowDataPacket } from "mysql2/promise";
import { insertarTramosTurno } from "./insertarTramosTurno";

// Devuelve el empleado del turno para que el servicio bloquee también su fila.
export async function bloquearTurno(id: number, conexion: Connection): Promise<number | null> {
  const [filas] = await conexion.query<RowDataPacket[]>("SELECT empleado_id FROM turno WHERE id = ? FOR UPDATE", [id]);
  return filas[0]?.empleado_id ?? null;
}

export async function actualizarTurno(id: number, datos: DatosTurno, conexion: Connection): Promise<void> {
  await conexion.query("UPDATE turno SET desde = ?, hasta = ?, semanas_ciclo = ? WHERE id = ?",
    [datos.desde, datos.hasta, datos.semanas_ciclo, id]);
  await conexion.query("DELETE FROM turno_tramo WHERE turno_id = ?", [id]);
  await insertarTramosTurno(id, datos.dias, conexion);
}
