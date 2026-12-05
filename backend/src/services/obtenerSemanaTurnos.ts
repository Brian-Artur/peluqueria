import type { SemanaTurnos } from "@peluqueria/compartido";
import { pool } from "../db";
import { consultarEmpleados } from "../repositories/empleadoRepository";
import { consultarEmpleadoDeUsuario } from "../repositories/consultarEmpleadoDeUsuario";
import { consultarTurnosEmpleado } from "../repositories/consultarTurnosEmpleado";
import { consultarExcepcionesTurno } from "../repositories/consultarExcepcionesTurno";
import { consultarContratos } from "../repositories/contratoEmpleadoRepository";
import { construirSemanaEmpleado, type DatosEmpleadoSemana } from "./construirSemanaEmpleado";
import { obtenerHorario } from "./obtenerHorario";
import { obtenerLocal } from "./obtenerLocal";
import { resolverSemana } from "./resolverSemana";

export type OpcionesSemanaTurnos = {
  desde: string;
  usuarioId: number;
  verTodos: boolean;
  verHoras: boolean;
};

async function empleadosVisibles(opciones: OpcionesSemanaTurnos): Promise<{ id: number; nombre: string }[]> {
  if (opciones.verTodos) return await consultarEmpleados(false);
  // Sin ver_todos solo se ve a sí mismo; un usuario sin empleado enlazado no ve a nadie.
  const propio = await consultarEmpleadoDeUsuario(opciones.usuarioId);
  if (!propio) return [];
  return [propio];
}

export async function obtenerSemanaTurnos(opciones: OpcionesSemanaTurnos): Promise<SemanaTurnos> {
  const horario = await obtenerHorario();
  const semanaLocal = resolverSemana(opciones.desde, horario.general, horario.temporadas, horario.excepciones);
  const local = await obtenerLocal();
  const empleados = await empleadosVisibles(opciones);

  const datos: DatosEmpleadoSemana[] = [];
  const conexion = await pool.getConnection();
  try {
    // Todos los empleados del mismo instante: una edición a medias no se cuela en el cuadro.
    await conexion.beginTransaction();
    for (const empleado of empleados) {
      const turnos = await consultarTurnosEmpleado(empleado.id, conexion);
      const excepciones = await consultarExcepcionesTurno(empleado.id, conexion);
      const contratos = await consultarContratos(empleado.id, conexion);
      datos.push({ empleado: { id: empleado.id, nombre: empleado.nombre }, turnos, excepciones, contratos });
    }
    await conexion.commit();
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }

  const resultado: SemanaTurnos = { desde: opciones.desde, empleados: [] };
  for (const empleado of datos) {
    resultado.empleados.push(construirSemanaEmpleado(empleado, semanaLocal, local.maximo_semanal_min, opciones.verHoras));
  }
  return resultado;
}
