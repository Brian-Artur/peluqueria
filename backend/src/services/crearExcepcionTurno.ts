import type { DatosExcepcionTurno } from "@peluqueria/compartido";
import { pool } from "../db";
import { ErrorNoEncontrado } from "../errores";
import { bloquearEmpleado } from "../repositories/empleadoRepository";
import { insertarExcepcionTurno } from "../repositories/insertarExcepcionTurno";

export async function crearExcepcionTurno(empleadoId: number, datos: DatosExcepcionTurno): Promise<number> {
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();
    if (!await bloquearEmpleado(empleadoId, conexion)) throw new ErrorNoEncontrado("Empleado no encontrado");
    const id = await insertarExcepcionTurno(empleadoId, datos, conexion);
    await conexion.commit();
    return id;
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}
