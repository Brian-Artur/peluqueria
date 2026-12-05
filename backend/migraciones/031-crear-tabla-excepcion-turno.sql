-- Un día con horario distinto para un empleado (externos, día extra). Solo sirve
-- para trabajar: quitar días es cosa de las ausencias.
CREATE TABLE excepcion_turno (
  id INT AUTO_INCREMENT PRIMARY KEY,
  empleado_id INT NOT NULL,
  fecha DATE NOT NULL,
  motivo VARCHAR(200) NULL,
  CONSTRAINT uq_excepcion_turno_empleado_fecha UNIQUE (empleado_id, fecha),
  CONSTRAINT fk_excepcion_turno_empleado FOREIGN KEY (empleado_id) REFERENCES empleado(id)
);
