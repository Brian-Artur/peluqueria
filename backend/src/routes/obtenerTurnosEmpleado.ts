import { Router } from "express";
import { requierePermiso } from "../middleware/requierePermiso";
import { obtenerTurnosEmpleado } from "../services/obtenerTurnosEmpleado";
import { parsearId } from "./parsearId";

export const obtenerTurnosEmpleadoRouter = Router();

// Es la vista de edición de la ficha; cada empleado ve su horario en el cuadro semanal.
obtenerTurnosEmpleadoRouter.get("/empleados/:id/turnos", requierePermiso("turnos:gestionar"), async (req, res) => {
  const id = parsearId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id inválido" });
  res.json(await obtenerTurnosEmpleado(id));
});
