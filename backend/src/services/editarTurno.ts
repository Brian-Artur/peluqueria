import type { DatosTurno } from "@peluqueria/compartido";
import { pool } from "../db";
import { ErrorNoEncontrado } from "../errores";
import { bloquearEmpleado } from "../repositories/empleadoRepository";
import { consultarTurnosEmpleado } from "../repositories/consultarTurnosEmpleado";
import { actualizarTurno, bloquearTurno } from "../repositories/actualizarTurno";
import { fechaHoySalon } from "./fechaHoySalon";
import { validarCambioTurno } from "./validarCambioTurno";
import { validarTurno } from "./validarTurno";

export async function editarTurno(id: number, datos: DatosTurno): Promise<void> {
  const hoy = await fechaHoySalon();
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();
    const empleadoId = await bloquearTurno(id, conexion);
    if (!empleadoId) throw new ErrorNoEncontrado("Turno no encontrado");
    await bloquearEmpleado(empleadoId, conexion);
    const turnos = await consultarTurnosEmpleado(empleadoId, conexion);
    const actual = turnos.find((turno) => turno.id === id);
    if (!actual) throw new ErrorNoEncontrado("Turno no encontrado");
    validarCambioTurno(actual, datos, hoy);
    validarTurno(datos, turnos, id);
    await actualizarTurno(id, datos, conexion);
    await conexion.commit();
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}
