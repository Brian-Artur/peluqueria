import { Router } from "express";
import { esquemaDatosExcepcionTurno } from "@peluqueria/compartido";
import { requierePermiso } from "../middleware/requierePermiso";
import { editarExcepcionTurno } from "../services/editarExcepcionTurno";
import { parsearId } from "./parsearId";

export const editarExcepcionTurnoRouter = Router();

editarExcepcionTurnoRouter.patch("/excepciones-turno/:id", requierePermiso("turnos:gestionar"), async (req, res) => {
  const id = parsearId(req.params.id);
  if (!id) return res.status(400).json({ error: "Id inválido" });
  const resultado = esquemaDatosExcepcionTurno.safeParse(req.body);
  if (!resultado.success) {
    return res.status(400).json({ error: "Datos inválidos", detalles: resultado.error.issues });
  }
  await editarExcepcionTurno(id, resultado.data);
  res.status(204).send();
});
