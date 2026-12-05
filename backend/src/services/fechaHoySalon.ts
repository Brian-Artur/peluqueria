import { consultarLocal } from "../repositories/consultarLocal";
import { ErrorNoEncontrado } from "../errores";
import { fechaHoyEnZona } from "./fechaHoyEnZona";

export async function fechaHoySalon(): Promise<string> {
  const local = await consultarLocal();
  if (!local) throw new ErrorNoEncontrado("Local no encontrado");
  return fechaHoyEnZona(local.zona_horaria, new Date());
}
