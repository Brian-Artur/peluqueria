import { pool } from "../db";
import { ErrorNoEncontrado } from "../errores";
import { consultarTurnosEmpleado } from "../repositories/consultarTurnosEmpleado";
import { bloquearTurno } from "../repositories/actualizarTurno";
import { borrarTurno } from "../repositories/borrarTurno";
import { fechaHoySalon } from "./fechaHoySalon";
import { validarBorradoTurno } from "./validarCambioTurno";

export async function eliminarTurno(id: number): Promise<void> {
  const hoy = await fechaHoySalon();
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();
    const empleadoId = await bloquearTurno(id, conexion);
    if (!empleadoId) throw new ErrorNoEncontrado("Turno no encontrado");
    const turnos = await consultarTurnosEmpleado(empleadoId, conexion);
    const actual = turnos.find((turno) => turno.id === id);
    if (!actual) throw new ErrorNoEncontrado("Turno no encontrado");
    validarBorradoTurno(actual, hoy);
    await borrarTurno(id, conexion);
    await conexion.commit();
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}
