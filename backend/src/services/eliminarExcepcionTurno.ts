import { borrarExcepcionTurno } from "../repositories/borrarExcepcionTurno";
import { ErrorNoEncontrado } from "../errores";

export async function eliminarExcepcionTurno(id: number): Promise<void> {
  if (!await borrarExcepcionTurno(id)) throw new ErrorNoEncontrado("Día extra no encontrado");
}
