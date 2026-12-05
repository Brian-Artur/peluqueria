import type { ReactElement } from "react";
import type { DiaTurno, SemanasCiclo } from "@peluqueria/compartido";
import { DIAS_SEMANA } from "../horario/semanaHorario";
import { cambiarTramosDelDia, tramosDelDia } from "./semanaTurno";
import ListaTramosTurno from "./ListaTramosTurno";
import styles from "./EditorSemanaTurno.module.css";

type Props = { dias: DiaTurno[]; semana: SemanasCiclo; editable: boolean; onCambiar: (dias: DiaTurno[]) => void };

export default function EditorSemanaTurno({ dias, semana, editable, onCambiar }: Props): ReactElement {
  return <div className={styles.semana}>
    {DIAS_SEMANA.map((dia) => <div key={dia.numero} className={styles.dia}>
      <strong>{dia.nombre}</strong>
      <ListaTramosTurno tramos={tramosDelDia(dias, semana, dia.numero)} editable={editable}
        etiqueta={`${dia.nombre}, semana ${semana}`}
        onCambiar={(tramos) => onCambiar(cambiarTramosDelDia(dias, semana, dia.numero, tramos))} />
    </div>)}
  </div>;
}
