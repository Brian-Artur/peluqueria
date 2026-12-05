import { Router } from "express";
import { z } from "zod";
import { esquemaFechaHorario, puede } from "@peluqueria/compartido";
import { requierePermiso } from "../middleware/requierePermiso";
import { obtenerSemanaTurnos } from "../services/obtenerSemanaTurnos";

export const obtenerSemanaTurnosRouter = Router();

const esquemaConsulta = z.object({ desde: esquemaFechaHorario });

obtenerSemanaTurnosRouter.get("/turnos/semana", requierePermiso("turnos:ver"), async (req, res) => {
  const resultado = esquemaConsulta.safeParse(req.query);
  if (!resultado.success) {
    return res.status(400).json({ error: "Datos inválidos", detalles: resultado.error.issues });
  }
  // requierePermiso ya garantiza que hay usuario en sesión.
  const usuario = res.locals.usuario!;
  res.json(await obtenerSemanaTurnos({
    desde: resultado.data.desde,
    usuarioId: usuario.id,
    verTodos: puede(usuario.rol, "turnos:ver_todos"),
    verHoras: puede(usuario.rol, "turnos:gestionar"),
  }));
});
