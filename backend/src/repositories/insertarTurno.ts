import type { DatosTurno } from "@peluqueria/compartido";
import type { Connection, ResultSetHeader } from "mysql2/promise";
import { insertarTramosTurno } from "./insertarTramosTurno";

export async function insertarTurno(empleadoId: number, datos: DatosTurno, conexion: Connection): Promise<number> {
  const [resultado] = await conexion.query<ResultSetHeader>(
    "INSERT INTO turno (empleado_id, desde, hasta, semanas_ciclo) VALUES (?, ?, ?, ?)",
    [empleadoId, datos.desde, datos.hasta, datos.semanas_ciclo],
  );
  await insertarTramosTurno(resultado.insertId, datos.dias, conexion);
  return resultado.insertId;
}
