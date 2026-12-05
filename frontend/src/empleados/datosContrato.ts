import type { NuevoContrato, TipoContrato } from "@peluqueria/compartido";
import { horasAMinutos } from "../horasSemanales";

export type FormularioContrato = {
  tipo: TipoContrato; desde: string; tutor_id: string; empresa: string;
  // En horas, tal como se escribe ("37,5"); vacío = sin jornada fijada.
  jornada_horas: string;
};

export const contratoVacio: FormularioContrato = { tipo: "plantilla", desde: "", tutor_id: "", empresa: "", jornada_horas: "" };

export function datosContrato(valor: FormularioContrato): NuevoContrato {
  return {
    tipo: valor.tipo, desde: valor.desde,
    tutor_id: valor.tipo === "practicas" && valor.tutor_id !== "" ? Number(valor.tutor_id) : null,
    empresa: valor.tipo === "externo" ? valor.empresa : null,
    jornada_semanal_min: horasAMinutos(valor.jornada_horas),
  };
}
