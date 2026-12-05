import type {
  Contrato, DiaResuelto, DiaTurnoSemana, EmpleadoSemanaTurnos, ExcepcionTurno, Turno,
} from "@peluqueria/compartido";
import { contratoEnFecha } from "./contratoEnFecha";
import { fueraDeHorario } from "./fueraDeHorario";
import { resolverTurnoDia } from "./resolverTurnoDia";
import { resumirHorasSemana } from "./resumirHorasSemana";

export type DatosEmpleadoSemana = {
  empleado: { id: number; nombre: string };
  turnos: Turno[];
  excepciones: ExcepcionTurno[];
  contratos: Contrato[];
};

// semanaLocal son los 7 días ya resueltos del horario del salón; marcan el rango de la semana.
export function construirSemanaEmpleado(
  datos: DatosEmpleadoSemana, semanaLocal: DiaResuelto[], maximoSemanalMin: number, verHoras: boolean,
): EmpleadoSemanaTurnos {
  const dias: DiaTurnoSemana[] = [];
  for (const diaLocal of semanaLocal) {
    const dia = resolverTurnoDia(diaLocal.fecha, datos.turnos, datos.excepciones);
    dias.push({ ...dia, fuera_de_horario: fueraDeHorario(dia.tramos, diaLocal.tramos) });
  }

  let horas = null;
  if (verHoras) {
    // La jornada de la semana es la del contrato en vigor el primer día.
    const contrato = contratoEnFecha(datos.contratos, semanaLocal[0].fecha);
    horas = resumirHorasSemana(dias, contrato?.jornada_semanal_min ?? null, maximoSemanalMin);
  }
  return { empleado_id: datos.empleado.id, nombre: datos.empleado.nombre, dias, horas };
}
