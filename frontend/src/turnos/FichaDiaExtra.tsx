import { useState, type FormEvent, type ReactElement } from "react";
import { esquemaDatosExcepcionTurno, type DatosExcepcionTurno, type ExcepcionTurno, type TramoTurno } from "@peluqueria/compartido";
import { mensajeDeError } from "../peticion";
import ListaTramosTurno from "./ListaTramosTurno";
import styles from "./FichaDiaExtra.module.css";

type Props = { diaExtra: ExcepcionTurno | null; onGuardar: (id: number | null, datos: DatosExcepcionTurno) => Promise<void> };

export default function FichaDiaExtra({ diaExtra, onGuardar }: Props): ReactElement {
  const [fecha, setFecha] = useState(diaExtra?.fecha ?? "");
  const [motivo, setMotivo] = useState(diaExtra?.motivo ?? "");
  const [tramos, setTramos] = useState<TramoTurno[]>(diaExtra?.tramos ?? [{ entra: "09:00", sale: "14:00" }]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const guardar = async (evento: FormEvent<HTMLFormElement>): Promise<void> => {
    evento.preventDefault();
    if (guardando) return;
    const resultado = esquemaDatosExcepcionTurno.safeParse({ fecha, motivo, tramos });
    if (!resultado.success) { setError(resultado.error.issues[0].message); return; }
    setGuardando(true);
    setError(null);
    try { await onGuardar(diaExtra?.id ?? null, resultado.data); }
    catch (fallo) { setError(mensajeDeError(fallo)); }
    finally { setGuardando(false); }
  };
  return <form className={styles.formulario} noValidate onSubmit={guardar}>
    <fieldset className={styles.campos} disabled={guardando}>
      <label>Fecha (aaaa-mm-dd) <input value={fecha} required placeholder="2027-01-16"
        onChange={(evento) => setFecha(evento.target.value)} /></label>
      <label>Motivo <input value={motivo} maxLength={200} placeholder="Boda, cubrir a una compañera…"
        onChange={(evento) => setMotivo(evento.target.value)} /></label>
      <ListaTramosTurno tramos={tramos} editable etiqueta="Día extra" onCambiar={setTramos} />
      <button type="submit">{diaExtra ? "Guardar día extra" : "Crear día extra"}</button>
    </fieldset>
    {error && <p role="alert" className={styles.error}>{error}</p>}
  </form>;
}
