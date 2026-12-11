# Decisiones cerradas

**No se re-litigan de paso.** Si alguna se replantea, es decisión del usuario, no una sugerencia de un agente en mitad de otra tarea. Las decisiones pendientes están en [roadmap.md](roadmap.md) → "Decisiones abiertas".

## Producto

- **Peluquería genérica** (11/12/2026): la aplicación no se hace a la medida de un salón concreto, sino para cualquier peluquería, y sirve de prototipo para otros sectores. Por eso los casos reales de una empresa (horarios, jornadas, ausencias…) se modelan como datos configurables.
- **El sistema sugiere, la persona decide.** `completada` la marca un humano: el reloj sabe que la hora pasó, no si el cliente vino. Las duraciones aprendidas son sugerencias que el encargado acepta o no; el motor de asignación propone huecos, no los impone; los asistentes crean citas por confirmar.

## Stack y entorno

- Backend Express + TypeScript + Zod + mysql2. Frontend React + Vite + TypeScript. MariaDB 12 en Docker. Monorepo.
- **`Date` nativo** (sin date-fns) y **calendario en CSS Grid a mano** (sin librería de calendario).
- **CSS Modules** para estilos. Ni Tailwind ni Bootstrap.
- **Todos los colores, espacios y radios son variables en `index.css`**; ningún hexadecimal en los módulos. Cambiar de paleta o añadir modo oscuro es tocar un solo archivo.
- **Paleta "ciruela suave"** (12/10/2026): blanco, gris cálido, acento ciruela `#7A4E7E`, completada en verde azulado `#2F7A72`. Alternativa que sigue en pie: "salón cálido" (fondo `#FBF7F2`, superficie `#F3EBE1`, texto `#3A2E28`, suave `#85756A`, línea `#E9DED2`, acento terracota `#B5543C` / tinte `#F7E3DC`, ok `#6B7A3A` / tinte `#ECEFDD`). **Descartada**: neutro con azul petróleo, demasiado frío y serio.
- **Tarjetas de cita con tinte + barra lateral** del color del estado; los estados no dependen solo del color (✓ en completada, borde discontinuo y tachado en cancelada). Las citas de 30 min o menos van en una línea con "…" y el texto completo en `title`.
- **Días visibles**: los de apertura (martes a sábado, constante `DIAS_APERTURA` hasta que el horario esté en la BD en v4). Un día de cierre aparece solo si esa semana tiene alguna cita, para que nunca haya citas invisibles; "Mostrar días cerrados" enseña los que faltan. Las columnas salen de la lista de fechas visibles: **una sola numeración de días**, la de `getDay()`.
- **Semana por número ISO** en la esquina de la rejilla; flechas de semana dentro de la cabecera.
- **Panel a la derecha** del calendario, fijo al hacer scroll. Modo oscuro: más adelante, sobre las mismas variables.
- **React Router** para navegar entre pantallas (13/10/2026): cada pantalla tiene su URL (`/agenda`, `/clientes`, `/clientes/:id`), funcionan atrás, recargar y enlaces. Descartados: pestañas sin URL (no escalan) y router a mano.
- **Clientes: lista + ficha** (mismo patrón que agenda + panel), con **alta rápida** desde el panel de la cita. Campos: nombre (obligatorio), teléfono, email y notas. Los clientes **no se borran** por ahora: tienen citas; cómo archivarlos (y el derecho de supresión del RGPD) se decidirá más adelante.
- **Sesión con cookie, hecha a mano** (13/10/2026): al entrar se crea una sesión en la BD (se guarda el SHA-256 del token, no el token) y una cookie `HttpOnly`, `SameSite=Lax`, de 12 h. Contraseñas con `scrypt` de Node, sin dependencias. Descartados: JWT (difícil de revocar, expuesto si va en localStorage) y express-session (más opaco).
- **Cuatro roles**: `admin` (todo; único que gestiona usuarios), `encargado` (todo lo del salón: servicios, empleados, tiempos, bloqueos, informes), `recepcion` (agenda y clientes completos) y `empleado` (ve agenda y clientes, completa citas). Quién puede qué está en **una sola tabla de permisos** en `compartido/`: el backend la hace cumplir (401/403) y el frontend solo la usa para ocultar botones.
- **Empleado y usuario son tablas separadas** (14/10/2026), enlazadas por `empleado.usuario_id` opcional: quien trabaja en el salón no tiene por qué entrar en la app (externos, prácticas) y quien entra no tiene por qué ser empleado (admin, gestoría).
- **Nivel por servicio con tres valores**: aprendiz (no lo hace solo, necesita supervisión), autónomo y experto. El ritmo de cada uno va aparte (duraciones).
- **Categorías de servicio editables** en su propia tabla: crear, renombrar o desactivar una categoría, o mover un servicio a otra, es cambiar datos, no código. Ni categorías ni servicios se borran: se desactivan (hay citas que los usan).
- **Historial de contratos** por empleado (14/10/2026): cada etapa (plantilla, prueba, prácticas, externo) con sus fechas; la vigente es la que no tiene fin. Se conserva la trayectoria (prácticas → plantilla) para antigüedad, gestoría y estadísticas.
- **Datos del empleado: solo los de trabajo** por ahora (nombre, contacto, contratos, competencias). Los datos personales sensibles llegan con la gestoría (v8), con acceso restringido.
- **Duraciones por empleado** (14/10/2026): el encargado fija minutos propios por servicio en cada competencia (vacío = la del servicio). **Margen en dos sitios**: del servicio (preparación y limpieza) y del empleado en ese servicio (su posible retraso). Duración agendada = duración (propia o del servicio) + margen del servicio + margen del empleado, en múltiplos de 5. Cada cambio queda en un **historial** (quién, cuándo, de cuánto a cuánto). Solo admin y encargado los ven (`rendimiento:ver`): son datos de rendimiento de cada persona.
- **Dificultad del servicio** (baja, media, alta): un aprendiz en un servicio difícil se avisa, no se bloquea (puede estar aprendiendo); el motor de v6 no propondrá aprendices para servicios difíciles.
- **Recursos físicos** (14/10/2026): tipos editables (butaca, lavacabezas, camilla…) y recursos **uno a uno con nombre** (Butaca 1, Butaca 2…), que pueden estar fuera de servicio con motivo o dados de baja. Cada servicio ocupa **un tipo** (o ninguno); con las fases de v6, cada fase tendrá el suyo. Se gestionan en `/recursos` (permiso `local:gestionar`: admin y encargado); el horario, en `/horario`.
- **Horario del local** (14/10/2026): horario semanal con **varios tramos por día**, **temporadas** con su propio horario (verano) y **excepciones por fecha** (festivo cerrado, domingo abierto por bodas). Para una fecha manda: excepción → temporada activa → horario general. Fuera de horario la agenda **avisa, no bloquea**. Al estrenarlo se cargó como horario inicial el que estaba fijo en el código (mar–sáb, 9–20).
- **Turnos con vigencia** (05/12/2026): el horario semanal de cada empleado tiene `desde`/`hasta`, como los contratos, y para una fecha manda el vigente. Así los cambios se programan con antelación y el histórico no se pisa (las horas trabajadas de cada mes las pedirá la gestoría en v8). **Sin solapes**: en cada fecha hay como mucho un turno vigente por empleado; un horario de verano se hace cortando el normal y añadiendo otro tramo de fechas. Un turno **ya empezado** (en el día del salón) solo deja cambiar su fecha de fin y no se borra: para otro horario se cierra y se crea uno nuevo. Los futuros se editan y borran libremente. **Ciclo de 1 o 2 semanas** (sábados alternos): cada tramo dice a qué semana del ciclo pertenece, y cuál toca se cuenta en semanas desde el `desde` del turno. **Excepciones por empleado y fecha** que mandan sobre su turno (como las del local): días de los externos, un día o una tarde extra para cubrir una cita extraordinaria. Solo sirven para *trabajar*; quitar días es cosa de las ausencias (v4.6). Todo esto lo crea y edita el encargado desde la interfaz: **horarios, jornadas y límites son datos, no constantes en el código**.
- **Jornada** (05/12/2026): cada contrato tiene su **jornada semanal** en horas (completa, 37,5, parcial…) y el salón un **máximo general**; los editan admin y encargado. Si los turnos de una semana pasan de la jornada, **se avisa, no se bloquea** ("42 h / 40 h") y el exceso se marca como posible hora extra: la ley cuenta la jornada en promedio anual y las horas extra son legales. Las horas extra reales y su pago dependen del fichaje y de nóminas (ver roadmap). Un turno **fuera del horario del local** también **se avisa, no se bloquea** (inventario, una boda temprana, limpieza); el hueco reservable de un empleado será la intersección de su turno con el horario del local (motor, v6).
- **Quién ve los turnos** (05/12/2026): admin, encargado y recepción ven los de todos; un empleado, **solo el suyo** (por `empleado.usuario_id`, filtrado en el backend). Editarlos, jornadas y posibles horas extra: solo admin y encargado. Permisos nuevos en la tabla de `compartido/`. Se **editan en la ficha del empleado** (sección Turnos: línea de tiempo, tramos por semana del ciclo y excepciones) y se **ven en `/empleados/turnos`**: cuadro empleados × días con flechas de semana y avisos, como el cuadro de competencias.
- **Ausencias: días completos o una franja** (11/12/2026): una ausencia es o un rango de fechas de días completos (vacaciones del 3 al 14 de agosto) o una franja `HH:MM`–`HH:MM` dentro de un solo día (médico el martes de 10:00 a 12:00). Fechas y horas civiles del salón, como los turnos, para combinarlas sin zona horaria; la franja se **resta** a los tramos del turno de ese día. Descartado un intervalo de fecha-hora arbitrario: obliga a partirlo por días y mezcla instantes UTC con horas del salón.
- **Tipos de ausencia editables** (11/12/2026): admin y encargado crean los suyos (una migración trae los habituales); uno en uso se desactiva, no se borra, para no romper el histórico. De momento solo tienen nombre: cuando una versión necesite saber algo de un tipo (si es confidencial, si es retribuido en v4.8…), se le añade esa propiedad con su migración, no antes.
- **La ausencia manda** (11/12/2026): lo que toca trabajar un día (día extra o, si no hay, turno) menos la ausencia. El día extra que queda tapado **no se borra**: si se anula la ausencia, vuelve. En el cuadro el día sale como ausencia y las horas de la semana ya descontadas. **Sin solapes entre ausencias del mismo empleado** (409, como los turnos): cada día tiene un único motivo, que es lo que necesitan fichaje (v4.8) y gestoría (v8); una baja durante las vacaciones se hace cortando las vacaciones.
- **Quién ve las ausencias** (11/12/2026): quien ve un turno ve que el empleado está **ausente** (y la franja si es parcial); el **tipo y la nota** solo admin, encargado y el propio empleado. Una baja ya es dato de salud (categoría especial del RGPD): el backend no envía el detalle a quien no lo necesita, con una sola regla y sin depender de marcar tipos como confidenciales. Permiso nuevo `ausencias:gestionar` (admin y encargado) para crearlas y ver el detalle.
- **Quién crea las ausencias** (11/12/2026): solo admin y encargado las crean, editan y borran; el empleado ve las suyas. La petición se hace fuera de la app. Sin estados (pendiente/aprobada): una ausencia existe o no. Las solicitudes del empleado llegan con la vista para móvil (v5.4): una columna de estado donde las existentes cuentan como aprobadas.
- **Zona horaria del salón** guardada (Europe/Madrid); si el dispositivo está en otra, la agenda avisa. Mostrar todo convertido a la hora del salón queda para v5.
- **Externos**: empleado con contrato `externo` y la empresa como texto, hasta que existan los proveedores (v7).
- **Teléfonos en E.164** (13/10/2026): en la BD sin espacios y con prefijo (`+34612345678`); en pantalla con espacios (España en grupos de 3, `+34 612 345 678`; otros países, formato internacional). Validación y formato con **libphonenumber-js** en `compartido/`, así backend y frontend validan igual. Prefijo con desplegable de países, España por defecto. La búsqueda ignora los espacios del teléfono.
- **Lista de clientes compacta**: una fila por cliente (nombre · teléfono · email), máximo 760px; las notas, en un desplegable con icono circular solo si existen.
- **Migraciones con script propio** (13/10/2026): `backend/migraciones/NNN-descripcion.sql` son la **única fuente del esquema**; `npm run migrar` aplica las pendientes en orden y las anota en la tabla `migracion`. Sin "deshacer": un error se corrige con otra migración. Un único cambio por archivo, porque el DDL de MariaDB no es transaccional. Descartadas: dbmate (binario externo) y Knex/Drizzle (chocan con los repositories de SQL a mano).
- **Monorepo con npm workspaces** (13/10/2026): `compartido/`, `backend/`, `frontend/`, un solo lockfile en la raíz. Pensado para crecer añadiendo paquetes (p. ej. los asistentes de v9) sin tocar los demás.
- **Contratos compartidos** en `compartido/`: esquemas Zod de lo que viaja por la API y sus tipos. **Solo contratos, nunca lógica de negocio ni acceso a BD**, para que ningún servicio quede atado a otro. El backend valida los cuerpos con ellos y sus repositorios traducen cada fila al contrato; el frontend valida cada respuesta (`pedirJson(url, esquema)`). Los nombres de campo siguen en snake_case, como hoy viaja el JSON.
- **Tests con Vitest al lado de cada archivo** (`x.ts` → `x.test.ts`), imports explícitos y nombres en español. La zona horaria de los tests es `Europe/Madrid`, fijada en `vitest.config.mts` (no en el script, para que funcione igual en Windows). Lo que se quiere probar se extrae a funciones puras (p. ej. `franjaEnPosicion`, `inicioEnFranja`).
- **Datos de ejemplo aparte** (`npm run sembrar`), que se niega a ejecutarse si ya hay clientes. Una BD nueva: `docker compose up` → `npm run migrar` → `npm run sembrar`.
- Credenciales fuera del repo (`db.env`, `.env`). Usuario de app (`peluqueria_app`) separado de root, con privilegio mínimo.
- Puertos propios para convivir con otros proyectos en la misma máquina: BD **3305**, backend **3100**, Vite **5180** con `strictPort` (si está ocupado, falla en vez de saltar a otro).
- Puerto de MariaDB atado a loopback **en el compose**: así se esquiva que Docker se salte UFW, sin tocar el firewall.

