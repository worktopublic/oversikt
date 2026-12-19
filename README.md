# Oversikt

App web de finanzas personales (presupuesto, gastos, tarjetas MSI, vista anual). Funciona en cualquier navegador moderno.

## Uso local

```bash
npm install
npm run dev
```

## Publicar para que cualquiera abra el enlace

1. Sube este proyecto a GitHub (repositorio público para GitHub Pages, o privado para Netlify/Vercel).
2. Elige un host gratuito:
   - **Netlify**: conecta el repo; usa `netlify.toml` incluido.
   - **Vercel**: importa el repo; usa `vercel.json` incluido.
   - **Cloudflare Pages**: build `npm run build`, carpeta `dist`.
3. Tras el deploy obtienes una URL pública (`https://tu-app.netlify.app`, etc.).

Cada visitante usa la app en su navegador; no hace falta instalar nada.

## Guardar datos (refresh y otro navegador)

| Situación | Qué hacer |
|-----------|-----------|
| **Refrescar la página** | Automático: `localStorage` en el mismo navegador. |
| **Otro navegador / celular** | Pestaña **Datos** → copia tu **código de datos** → en el otro dispositivo **Recuperar mis datos**. |
| **Sin configurar nube** | Exportar / importar archivo JSON en **Datos**. |
| **Con nube (recomendado)** | Configura Supabase (abajo); la app guarda sola cada ~2 s. |

### Configurar Supabase (sincronización automática)

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. En el SQL Editor ejecuta [`supabase/schema.sql`](supabase/schema.sql).
3. Copia `.env.example` → `.env` y rellena `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
4. Vuelve a construir y despliega (`npm run build`). En Netlify/Vercel añade las mismas variables de entorno.

El **código de datos** (UUID) es secreto: quien lo tenga puede ver y cambiar esa copia en la nube.

## Cambiar el nombre visible

Edita [`src/lib/appConfig.ts`](src/lib/appConfig.ts) (`APP_NAME`, `APP_TAGLINE`).