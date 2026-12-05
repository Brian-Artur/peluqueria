import { useEffect, useState, type ReactElement } from "react";
import {
  esquemaTurnosEmpleado, type DatosExcepcionTurno, type DatosTurno, type ExcepcionTurno, type TurnosEmpleado as Datos,
} from "@peluqueria/compartido";
import { esAbortada, mensajeDeError, pedir, pedirJson } from "../peticion";
import { fechaDeDia } from "../calendario/horario";
import FilaTurno from "./FilaTurno";
import FichaTurno from "./FichaTurno";
import FilaDiaExtra from "./FilaDiaExtra";
import FichaDiaExtra from "./FichaDiaExtra";
import styles from "./TurnosEmpleado.module.css";

type Props = { empleadoId: number };

function opcionesJson(method: string, datos: unknown): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(datos) };
}

function separarDiasExtra(dias: ExcepcionTurno[], hoy: string): { proximos: ExcepcionTurno[]; pasados: ExcepcionTurno[] } {
  const proximos = dias.filter((dia) => dia.fecha >= hoy);
  const pasados = dias.filter((dia) => dia.fecha < hoy);
  pasados.reverse();
  return { proximos, pasados };
}

// Carga y guarda sus propios datos: la ficha del empleado no necesita conocer los turnos.
export default function TurnosEmpleado({ empleadoId }: Props): ReactElement {
  const url = `/api/empleados/${empleadoId}/turnos`;
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [revision, setRevision] = useState(0);
  const [guardado, setGuardado] = useState(false);
  const [nuevoTurno, setNuevoTurno] = useState(false);
  const [nuevoDia, setNuevoDia] = useState(false);
  const hoy = fechaDeDia(new Date());

  useEffect(() => {
    const controlador = new AbortController();
    pedirJson(url, esquemaTurnosEmpleado, { signal: controlador.signal })
      .then((recibidos) => { setDatos(recibidos); setError(null); })
      .catch((fallo: unknown) => {
        if (!controlador.signal.aborted && !esAbortada(fallo)) setError(`No se pudieron cargar los turnos: ${mensajeDeError(fallo)}`);
      })
      .finally(() => { if (!controlador.signal.aborted) setCargando(false); });
    return () => controlador.abort();
  }, [url]);

  const escribir = async (accion: () => Promise<unknown>): Promise<void> => {
    setGuardado(false);
    setCargando(true);
    try {
      await accion();
      try {
        setDatos(await pedirJson(url, esquemaTurnosEmpleado));
        setRevision((anterior) => anterior + 1);
        setError(null);
        setGuardado(true);
      } catch (fallo) {
        // Ocultar los formularios evita repetir una creación que el servidor ya aceptó.
        setDatos(null);
        setError(`Los cambios se guardaron, pero no se pudieron refrescar los turnos. Recarga la ficha: ${mensajeDeError(fallo)}`);
      }
    } finally {
      setCargando(false);
    }
  };

  const guardarTurno = async (id: number | null, turno: DatosTurno): Promise<void> => {
    if (id === null) {
      await escribir(() => pedir(url, opcionesJson("POST", turno)));
      setNuevoTurno(false);
      return;
    }
    await escribir(() => pedir(`/api/turnos/${id}`, opcionesJson("PATCH", turno)));
  };
  const eliminarTurno = (id: number): Promise<void> => escribir(() => pedir(`/api/turnos/${id}`, { method: "DELETE" }));
  const guardarDia = async (id: number | null, dia: DatosExcepcionTurno): Promise<void> => {
    if (id === null) {
      await escribir(() => pedir(`/api/empleados/${empleadoId}/excepciones-turno`, opcionesJson("POST", dia)));
      setNuevoDia(false);
      return;
    }
    await escribir(() => pedir(`/api/excepciones-turno/${id}`, opcionesJson("PATCH", dia)));
  };
  const eliminarDia = (id: number): Promise<void> => escribir(() => pedir(`/api/excepciones-turno/${id}`, { method: "DELETE" }));

  let contenido: ReactElement | null = null;
  if (datos) {
    const { proximos, pasados } = separarDiasExtra(datos.excepciones, hoy);
    contenido = <fieldset className={styles.contenido} disabled={cargando}>
      <h3 className={styles.subtitulo}>Horario semanal</h3>
      <ul className={styles.lista}>{datos.turnos.map((turno) => <FilaTurno key={turno.id} turno={turno} hoy={hoy}
        revision={revision} onGuardar={guardarTurno} onEliminar={eliminarTurno} />)}</ul>
      {datos.turnos.length === 0 && <p className={styles.ayuda}>Sin turnos: no trabaja salvo en sus días extra.</p>}
      <button type="button" className={styles.secundario} onClick={() => setNuevoTurno(!nuevoTurno)}>
        {nuevoTurno ? "Cancelar turno nuevo" : "Nuevo turno"}
      </button>
      {nuevoTurno && <FichaTurno turno={null} hoy={hoy} onGuardar={guardarTurno} />}

      <h3 className={styles.subtitulo}>Días extra</h3>
      <p className={styles.ayuda}>Un día con otro horario o de más (externos, cubrir una cita). Para quitar días, las ausencias.</p>
      <ul className={styles.lista}>{proximos.map((dia) => <FilaDiaExtra key={dia.id} diaExtra={dia}
        revision={revision} onGuardar={guardarDia} onEliminar={eliminarDia} />)}</ul>
      <button type="button" className={styles.secundario} onClick={() => setNuevoDia(!nuevoDia)}>
        {nuevoDia ? "Cancelar día extra" : "Nuevo día extra"}
      </button>
      {nuevoDia && <FichaDiaExtra diaExtra={null} onGuardar={guardarDia} />}
      {pasados.length > 0 && <details>
        <summary>Días extra pasados ({pasados.length})</summary>
        <ul className={styles.lista}>{pasados.map((dia) => <FilaDiaExtra key={dia.id} diaExtra={dia}
          revision={revision} onGuardar={guardarDia} onEliminar={eliminarDia} />)}</ul>
      </details>}
    </fieldset>;
  }

  return <section className={styles.seccion}>
    <h2 className={styles.titulo}>Turnos</h2>
    {error && <p role="alert" className={styles.error}>{error}</p>}
    {cargando && datos === null && !error && <p role="status" className={styles.ayuda}>Cargando turnos…</p>}
    {guardado && <p role="status" className={styles.confirmacion}>Turnos guardados.</p>}
    {contenido}
  </section>;
}
