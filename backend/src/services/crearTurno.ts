import type { DatosTurno } from "@peluqueria/compartido";
import { pool } from "../db";
import { ErrorNoEncontrado } from "../errores";
import { bloquearEmpleado } from "../repositories/empleadoRepository";
import { consultarTurnosEmpleado } from "../repositories/consultarTurnosEmpleado";
import { insertarTurno } from "../repositories/insertarTurno";
import { validarTurno } from "./validarTurno";

export async function crearTurno(empleadoId: number, datos: DatosTurno): Promise<number> {
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();
    // Bloquear al empleado serializa dos altas simultáneas: no pueden comprobar el mismo hueco a la vez.
    if (!await bloquearEmpleado(empleadoId, conexion)) throw new ErrorNoEncontrado("Empleado no encontrado");
    const turnos = await consultarTurnosEmpleado(empleadoId, conexion);
    validarTurno(datos, turnos);
    const id = await insertarTurno(empleadoId, datos, conexion);
    await conexion.commit();
    return id;
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}
