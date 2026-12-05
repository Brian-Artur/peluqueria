import type { ResultSetHeader } from "mysql2/promise";
import { pool } from "../db";

export async function borrarExcepcionTurno(id: number): Promise<boolean> {
  const [resultado] = await pool.query<ResultSetHeader>("DELETE FROM excepcion_turno WHERE id = ?", [id]);
  return resultado.affectedRows > 0;
}
