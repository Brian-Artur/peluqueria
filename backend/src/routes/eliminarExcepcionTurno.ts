import { Router } from "express";
import { requierePermiso } from "../middleware/requierePermiso";
import { eliminarExcepcionTurno } from "../services/eliminarExcepcionTurno";
import { parsearId } from "./parsearId";

export const eliminarExcepcionTurnoRouter = Router();

eliminarExcepcionTurnoRouter.delete("/excepciones-turno/:id", requierePermiso("turnos:gestionar"), async (req, res) => {
  const id = parsearId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id inválido" });
  await eliminarExcepcionTurno(id);
  res.status(204).send();
});
