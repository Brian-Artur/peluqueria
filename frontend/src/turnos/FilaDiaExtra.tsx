import { useState, type ReactElement } from "react";
import type { DatosExcepcionTurno, ExcepcionTurno } from "@peluqueria/compartido";
import { mensajeDeError } from "../peticion";
import { formatearFecha } from "../empleados/formatearFecha";
import FichaDiaExtra from "./FichaDiaExtra";
import styles from "./FilaDiaExtra.module.css";

type Props = {
  diaExtra: ExcepcionTurno; revision: number;
  onGuardar: (id: number | null, datos: DatosExcepcionTurno) => Promise<void>;
  onEliminar: (id: number) => Promise<void>;
};

export default function FilaDiaExtra({ diaExtra, revision, onGuardar, onEliminar }: Props): ReactElement {
  const [abierta, setAbierta] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const horario = diaExtra.tramos.map((tramo) => `${tramo.entra}–${tramo.sale}`).join(", ");
  const eliminar = async (): Promise<void> => {
    if (eliminando) return;
    setEliminando(true);
    setError(null);
    try { await onEliminar(diaExtra.id); }
    catch (fallo) { setError(mensajeDeError(fallo)); }
    finally { setEliminando(false); }
  };
  return <li className={styles.fila}>
    <div className={styles.resumen}>
      <button type="button" aria-expanded={abierta} onClick={() => setAbierta(!abierta)}>
        {formatearFecha(diaExtra.fecha)} · {horario}{diaExtra.motivo && ` · ${diaExtra.motivo}`}
        <span className={styles.accion}>Editar</span>
      </button>
      {!confirmando && <button type="button" onClick={() => setConfirmando(true)}>Quitar</button>}
    </div>
    {confirmando && <div className={styles.confirmacion}>
      <span>¿Quitar el día extra del {formatearFecha(diaExtra.fecha)}?</span>
      <button type="button" disabled={eliminando} onClick={eliminar}>Sí, quitar</button>
      <button type="button" disabled={eliminando} onClick={() => setConfirmando(false)}>Conservar</button>
    </div>}
    {error && <p role="alert" className={styles.error}>{error}</p>}
    {abierta && <FichaDiaExtra key={`${diaExtra.id}-${revision}`} diaExtra={diaExtra} onGuardar={onGuardar} />}
  </li>;
}
