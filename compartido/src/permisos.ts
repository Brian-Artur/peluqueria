import { z } from "zod";
import type { Rol } from "./usuario";

export const esquemaPermiso = z.enum([
  "citas:ver",
  "citas:gestionar",
  "citas:completar",
  "clientes:ver",
  "clientes:gestionar",
  "servicios:gestionar",
  "usuarios:gestionar",
  "sesion:contrasena",
  "empleados:ver",
  "empleados:gestionar",
  "rendimiento:ver",
  "rendimiento:gestionar",
  "local:gestionar",
  "turnos:ver",
  "turnos:ver_todos",
  "turnos:gestionar",
  "ausencias:gestionar",
]);

export type Permiso = z.infer<typeof esquemaPermiso>;

// Única fuente de quién puede qué: el backend la hace cumplir y el frontend
// la usa solo para ocultar botones; ocultarlos no protege la API.
export const rolesPorPermiso: Record<Permiso, Rol[]> = {
  "citas:ver": ["admin", "encargado", "recepcion", "empleado"],
  "citas:gestionar": ["admin", "encargado", "recepcion"],
  "citas:completar": ["admin", "encargado", "recepcion", "empleado"],
  "clientes:ver": ["admin", "encargado", "recepcion", "empleado"],
  "clientes:gestionar": ["admin", "encargado", "recepcion"],
  "servicios:gestionar": ["admin", "encargado"],
  "usuarios:gestionar": ["admin"],
  "sesion:contrasena": ["admin", "encargado", "recepcion", "empleado"],
  "empleados:ver": ["admin", "encargado", "recepcion"],
  "empleados:gestionar": ["admin", "encargado"],
  "rendimiento:ver": ["admin", "encargado"],
  "rendimiento:gestionar": ["admin", "encargado"],
  "local:gestionar": ["admin", "encargado"],
  // Sin ver_todos, el backend solo devuelve el turno del empleado enlazado al usuario.
  "turnos:ver": ["admin", "encargado", "recepcion", "empleado"],
  "turnos:ver_todos": ["admin", "encargado", "recepcion"],
  "turnos:gestionar": ["admin", "encargado"],
  // También da acceso al tipo y la nota: una baja es dato de salud y los demás solo ven "Ausente".
  "ausencias:gestionar": ["admin", "encargado"],
};

export function puede(rol: Rol, permiso: Permiso): boolean {
  return rolesPorPermiso[permiso].includes(rol);
}
