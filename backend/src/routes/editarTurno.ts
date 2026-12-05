import { Router } from "express";
import { esquemaDatosTurno } from "@peluqueria/compartido";
import { requierePermiso } from "../middleware/requierePermiso";
import { editarTurno } from "../services/editarTurno";
import { parsearId } from "./parsearId";

export const editarTurnoRouter = Router();

editarTurnoRouter.patch("/turnos/:id", requierePermiso("turnos:gestionar"), async (req, res) => {
  const id = parsearId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id inválido" });
  const resultado = esquemaDatosTurno.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ error: "Datos inválidos", detalles: resultado.error.issues });
  }
  await editarTurno(id, resultado.data);
  res.status(204).send();
});
