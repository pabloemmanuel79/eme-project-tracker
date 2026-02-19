# EME Project Tracker

SPA en Vite + React + TypeScript con Vercel Functions (`/api`), Prisma y PostgreSQL.

## Variables de entorno

Crear `.env` desde `.env.example`:

```bash
cp .env.example .env
```

Variables requeridas:

- `DATABASE_URL`: cadena de conexión PostgreSQL (Supabase/Neon).
- `GEMINI_API_KEY`: API key de Gemini usada solo en backend (`/api/insights`).

## Local

1. Instalar dependencias:

```bash
npm install
```

2. Generar cliente Prisma y validar schema:

```bash
npm run prisma:generate
npx prisma validate
```

3. Aplicar migraciones en local:

```bash
npm run prisma:migrate:dev
```

4. Seed inicial (solo inserta si la tabla `Task` está vacía):

```bash
npm run seed
```

5. Levantar app + functions:

```bash
npm run dev
```

6. Smoke test (con app corriendo):

```bash
npm run smoke
```

Opcional frontend-only:

```bash
npm run dev:vite
```

## Deploy en Vercel

### Checklist

1. Crear base PostgreSQL (Supabase o Neon).
2. Obtener `DATABASE_URL` de producción.
3. En Vercel, configurar variables de entorno en **Production**:
   - `DATABASE_URL`
   - `GEMINI_API_KEY`
4. Deploy del repo.
5. Verificar logs de build:
   - `prisma generate`
   - `prisma migrate deploy`
   - `vite build`
6. Validar endpoints:
   - `GET /api/tasks`
   - `POST /api/insights`

### Comandos de build usados por Vercel

`vercel.json` fuerza:

- Runtime functions: `nodejs20.x`
- Build command: `npm run vercel-build`
- Output estático: `dist`

`npm run vercel-build` ejecuta en orden:

1. `npm run prisma:generate`
2. `npm run prisma:migrate:deploy`
3. `npm run build`

## Scripts útiles

- `npm run prisma:generate`
- `npm run prisma:migrate:dev`
- `npm run prisma:migrate:deploy`
- `npm run vercel-build`
- `npm run seed`
- `npm run smoke`
