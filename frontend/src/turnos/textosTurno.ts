import type { SemanasCiclo } from "@peluqueria/compartido";
import type { EstadoTurno } from "./semanaTurno";

export const textosCiclo: Record<SemanasCiclo, string> = { 1: "todas las semanas", 2: "semanas alternas" };
export const textosEstado: Record<EstadoTurno, string> = { vigente: "Vigente", proximo: "Próximo", terminado: "Terminado" };
