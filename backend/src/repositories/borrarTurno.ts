import type { Connection } from "mysql2/promise";

// Los tramos se van con él (ON DELETE CASCADE).
export async function borrarTurno(id: number, conexion: Connection): Promise<void> {
  await conexion.query("DELETE FROM turno WHERE id = ?", [id]);
}