## Backend

- **Capas**: repository (solo SQL parametrizado, anti-inyección) → service (negocio, sin saber nada de HTTP) → router (valida con Zod y traduce a HTTP).
- Errores tipados con middleware central, montado el último: `ErrorNoEncontrado` → 404, `ErrorConflicto` → 409.
- `/health` comprueba de verdad la BD; no devuelve un OK de mentira.
- **Snapshot**: la cita congela su `fin`. Lo mismo se hará con precio y duración aplicada.
- **La BD guarda las fechas en UTC** (`timezone: "Z"` en el pool de mysql2), no en la hora de la máquina. Así no depende de cómo esté configurado el servidor (12/10/2026). La semilla está escrita en UTC.
- **`precio` viaja como texto**: mysql2 devuelve `DECIMAL` como string y así se tipa. Cómo representar el dinero para hacer cuentas (céntimos enteros, librería decimal…) se decide en v7.

## Despliegue y rutas

- **El código no sabe dónde está desplegado.** Nada de `app.use("/peluqueria", ...)`. El prefijo vive en Nginx (y en el `base` de Vite si se enruta por ruta). Prueba: si un cliente quiere la app en la raíz de su dominio, se edita una config, no el código.
- **`/api` vive en el backend, no en el proxy.** Vite y Nginx son tuberías tontas que no reescriben la URL: `/api/citas` es la misma cadena en navegador, proxy y Express. El proxy de Vite existe para evitar CORS en desarrollo.
- `/health` queda en la raíz, fuera de `/api`, para que lo llame el healthcheck de Docker sin pasar por Nginx (aún no existe).

