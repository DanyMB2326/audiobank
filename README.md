# Archivo — tu banco de audios tipo Spotify

App web para organizar y escuchar tus audios por carpetas, guardados en Supabase (accesible desde cualquier dispositivo).

## Qué incluye

- Login (solo tú puedes entrar)
- Barra lateral con tus carpetas
- Lista de audios por carpeta, con reproductor tipo Spotify (play/pausa, barra de progreso, siguiente/anterior, volumen)
- Botón para subir audios nuevos a una carpeta existente o crear una carpeta nueva

## 1. Crea el proyecto en Supabase

1. Ve a https://supabase.com, crea una cuenta gratis (no pide tarjeta) y crea un proyecto nuevo. Elige una contraseña de base de datos y guárdala (no es la que usarás para entrar a la app).
2. En el menú lateral entra a **Authentication → Providers** y confirma que "Email" esté activado (lo está por defecto).
3. Ve a **Authentication → Users → Add user → Create new user**. Pon el correo y contraseña con los que vas a entrar a la app, y marca "Auto Confirm User" para no tener que verificar el correo.
4. Ve a **Storage → Create a new bucket**. Nómbralo exactamente `audios` y déjalo como **privado** (no marques "Public bucket").
5. Ve a **Project Settings → API**. Ahí vas a encontrar la **Project URL** y la llave **anon public** — los necesitas para el `.env`.

## 2. Da permisos al bucket (RLS)

Por seguridad, Supabase bloquea todo por defecto hasta que agregues una política. Ve a **SQL Editor** (menú lateral) → "New query", pega esto y dale **Run**:

```sql
create policy "Usuarios logueados pueden leer audios"
on storage.objects for select
to authenticated
using (bucket_id = 'audios');

create policy "Usuarios logueados pueden subir audios"
on storage.objects for insert
to authenticated
with check (bucket_id = 'audios');
```

Esto permite que cualquiera con sesión iniciada (o sea, tú) pueda ver y subir archivos dentro del bucket `audios`.

## 3. Configura el proyecto localmente

1. Instala las dependencias:

   ```bash
   npm install
   ```

2. Copia `.env.example` a `.env` y llena los valores con los datos de **Project Settings → API**:

   ```bash
   cp .env.example .env
   ```

   ```
   VITE_SUPABASE_URL=https://tuproyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```

3. Corre la app en local:

   ```bash
   npm run dev
   ```

   Abre la URL que te muestre (normalmente `http://localhost:5173`) e inicia sesión con el usuario que creaste en Authentication.

## 4. Sube tus audios

Dentro de la app, usa el botón **"+ nueva"** (en la barra lateral) o **"Subir audio aquí"** (dentro de una carpeta) para elegir archivos de audio de tu compu y subirlos. Puedes seleccionar varios a la vez. El nombre de carpeta que escribas o elijas es el que se muestra en la barra lateral.

## 5. Publícala para usarla desde cualquier dispositivo

La forma más simple y gratuita es Vercel:

1. Sube el proyecto a un repositorio de GitHub.
2. Ve a https://vercel.com, conecta tu cuenta de GitHub e importa el repositorio.
3. En "Environment Variables" agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con los mismos valores de tu `.env`.
4. Dale "Deploy". Te da una URL pública (algo como `archivo.vercel.app`) que puedes usar desde el celular o cualquier otra compu, con el mismo usuario/contraseña.

## Notas

- Los formatos de audio dependen de lo que el navegador pueda reproducir: mp3, wav, m4a y ogg funcionan bien en general.
- El plan gratis de Supabase da 1 GB de almacenamiento — de sobra para empezar un banco de audios personal.
- Las URLs de los audios son firmadas y expiran después de una hora por seguridad; la app las vuelve a generar cada vez que entras a una carpeta.
- Si algún día quieres compartir el acceso con alguien más, crea otro usuario en Authentication → Users.
