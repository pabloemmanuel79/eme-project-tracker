
# 🚀 EME Project Tracker - Guía de Implementación

Este sistema está diseñado para seguimiento de tareas con roles (RBAC) y análisis de IA.

## 🛠️ Requisitos previos
- Node.js 18+
- Docker (opcional para desarrollo local)
- Una cuenta en [Supabase](https://supabase.com) o [Neon.tech](https://neon.tech) (para la base de datos en la nube).

## 💻 Instalación Local
1. Clona el repositorio.
2. Crea un archivo `.env` basado en el siguiente ejemplo:
   ```env
   DATABASE_URL="postgresql://user:pass@localhost:5432/emedb"
   API_KEY="tu_llave_de_gemini_aqui"
   ```
3. Instala las dependencias:
   ```bash
   npm install
   ```
4. Sincroniza la base de datos con Prisma:
   ```bash
   npx prisma migrate dev --name init
   ```
5. Ejecuta el servidor de desarrollo:
   ```bash
   npm run dev
   ```

## 🌐 Despliegue en Hosting (Producción)

### Paso 1: Base de Datos
1. Crea un proyecto en **Supabase**.
2. Ve a Settings -> Database y copia la **Connection String** (URI).
3. Pégala en tu variable `DATABASE_URL` en el hosting.

### Paso 2: Frontend (Vercel)
1. Sube tu código a GitHub.
2. Conecta el repo a **Vercel**.
3. En "Environment Variables", agrega:
   - `DATABASE_URL`: La de Supabase.
   - `API_KEY`: Tu llave de Google Gemini.
4. Vercel detectará que es Next.js y desplegará automáticamente.

## 👥 Usuarios Iniciales (Seed)
El sistema viene con estos accesos por defecto:
- **Admin:** `admin@eme.local` / `Admin123!`
- **Colaborador:** `ana@eme.local` / `Admin123!`
