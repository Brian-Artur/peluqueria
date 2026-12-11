-- Tipos de ausencia editables por cada salón. Uno en uso se desactiva en vez de
-- borrarse, para que las ausencias antiguas conserven su tipo.
CREATE TABLE tipo_ausencia (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(60) NOT NULL UNIQUE,
  activo BOOLEAN NOT NULL DEFAULT TRUE
);
