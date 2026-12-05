import { Router } from "express";
import { esquemaDatosExcepcionTurno } from "@peluqueria/compartido";
import { requierePermiso } from "../middleware/requierePermiso";
import { crearExcepcionTurno } from "../services/crearExcepcionTurno";
import { parsearId } from "./parsearId";

export const crearExcepcionTurnoRouter = Router();

crearExcepcionTurnoRouter.post("/empleados/:id/excepciones-turno", requierePermiso("turnos:gestionar"), async (req, res) => {
  const empleadoId = parsearId(req.params.id);
  if (!empleadoId) return res.status(400).json({ error: "Id inválido" });
  const resultado = esquemaDatosExcepcionTurno.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ error: "Datos inválidos", detalles: resultado.error.issues });
  }
  const id = await crearExcepcionTurno(empleadoId, resultado.data);
  res.status(201).json({ id });
});
