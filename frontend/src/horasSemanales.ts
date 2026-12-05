// En la API las horas semanales viajan en minutos (2250); en pantalla se escriben y leen en horas ("37,5").

export function minutosAHoras(minutos: number): string {
  return (minutos / 60).toLocaleString("es-ES", { maximumFractionDigits: 2, useGrouping: false });
}

// Vacío = sin dato. Un texto que no es un número devuelve NaN para que el esquema Zod dé el mensaje.
export function horasAMinutos(texto: string): number | null {
  const limpio = texto.trim().replace(",", ".");
  if (limpio === "") return null;
  if (!/^\d+(\.\d+)?$/.test(limpio)) return Number.NaN;
  return Math.round(Number(limpio) * 60);
}
