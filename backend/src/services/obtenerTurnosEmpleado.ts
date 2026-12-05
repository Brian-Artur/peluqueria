import type { TurnosEmpleado } from "@peluqueria/compartido";
import { pool } from "../db";
import { ErrorNoEncontrado } from "../errores";
import { buscarEmpleadoPorId } from "../repositories/empleadoRepository";
import { consultarTurnosEmpleado } from "../repositories/consultarTurnosEmpleado";
import { consultarExcepcionesTurno } from "../repositories/consultarExcepcionesTurno";

export async function obtenerTurnosEmpleado(empleadoId: number): Promise<TurnosEmpleado> {
  if (!await buscarEmpleadoPorId(empleadoId)) throw new ErrorNoEncontrado("Empleado no encontrado");
  const conexion = await pool.getConnection();
  try {
    // Turnos y excepciones del mismo instante: una edición a medias no se cuela en la respuesta.
    await conexion.beginTransaction();
    const turnos = await consultarTurnosEmpleado(empleadoId, conexion);
    const excepciones = await consultarExcepcionesTurno(empleadoId, conexion);
    await conexion.commit();
    return { turnos, excepciones };
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}
