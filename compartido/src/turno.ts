import { z } from "zod";
import { esquemaFechaHorario, esquemaHora } from "./horario";

const esquemaId = z.number().int().positive();

export const esquemaTramoTurno = z.object({ entra: esquemaHora, sale: esquemaHora }).refine(
  (tramo) => tramo.entra < tramo.sale,
  { message: "La entrada debe ser anterior a la salida", path: ["sale"] },
);

const esquemaTramosTurno = z.array(esquemaTramoTurno).refine((tramos) => {
  for (let indice = 1; indice < tramos.length; indice++) {
    if (tramos[indice].entra < tramos[indice - 1].sale) return false;
  }
  return true;
}, "Los tramos deben estar ordenados y no solaparse");

export const esquemaSemanasCiclo = z.union([z.literal(1), z.literal(2)], {
  error: "El ciclo debe ser de 1 o 2 semanas",
});

export const esquemaDiaTurno = z.object({
  semana: esquemaSemanasCiclo,
  dia_semana: z.number().int().min(0).max(6),
  tramos: esquemaTramosTurno,
});

// El orden de desde y hasta, y los solapes con otros turnos, se comprueban en el servicio para responder con 409.
export const esquemaDatosTurno = z.object({
  desde: esquemaFechaHorario,
  hasta: esquemaFechaHorario.nullable(),
  semanas_ciclo: esquemaSemanasCiclo,
  dias: z.array(esquemaDiaTurno).max(14),
}).superRefine((datos, contexto) => {
  const vistos = new Set<string>();
  for (const dia of datos.dias) {
    if (dia.semana > datos.semanas_ciclo) {
      contexto.addIssue({ code: "custom", path: ["dias"], message: "Un turno de una semana solo puede tener días de la semana 1" });
    }
    const clave = `${dia.semana}-${dia.dia_semana}`;
    if (vistos.has(clave)) {
      contexto.addIssue({ code: "custom", path: ["dias"], message: "No se puede repetir un día en la misma semana del ciclo" });
    }
    vistos.add(clave);
  }
});

export const esquemaTurno = z.object({
  id: esquemaId,
  empleado_id: esquemaId,
  desde: esquemaFechaHorario,
  hasta: esquemaFechaHorario.nullable(),
  semanas_ciclo: esquemaSemanasCiclo,
  dias: z.array(esquemaDiaTurno),
});

// Solo sirve para trabajar: quitar un día es una ausencia (v4.6), por eso exige al menos un tramo.
export const esquemaDatosExcepcionTurno = z.object({
  fecha: esquemaFechaHorario,
  motivo: z.string().trim().max(200).nullable().transform((valor) => valor === "" ? null : valor),
  tramos: esquemaTramosTurno.min(1, "Un día extra necesita al menos un tramo"),
});

export const esquemaExcepcionTurno = esquemaDatosExcepcionTurno.safeExtend({
  id: esquemaId,
  empleado_id: esquemaId,
});

export const esquemaTurnosEmpleado = z.object({
  turnos: z.array(esquemaTurno),
  excepciones: z.array(esquemaExcepcionTurno),
});

export const esquemaDiaTurnoResuelto = z.object({
  fecha: esquemaFechaHorario,
  tramos: esquemaTramosTurno,
  origen: z.enum(["turno", "excepcion", "sin_turno"]),
  motivo: z.string().nullable(),
});

// Avisar de un turno fuera del horario del local no es personal: lo ve cualquiera que vea ese turno.
export const esquemaDiaTurnoSemana = esquemaDiaTurnoResuelto.extend({ fuera_de_horario: z.boolean() });

// Jornada y posibles horas extra: solo para quien gestiona turnos (permiso turnos:gestionar).
export const esquemaHorasSemana = z.object({
  minutos: z.number().int().nonnegative(),
  jornada_semanal_min: z.number().int().positive().nullable(),
  maximo_semanal_min: z.number().int().positive(),
  supera_jornada: z.boolean(),
  supera_maximo: z.boolean(),
});

export const esquemaEmpleadoSemanaTurnos = z.object({
  empleado_id: esquemaId,
  nombre: z.string(),
  dias: z.array(esquemaDiaTurnoSemana).length(7),
  horas: esquemaHorasSemana.nullable(),
});

export const esquemaSemanaTurnos = z.object({
  desde: esquemaFechaHorario,
  empleados: z.array(esquemaEmpleadoSemanaTurnos),
});

export type TramoTurno = z.infer<typeof esquemaTramoTurno>;
export type SemanasCiclo = z.infer<typeof esquemaSemanasCiclo>;
export type DiaTurno = z.infer<typeof esquemaDiaTurno>;
export type DatosTurno = z.infer<typeof esquemaDatosTurno>;
export type Turno = z.infer<typeof esquemaTurno>;
export type DatosExcepcionTurno = z.infer<typeof esquemaDatosExcepcionTurno>;
export type ExcepcionTurno = z.infer<typeof esquemaExcepcionTurno>;
export type TurnosEmpleado = z.infer<typeof esquemaTurnosEmpleado>;
export type DiaTurnoResuelto = z.infer<typeof esquemaDiaTurnoResuelto>;
export type DiaTurnoSemana = z.infer<typeof esquemaDiaTurnoSemana>;
export type HorasSemana = z.infer<typeof esquemaHorasSemana>;
export type EmpleadoSemanaTurnos = z.infer<typeof esquemaEmpleadoSemanaTurnos>;
export type SemanaTurnos = z.infer<typeof esquemaSemanaTurnos>;
