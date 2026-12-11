-- Días completos de desde a hasta (hasta NULL = baja sin fecha de alta), o una
-- franja de hora_inicio a hora_fin en un solo día (desde = hasta). Las dos horas
-- van juntas o ninguna; eso y los solapes entre ausencias los comprueba el servicio.
CREATE TABLE ausencia (
  id INT AUTO_INCREMENT PRIMARY KEY,
  empleado_id INT NOT NULL,
  tipo_ausencia_id INT NOT NULL,
  desde DATE NOT NULL,
  hasta DATE NULL,
  hora_inicio TIME NULL,
  hora_fin TIME NULL,
  nota VARCHAR(200) NULL,
  CONSTRAINT fk_ausencia_empleado FOREIGN KEY (empleado_id) REFERENCES empleado(id),
  CONSTRAINT fk_ausencia_tipo FOREIGN KEY (tipo_ausencia_id) REFERENCES tipo_ausencia(id)
);
