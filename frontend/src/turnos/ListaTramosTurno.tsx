import type { ReactElement } from "react";
import type { TramoTurno } from "@peluqueria/compartido";
import { horasDeCincoMinutos } from "../horario/semanaHorario";
import { añadirTramoTurno } from "./semanaTurno";
import styles from "./ListaTramosTurno.module.css";

type Props = { tramos: TramoTurno[]; editable: boolean; etiqueta: string; onCambiar: (tramos: TramoTurno[]) => void };
const horas = horasDeCincoMinutos();

export default function ListaTramosTurno({ tramos, editable, etiqueta, onCambiar }: Props): ReactElement {
  const cambiar = (indice: number, campo: keyof TramoTurno, valor: string): void => {
    onCambiar(tramos.map((tramo, posicion) => {
      if (posicion !== indice) return tramo;
      return { ...tramo, [campo]: valor };
    }));
  };
  return <div className={styles.lista}>
    {tramos.length === 0 && <span className={styles.libre}>Libre</span>}
    {tramos.map((tramo, indice) => <div key={indice} className={styles.tramo}>
      {editable ? <>
        <label>Entra <select aria-label={`${etiqueta}: entrada del tramo ${indice + 1}`} value={tramo.entra}
          onChange={(evento) => cambiar(indice, "entra", evento.target.value)}>
          {horas.map((hora) => <option key={hora} value={hora}>{hora}</option>)}
        </select></label>
        <label>Sale <select aria-label={`${etiqueta}: salida del tramo ${indice + 1}`} value={tramo.sale}
          onChange={(evento) => cambiar(indice, "sale", evento.target.value)}>
          {horas.map((hora) => <option key={hora} value={hora}>{hora}</option>)}
        </select></label>
        <button type="button" aria-label={`${etiqueta}: quitar tramo ${indice + 1}`}
          onClick={() => onCambiar(tramos.filter((_, posicion) => posicion !== indice))}>Quitar</button>
      </> : <span>{tramo.entra}–{tramo.sale}</span>}
    </div>)}
    {editable && <button type="button" disabled={tramos.at(-1)?.sale === "23:55"}
      onClick={() => onCambiar(añadirTramoTurno(tramos))}>Añadir tramo</button>}
  </div>;
}
