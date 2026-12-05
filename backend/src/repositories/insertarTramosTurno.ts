import type { DiaTurno } from "@peluqueria/compartido";
import type { Connection } from "mysql2/promise";

// Lo comparten crear y editar: al editar se borran los tramos y se vuelven a insertar.
export async function insertarTramosTurno(turnoId: number, dias: DiaTurno[], conexion: Connection): Promise<void> {
  for (const dia of dias) {
    for (const tramo of dia.tramos) {
      await conexion.query(
        "INSERT INTO turno_tramo (turno_id, semana, dia_semana, entra, sale) VALUES (?, ?, ?, ?, ?)",
        [turnoId, dia.semana, dia.dia_semana, tramo.entra, tramo.sale],
      );
    }
  }
}
