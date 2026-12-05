import { useState, type FormEvent, type ReactElement } from "react";
import { esquemaDatosTurno, type DatosTurno, type DiaTurno, type SemanasCiclo, type Turno } from "@peluqueria/compartido";
import { mensajeDeError } from "../peticion";
import { cambiarCiclo, turnoEmpezado } from "./semanaTurno";
import EditorSemanaTurno from "./EditorSemanaTurno";
import styles from "./FichaTurno.module.css";

type Props = { turno: Turno | null; hoy: string; onGuardar: (id: number | null, datos: DatosTurno) => Promise<void> };

export default function FichaTurno({ turno, hoy, onGuardar }: Props): ReactElement {
  const [desde, setDesde] = useState(turno?.desde ?? "");
  const [hasta, setHasta] = useState(turno?.hasta ?? "");
  const [semanasCiclo, setSemanasCiclo] = useState<SemanasCiclo>(turno?.semanas_ciclo ?? 1);
  const [dias, setDias] = useState<DiaTurno[]>(turno?.dias ?? []);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Un turno empezado ya es historia: solo se le puede poner o mover la fecha de fin.
  const soloFin = turno !== null && turnoEmpezado(turno, hoy);

  const cambiarSemanas = (valor: string): void => {
    const nuevo: SemanasCiclo = valor === "2" ? 2 : 1;
    setSemanasCiclo(nuevo);
    setDias(cambiarCiclo(dias, nuevo));
  };
  const guardar = async (evento: FormEvent<HTMLFormElement>): Promise<void> => {
    evento.preventDefault();
    if (guardando) return;
    const datos = { desde, hasta: hasta.trim() === "" ? null : hasta.trim(), semanas_ciclo: semanasCiclo, dias };
    const resultado = esquemaDatosTurno.safeParse(datos);
    if (!resultado.success) { setError(resultado.error.issues[0].message); return; }
    setGuardando(true);
    setError(null);
    try { await onGuardar(turno?.id ?? null, resultado.data); }
    catch (fallo) { setError(mensajeDeError(fallo)); }
    finally { setGuardando(false); }
  };

  return <form className={styles.formulario} noValidate onSubmit={guardar}>
    {soloFin && <p className={styles.ayuda}>Este turno ya ha empezado: solo se puede cambiar su fecha de fin.
      Para otro horario, ciérralo y crea un turno nuevo que empiece al día siguiente.</p>}
    <fieldset className={styles.campos} disabled={guardando}>
      <label>Desde (aaaa-mm-dd) <input value={desde} required placeholder="2027-01-04" disabled={soloFin}
        onChange={(evento) => setDesde(evento.target.value)} /></label>
      <label>Hasta (aaaa-mm-dd, vacío = sin fin) <input value={hasta} placeholder="sin fin"
        onChange={(evento) => setHasta(evento.target.value)} /></label>
      <label>Se repite <select value={semanasCiclo} disabled={soloFin} onChange={(evento) => cambiarSemanas(evento.target.value)}>
        <option value="1">Todas las semanas igual</option>
        <option value="2">Semanas alternas (cada 2)</option>
      </select></label>
      {semanasCiclo === 2 && <p className={styles.ayuda}>La semana 1 es la que contiene el día de inicio; luego se alternan.</p>}
      {semanasCiclo === 2 && <h4 className={styles.semana}>Semana 1</h4>}
      <EditorSemanaTurno dias={dias} semana={1} editable={!soloFin} onCambiar={setDias} />
      {semanasCiclo === 2 && <>
        <h4 className={styles.semana}>Semana 2</h4>
        <EditorSemanaTurno dias={dias} semana={2} editable={!soloFin} onCambiar={setDias} />
      </>}
      <button type="submit">{turno ? "Guardar turno" : "Crear turno"}</button>
    </fieldset>
    {error && <p role="alert" className={styles.error}>{error}</p>}
  </form>;
}
