# Deploy en Vercel

## 1. Crear cuenta en Vercel
- Ir a [vercel.com](https://vercel.com)
- Registrarse con GitHub/GitLab/Email

## 2. Configurar Base de Datos PostgreSQL (gratuito)

### Opción A: Neon (recomendado)
1. Ir a [neon.tech](https://neon.tech)
2. Crear cuenta gratuita
3. Crear nuevo proyecto:
   - Name: `pos-telas`
   - Region: `East US` (más cercano)
4. Copiar la conexión string:
   ```
   postgresql://usuario:password@ep-xxx-xxx-12345.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

### Opción B: Supabase
1. Ir a [supabase.com](https://supabase.com)
2. Crear proyecto nuevo
3. En Settings → Connection String → URI

## 3. Configurar variables de entorno en Vercel

En el dashboard de Vercel:
1. Ir a Settings → Environment Variables
2. Agregar:

| Name | Value |
|------|-------|
| `DATABASE_URL` | Tu connection string de Neon/Supabase |
| `JWT_SECRET` | Una cadena aleatoria larga (generar con `openssl rand -base64 32`) |

## 4. Deploy desde GitHub

1. Subir tu proyecto a GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/tu-usuario/pos-telas.git
git push -u origin main
```

2. En Vercel:
   - New Project → Import GitHub repo
   - Select `pos-telas`
   - Add Environment Variables (del paso 3)
   - Click Deploy

## 5. Ejecutar migraciones

Después del primer deploy:
1. En Vercel Dashboard → Deployments → Último deploy
2. Click en los 3 puntos → Functions
3. Buscar la función y hacer click
4. En la terminal, ejecutar:
```bash
npx prisma migrate deploy
npx prisma db push
```

O usar Prisma Studio local con la base de datos de Neon:
```bash
DATABASE_URL="tu-connection-string" npx prisma studio
```

## 6. Poblar datos (opcional)

```bash
DATABASE_URL="tu-connection-string" npx tsx prisma/seed.ts
```

## Notas importantes

- El build ya está configurado en `vercel.json`
- El proyecto usa `standalone` output pero Vercel lo maneja automáticamente
- Para producción real, cambiar el `JWT_SECRET` por uno seguro