## Frontend

- **`Seleccion` es una unión discriminada**: `{ tipo: "hueco"; inicio: Date } | { tipo: "cita"; id: number }`, y `null` = panel cerrado. Por construcción no hay estados imposibles.
- **Se guardan IDs, no objetos.** El objeto se recupera con `.find()` sobre la lista viva.
- **`citaSeleccionada` busca sobre la lista completa**, no la filtrada por semana: si no, mover una cita a otra semana vaciaría el panel a mitad de operación.
- **El estado vive en el ancestro común más bajo.** Datos y selección en `Calendario`; los campos del formulario, dentro de `Panel`.
- **El hijo avisa, el padre decide.** Las hojas reportan; `Calendario` hace los fetch.
- **Refrescar desde el servidor, nunca parchear el estado local** tras crear, mover, cancelar o completar.
- **La UI respeta la máquina de estados del backend**: un botón solo aparece si la transición es legal.
- **Fechas en UTC al viajar**; conversión a local solo para mostrar y para elegir fecha y hora.
- **Selector de fecha y hora propio**, sin `datetime-local` ni `type="date"` (su formato lo decide el idioma del navegador): mini calendario del mes y desplegables de hora y minutos de 5 en 5. Al pulsar un hueco, la cita empieza en la franja de 5 min bajo el ratón.

