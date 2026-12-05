CREATE TABLE turno_tramo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  turno_id INT NOT NULL,
  -- Semana del ciclo (1 o 2); los días siguen getDay(): domingo = 0.
  semana TINYINT NOT NULL DEFAULT 1,
  dia_semana TINYINT NOT NULL,
  entra TIME NOT NULL,
  sale TIME NOT NULL,
  CONSTRAINT fk_turno_tramo_turno FOREIGN KEY (turno_id) REFERENCES turno(id) ON DELETE CASCADE
);
