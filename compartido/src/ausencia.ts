import { z } from "zod";
import { esquemaFechaHorario, esquemaHora } from "./horario";

const esquemaId = z.number().int().positive();

export const esquemaTipoAusencia = z.object({
  id: esquemaId,
  nombre: z.string(),
  activo: z.boolean(),
});

export const esquemaDatosTipoAusencia = z.object({
  nombre: z.string({ error: "El nombre debe ser un texto" })
    .trim().min(1, "El nombre es obligatorio")
    .max(60, "El nombre no puede superar los 60 caracteres"),
  activo: z.boolean({ error: "Indica si el tipo está activo" }),
}, { error: "Los datos del tipo de ausencia deben ser un objeto" });

// Las horas en las que el empleado no está; se restan a los tramos de su turno ese día.
export const esquemaFranjaAusencia = z.object({ inicio: esquemaHora, fin: esquemaHora }).refine(
  (franja) => franja.inicio < franja.fin,
  { message: "La hora de inicio debe ser anterior a la de fin", path: ["fin"] },
);

// El orden de desde y hasta, y los solapes con otras ausencias, se comprueban en el servicio para responder con 409.
export const esquemaDatosAusencia = z.object({
  tipo_ausencia_id: z.number({ error: "El tipo de ausencia debe ser un número" })
    .int("El tipo de ausencia debe ser un número entero")
    .positive("Elige un tipo de ausencia"),
  desde: esquemaFechaHorario,
  // null = sin fecha de fin (una baja sin fecha de alta).
  hasta: esquemaFechaHorario.nullable(),
  franja: esquemaFranjaAusencia.nullable(),
  nota: z.string({ error: "La nota debe ser un texto o null" })
    .trim().max(200, "La nota no puede superar los 200 caracteres")
    .nullable().transform((valor) => valor === "" ? null : valor),
}, { error: "Los datos de la ausencia deben ser un objeto" }).refine(
  (datos) => datos.franja === null || datos.hasta === datos.desde,
  { message: "Una ausencia de unas horas debe empezar y terminar el mismo día", path: ["franja"] },
);

export const esquemaAusencia = z.object({
  id: esquemaId,
  empleado_id: esquemaId,
  tipo_ausencia_id: esquemaId,
  tipo_ausencia_nombre: z.string(),
  desde: esquemaFechaHorario,
  hasta: esquemaFechaHorario.nullable(),
  franja: esquemaFranjaAusencia.nullable(),
  nota: z.string().nullable(),
});

export type TipoAusencia = z.infer<typeof esquemaTipoAusencia>;
export type DatosTipoAusencia = z.infer<typeof esquemaDatosTipoAusencia>;
export type FranjaAusencia = z.infer<typeof esquemaFranjaAusencia>;
export type DatosAusencia = z.infer<typeof esquemaDatosAusencia>;
export type Ausencia = z.infer<typeof esquemaAusencia>;