## Deuda anotada — no "arreglar" por sorpresa

Ninguna abierta. (La del orden de la semana en dos sitios se resolvió el 12/10/2026: ahora solo existen `getDay()` y fechas reales.)

## Lecciones de infraestructura (no repetir)

- **Docker Compose agrupa por nombre de carpeta.** Peluquería y bot_trading tenían ambos `infra/mariadb` y se recreaban mutuamente. Solución: `name:` explícito de proyecto en cada compose, **más** `name:` real del volumen y `external: true`. Volúmenes: `mariadb_peluqueria_data`, `mariadb_mariadb_data`, `infra_tramas_db_data`.
- `tsx watch` recarga código pero **no** relee `.env`: reiniciar tras editarlo.
- **En Node 24 `localhost` resuelve a IPv6 (`::1`) antes que a IPv4.** Usar `127.0.0.1` en el proxy de Vite y en cualquier URL interna.
- **Un `.catch(() => setCitas([]))` convierte un 404 en un calendario vacío sin un solo error en consola.** Al depurar "no se ve nada", primero `curl` directo al backend; comprobar cada eslabón (contenedor → backend → proxy) antes de mirar React.
- Copiar el proyecto con `node_modules` rompe `node_modules/.bin` y cambia permisos a 755: se arregla con `npm ci` y devolviendo los permisos (octubre 2026).
