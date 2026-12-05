-- Horario semanal de un empleado con vigencia; el servicio impide que dos turnos
-- del mismo empleado se solapen. hasta NULL = sin fecha de fin.
CREATE TABLE turno (
  id INT AUTO_INCREMENT PRIMARY KEY,
  empleado_id INT NOT NULL,
  desde DATE NOT NULL,
  hasta DATE NULL,
  -- 1 = todas las semanas iguales; 2 = semanas alternas.
  semanas_ciclo TINYINT NOT NULL DEFAULT 1,
  CONSTRAINT fk_turno_empleado FOREIGN KEY (empleado_id) REFERENCES empleado(id)
);
