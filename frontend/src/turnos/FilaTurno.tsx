import { useState, type ReactElement } from "react";
import type { DatosTurno, Turno } from "@peluqueria/compartido";
import { mensajeDeError } from "../peticion";
import { formatearFecha } from "../empleados/formatearFecha";
import { estadoTurno, turnoEmpezado } from "./semanaTurno";
import { textosCiclo, textosEstado } from "./textosTurno";
import FichaTurno from "./FichaTurno";
import styles from "./FilaTurno.module.css";

type Props = {
  turno: Turno; hoy: string; revision: number;
  onGuardar: (id: number | null, datos: DatosTurno) => Promise<void>;
  onEliminar: (id: number) => Promise<void>;
};

export default function FilaTurno({ turno, hoy, revision, onGuardar, onEliminar }: Props): ReactElement {
  const [abierta, setAbierta] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fin = turno.hasta === null ? "sin fin" : formatearFecha(turno.hasta);
  const eliminar = async (): Promise<void> => {
    if (eliminando) return;
    setEliminando(true);
    setError(null);
    try { await onEliminar(turno.id); }
    catch (fallo) { setError(mensajeDeError(fallo)); }
    finally { setEliminando(false); }
  };
  return <li className={styles.fila}>
    <div className={styles.resumen}>
      <button type="button" aria-expanded={abierta} onClick={() => setAbierta(!abierta)}>
        {formatearFecha(turno.desde)} – {fin} · {textosCiclo[turno.semanas_ciclo]}
        <span className={styles.estado}>{textosEstado[estadoTurno(turno, hoy)]}</span>
        <span className={styles.accion}>Editar</span>
      </button>
      {/* Uno empezado no se borra (el backend también lo impide): se cierra con fecha de fin. */}
      {!turnoEmpezado(turno, hoy) && !confirmando && <button type="button" onClick={() => setConfirmando(true)}>Quitar</button>}
    </div>
    {confirmando && <div className={styles.confirmacion}>
      <span>¿Quitar el turno que empieza el {formatearFecha(turno.desde)}?</span>
      <button type="button" disabled={eliminando} onClick={eliminar}>Sí, quitar</button>
      <button type="button" disabled={eliminando} onClick={() => setConfirmando(false)}>Conservar</button>
    </div>}
    {error && <p role="alert" className={styles.error}>{error}</p>}
    {abierta && <FichaTurno key={`${turno.id}-${revision}`} turno={turno} hoy={hoy} onGuardar={onGuardar} />}
  </li>;
}
