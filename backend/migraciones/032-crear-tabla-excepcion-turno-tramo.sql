CREATE TABLE excepcion_turno_tramo (
  id INT AUTO_INCREMENT PRIMARY KEY,
  excepcion_id INT NOT NULL,
  entra TIME NOT NULL,
  sale TIME NOT NULL,
  CONSTRAINT fk_excepcion_turno_tramo_excepcion FOREIGN KEY (excepcion_id)
    REFERENCES excepcion_turno(id) ON DELETE CASCADE
);
