# Monarca — Sistema de reservas de manicure y pedicure

Aplicación web completa para gestionar las reservas de un salón de belleza: sitio público con catálogo de servicios, flujo de reserva en línea con disponibilidad real y panel administrativo privado para citas, servicios, clientes, horarios, configuración y código QR.

## Stack

- Next.js 16 (App Router, Turbopack) + React 19 + TypeScript
- Tailwind CSS 4 con tema de marca personalizado
- PostgreSQL + Prisma ORM 6
- Autenticación propia con JWT (`jose`) en cookie httpOnly y contraseñas con bcrypt
- Validación con Zod
- Generación de QR con `qrcode`
- Despliegue previsto: Railway (PostgreSQL) + Vercel (app)

## Requisitos

- Node.js 20.9 o superior
- PostgreSQL 14 o superior (local, Railway o cualquier proveedor)
- npm

## Puesta en marcha local

1. Instala las dependencias:

   ```bash
   npm install
   ```

2. Crea el archivo de entorno:

   ```bash
   cp .env.example .env
   ```

3. Completa `.env`:

   ```env
   DATABASE_URL="postgresql://usuario:contrasena@host:5432/base?schema=public&sslmode=require"
   DIRECT_URL="postgresql://usuario:contrasena@host:5432/base?schema=public&sslmode=require"
   AUTH_SECRET="secreto-aleatorio-de-64-caracteres"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ADMIN_NAME="Administrador Monarca"
   ADMIN_EMAIL="admin@tudominio.com"
   ADMIN_PASSWORD="una-contrasena-fuerte"
   SEED_DEMO_DATA="false"
   ```

   Genera el secreto con:

   ```bash
   openssl rand -hex 32
   ```

4. Aplica la migración inicial:

   ```bash
   npm run db:deploy
   # En desarrollo, si vas a crear nuevas migraciones:
   # npm run db:migrate
   ```

5. Carga los datos iniciales (servicios, horarios, configuración y administrador):

   ```bash
   npm run db:seed
   ```

   El seed crea el usuario administrador con `ADMIN_EMAIL` y `ADMIN_PASSWORD`. Si `SEED_DEMO_DATA=true`, agrega clientes y citas de demostración.

6. Inicia el servidor:

   ```bash
   npm run dev
   ```

   - Sitio público: http://localhost:3000
   - Reservas: http://localhost:3000/reservar
   - Panel: http://localhost:3000/admin/login

## Scripts

| Script | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Genera Prisma Client y compila para producción |
| `npm run start` | Sirve el build de producción |
| `npm run lint` | Ejecuta ESLint |
| `npm run typecheck` | Verifica TypeScript sin emitir |
| `npm run db:generate` | Regenera Prisma Client |
| `npm run db:migrate` | Crea/aplica migraciones en desarrollo |
| `npm run db:deploy` | Aplica migraciones en producción |
| `npm run db:seed` | Carga datos iniciales |
| `npm run db:studio` | Abre Prisma Studio |
| `npm run db:reset` | Reinicia la base de datos (desarrollo) |

## Rutas principales

### Público

- `/` — Inicio
- `/servicios` — Catálogo de servicios
- `/reservar` — Flujo de reserva en línea (servicio → fecha → hora → datos)
- `/nosotros` — Información del negocio
- `/contacto` — Datos de contacto y horarios

### Administración (requiere sesión)

- `/admin/login` — Acceso privado
- `/admin/dashboard` — Resumen del día, ingresos y próximas citas
- `/admin/appointments` — Filtros y cambio de estado de citas
- `/admin/services` — Crear, editar, activar/desactivar y eliminar servicios
- `/admin/clients` — Historial y datos de contacto de clientas
- `/admin/availability` — Horario semanal, descansos y fechas bloqueadas
- `/admin/settings` — Datos del negocio, reglas de reserva y QR

### API

