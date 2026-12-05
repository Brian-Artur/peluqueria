-- Máximo general de minutos por semana para avisar en los turnos.
-- 2400 (40 h) es solo el valor de partida: lo cambian admin y encargado.
ALTER TABLE local ADD COLUMN maximo_semanal_min INT NOT NULL DEFAULT 2400;
