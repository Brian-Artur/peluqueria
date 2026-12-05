import type { Contrato } from "@peluqueria/compartido";

// A diferencia de contratoVigente (el de hoy), sirve para semanas pasadas o futuras.
export function contratoEnFecha(contratos: Contrato[], fecha: string): Contrato | null {
  const contrato = contratos.find((actual) => actual.desde <= fecha && (actual.hasta === null || fecha <= actual.hasta));
  return contrato ?? null;
}
