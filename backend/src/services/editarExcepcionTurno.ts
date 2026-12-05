import type { DatosExcepcionTurno } from "@peluqueria/compartido";
import { pool } from "../db";
import { ErrorNoEncontrado } from "../errores";
import { actualizarExcepcionTurno, bloquearExcepcionTurno } from "../repositories/actualizarExcepcionTurno";

export async function editarExcepcionTurno(id: number, datos: DatosExcepcionTurno): Promise<void> {
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();
    if (!await bloquearExcepcionTurno(id, conexion)) throw new ErrorNoEncontrado("Día extra no encontrado");
    await actualizarExcepcionTurno(id, datos, conexion);
    await conexion.commit();
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}
