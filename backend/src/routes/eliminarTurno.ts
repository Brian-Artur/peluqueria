import { Router } from "express";
import { requierePermiso } from "../middleware/requierePermiso";
import { eliminarTurno } from "../services/eliminarTurno";
import { parsearId } from "./parsearId";

export const eliminarTurnoRouter = Router();

eliminarTurnoRouter.delete("/turnos/:id", requierePermiso("turnos:gestionar"), async (req, res) => {
  const id = parsearId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id inválido" });
  await eliminarTurno(id);
  res.status(204).send();
});
