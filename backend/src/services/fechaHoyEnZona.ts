// "Hoy" es el día del salón, no el del servidor: a las 00:30 en Madrid el servidor en UTC aún va por ayer.
export function fechaHoyEnZona(zonaHoraria: string, ahora: Date): string {
  const formato = new Intl.DateTimeFormat("en-CA", {
    timeZone: zonaHoraria, year: "numeric", month: "2-digit", day: "2-digit",
  });
  return formato.format(ahora);
}
