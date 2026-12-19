# Publicar Oversikt con GitHub

## 1. Crear el repositorio en GitHub

1. Entra a [github.com/new](https://github.com/new).
2. Nombre sugerido: `oversikt` (o el que quieras).
3. **Público** (necesario para GitHub Pages gratis).
4. **No** marques “Add README” (ya tienes código local).
5. Crear repositorio.

## 2. Subir el código desde tu PC

En PowerShell, en la carpeta del proyecto:

```powershell
cd C:\Users\PVargas6\varios
git init -b main
git add -A
git commit -m "Oversikt: app de finanzas personales"
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
git push -u origin main
```

Sustituye `TU_USUARIO` y `TU_REPO` por los tuyos.

## 3. Activar GitHub Pages

1. En el repo: **Settings** → **Pages**.
2. En **Build and deployment** → Source: **GitHub Actions**.
3. Tras el primer `push`, abre la pestaña **Actions** y espera el workflow **Publicar en GitHub Pages** (verde).

Tu enlace será:

`https://TU_USUARIO.github.io/TU_REPO/`

(comparte exactamente esa URL, con la barra final).

## 4. (Opcional) Sincronización entre navegadores

En el repo: **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Crea la tabla con [`supabase/schema.sql`](supabase/schema.sql). Vuelve a ejecutar el workflow (Actions → Re-run) o haz un commit vacío.

## 5. Actualizar la app

Cada vez que cambies el código:

```powershell
git add -A
git commit -m "Describe el cambio"
git push
```

GitHub Pages se actualiza solo en unos minutos.