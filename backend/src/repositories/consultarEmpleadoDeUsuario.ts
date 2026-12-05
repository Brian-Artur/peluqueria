import type { RowDataPacket } from "mysql2/promise";
import { pool } from "../db";

// Solo lectura: a diferencia de buscarEmpleadoPorUsuario, no bloquea la fila.
export async function consultarEmpleadoDeUsuario(usuarioId: number): Promise<{ id: number; nombre: string } | null> {
  const [filas] = await pool.query<RowDataPacket[]>(
    "SELECT id, nombre FROM empleado WHERE usuario_id = ? AND activo = TRUE", [usuarioId],
  );
  const fila = filas[0];
  if (!fila) return null;
  return { id: fila.id, nombre: fila.nombre };
}