- `GET /api/services`
- `GET /api/availability?serviceId=&date=`
- `POST /api/appointments`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/admin/dashboard`
- `GET /api/admin/appointments` · `PATCH /api/admin/appointments/[id]`
- `GET/POST /api/admin/services` · `PATCH/DELETE /api/admin/services/[id]`
- `GET /api/admin/clients`
- `GET/PUT /api/admin/business-hours`
- `GET/POST /api/admin/blocked-dates` · `DELETE /api/admin/blocked-dates/[id]`
- `GET/PUT /api/admin/settings`
- `GET /api/admin/qr` (PNG; `?download=1` para descarga)

## Despliegue

### PostgreSQL en Railway

1. Crea un proyecto y agrega el plugin **PostgreSQL**.
2. Copia la cadena de conexión. Usa la URL pública/proxy en `DATABASE_URL` y la conexión directa en `DIRECT_URL`.
3. Si el proxy exige PgBouncer, agrega `?pgbouncer=true` a `DATABASE_URL` y conserva `DIRECT_URL` para migraciones.
4. Aplica migraciones y seed desde un entorno con acceso a la base:

   ```bash
   npm run db:deploy
   npm run db:seed
   ```

### Aplicación en Vercel

1. Importa el repositorio y configura las variables de entorno (`DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`, `ADMIN_*`).
2. `NEXT_PUBLIC_APP_URL` debe ser el dominio público final (sin barra al final), porque se usa en metadata, sitemap y QR.
3. El comando de build incluido ejecuta `prisma generate` antes de `next build`.
4. No ejecutes `db:seed` en cada despliegue: el seed es idempotente para el administrador y los servicios base, pero está pensado para la puesta en marcha inicial.

## Seguridad implementada

- Sesiones JWT firmadas y almacenadas en cookie `httpOnly`, `SameSite=Lax` y `Secure` en producción.
- Contraseñas con bcrypt (12 rondas).
- `proxy.ts` protege todas las rutas `/admin/*`; el layout administrativo vuelve a validar la sesión.
- Validación de entrada con Zod en API y formularios.
- Límite de intentos para login y creación de reservas.
- Reservas dentro de una transacción `Serializable` con `pg_advisory_xact_lock` por profesional y fecha para evitar dobles reservas concurrentes.
- Restricción única a nivel de base de datos por profesional, fecha y hora de inicio, además de validación de solapamiento en el cálculo de disponibilidad.
- Sin datos sensibles en el cliente; secretos solo en variables de entorno.

## Lógica de fechas y disponibilidad

- Zona horaria del negocio: `America/Bogota`.
- Las fechas se guardan como `@db.Date` y las horas como cadenas `HH:mm` para evitar desfases por zona horaria o DST.
- La disponibilidad respeta:
  - Días activos del horario semanal
  - Horas de apertura/cierre y descansos
  - Duración del servicio + margen entre citas
  - Anticipación mínima y máximo de días futuros
  - Fechas bloqueadas
  - Citas activas (pendientes y confirmadas)

## Estructura del proyecto

```text
src/
  app/
    (public)/          Sitio público y flujo de reservas
    admin/             Login y panel administrativo
    api/               Endpoints públicos y privados
  components/          UI, marca, reservas y administración
  features/            Lógica de negocio y acceso a datos
  lib/                 Auth, fechas, validaciones, Prisma y utilidades
  types/               DTOs compartidos
prisma/
  schema.prisma
  migrations/
  seed.ts
```

## Verificación

```bash
npm run typecheck
npm run lint
npm run build
```

## Notas y alcance

- No se procesan pagos en línea; el valor se cancela en el salón.
- No se envían correos ni mensajes automáticos de confirmación. La clienta recibe un código de reserva en pantalla.
- Las imágenes de servicios incluidas son SVG locales de demostración; desde el panel se puede usar una ruta local o una URL `http(s)`.
- Para producción, configura un dominio real en `NEXT_PUBLIC_APP_URL` y usa un `AUTH_SECRET` distinto al de desarrollo.
