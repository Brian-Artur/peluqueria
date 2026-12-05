import { Router } from "express";
import { esquemaDatosTurno } from "@peluqueria/compartido";
import { requierePermiso } from "../middleware/requierePermiso";
import { crearTurno } from "../services/crearTurno";
import { parsearId } from "./parsearId";

export const crearTurnoRouter = Router();

crearTurnoRouter.post("/empleados/:id/turnos", requierePermiso("turnos:gestionar"), async (req, res) => {
  const empleadoId = parsearId(req.params.id);
  if (!empleadoId) return res.status(400).json({ error: "Id inválido" });
  const resultado = esquemaDatosTurno.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ error: "Datos inválidos", detalles: resultado.error.issues });
  }
  const id = await crearTurno(empleadoId, resultado.data);
  res.status(201).json({ id });
});
