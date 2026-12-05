-- Minutos de trabajo pactados por semana (2400 = 40 h, 2250 = 37,5 h).
-- NULL: sin jornada fijada, como los externos o los contratos anteriores a esta columna.
ALTER TABLE contrato_empleado ADD COLUMN jornada_semanal_min INT NULL;
