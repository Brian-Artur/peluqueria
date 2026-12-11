import { useEffect, useState, type ReactElement } from "react";
import { Link, Navigate } from "react-router";
import { esquemaSemanaTurnos, type DiaTurnoSemana, type SemanaTurnos } from "@peluqueria/compartido";
import { esAbortada, mensajeDeError, pedirJson } from "../peticion";
import { useSesion } from "../sesion/useSesion";
import { fechaDeDia } from "../calendario/horario";
import { diasDeLaSemana, lunesDeEstaSemana, numeroSemanaISO, sumarDias } from "../calendario/fechas";
import { NOMBRES_DIA } from "../calendario/constantes";
import { resumenHoras, textoTramos } from "./cuadroTurnos";
import styles from "./CuadroTurnos.module.css";

type Carga = { desde: string; semana: SemanaTurnos | null; error: string | null };

function CeldaDia({ dia }: { dia: DiaTurnoSemana }): ReactElement {
  if (dia.tramos.length === 0) return <td className={styles.libre}>—</td>;
  let clase = styles.trabaja;
  let titulo: string | undefined;
  if (dia.fuera_de_horario) {
    clase = styles.fuera;
    titulo = "Fuera del horario del local";
  }
  return <td className={clase} title={titulo}>
    {dia.tramos.map((tramo) => <span key={tramo.entra} className={styles.tramo}>{textoTramos([tramo])}</span>)}
    {dia.origen === "excepcion" && <span className={styles.extra}>Día extra{dia.motivo && `: ${dia.motivo}`}</span>}
    {dia.fuera_de_horario && <span className={styles.aviso}>Fuera de horario</span>}
  </td>;
}

export default function CuadroTurnos(): ReactElement {
  const { puede } = useSesion();
  const puedeVer = puede("turnos:ver");
  const verTodos = puede("turnos:ver_todos");
  const [lunes, setLunes] = useState(() => lunesDeEstaSemana(new Date()));
  const [carga, setCarga] = useState<Carga | null>(null);
  const desde = fechaDeDia(lunes);

  useEffect(() => {
    if (!puedeVer) return;
    const controlador = new AbortController();
    pedirJson(`/api/turnos/semana?desde=${desde}`, esquemaSemanaTurnos, { signal: controlador.signal })
      .then((semana) => setCarga({ desde, semana, error: null }))
      .catch((fallo: unknown) => {
        if (!controlador.signal.aborted && !esAbortada(fallo)) setCarga({ desde, semana: null, error: mensajeDeError(fallo) });
      });
    return () => controlador.abort();
  }, [puedeVer, desde]);

  if (!puedeVer) return <Navigate to="/agenda" replace />;

  const dias = diasDeLaSemana(lunes);
  const hoy = fechaDeDia(new Date());
  // Mientras llega la semana nueva se sigue viendo la anterior marcada como cargando.
  const semana = carga?.semana ?? null;
  const cargando = carga?.desde !== desde;
  const conHoras = semana?.empleados.some((empleado) => empleado.horas !== null) ?? false;
  const inicio = dias[0].toLocaleDateString("es-ES", { day: "numeric", month: "short" });
  const fin = dias[6].toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });

  let vacio: string | null = null;
  if (semana !== null && semana.empleados.length === 0) {
    vacio = verTodos ? "No hay empleados activos." : "Tu usuario no está enlazado a ningún empleado: pide a un administrador que lo enlace.";
  }

  return <section className={styles.pagina}>
    <h1>Turnos</h1>
    {puede("empleados:ver") && <Link className={styles.enlace} to="/empleados">Volver a empleados</Link>}
    <div className={styles.semana}>
      <button type="button" aria-label="Semana anterior" onClick={() => setLunes(sumarDias(lunes, -7))}>‹</button>
      <strong>Semana {numeroSemanaISO(lunes)} · {inicio} – {fin}</strong>
      <button type="button" aria-label="Semana siguiente" onClick={() => setLunes(sumarDias(lunes, 7))}>›</button>
      <button type="button" onClick={() => setLunes(lunesDeEstaSemana(new Date()))}>Esta semana</button>
      {cargando && <span role="status" className={styles.ayuda}>Cargando…</span>}
    </div>
    {carga?.error && <p role="alert" className={styles.error}>No se pudieron cargar los turnos: {carga.error}</p>}
    {vacio !== null && <p className={styles.ayuda}>{vacio}</p>}
    {semana !== null && semana.empleados.length > 0 && <div className={styles.desplazamiento} role="region"
      aria-label="Turnos por empleado y día" tabIndex={0}>
      <table className={styles.tabla} aria-busy={cargando}>
        <thead><tr>
          <th className={styles.nombre} scope="col">Empleado</th>
          {dias.map((dia) => <th key={dia.getTime()} scope="col" className={fechaDeDia(dia) === hoy ? styles.hoy : undefined}>
            {NOMBRES_DIA[dia.getDay()]} {dia.getDate()}
          </th>)}
          {conHoras && <th scope="col">Horas</th>}
        </tr></thead>
        <tbody>{semana.empleados.map((empleado) => {
          const horas = empleado.horas === null ? null : resumenHoras(empleado.horas);
          return <tr key={empleado.empleado_id}>
            <th className={styles.nombre} scope="row">
              {puede("empleados:ver") ? <Link to={`/empleados/${empleado.empleado_id}`}>{empleado.nombre}</Link> : empleado.nombre}
            </th>
            {empleado.dias.map((dia) => <CeldaDia key={dia.fecha} dia={dia} />)}
            {conHoras && <td className={horas !== null && horas.avisos.length > 0 ? styles.avisoHoras : undefined}>
              {horas?.texto}
              {horas?.avisos.map((aviso) => <span key={aviso} className={styles.aviso}>{aviso}</span>)}
            </td>}
          </tr>;
        })}</tbody>
      </table>
    </div>}
  </section>;
}
