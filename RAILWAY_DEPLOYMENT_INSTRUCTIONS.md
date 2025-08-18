# Instrucciones de Despliegue en Railway para Rossi Inventory

## Pre-requisitos
- Tu código ya está en GitHub en https://github.com/Lightwin075/rossi-inventory
- Los archivos de configuración para Railway ya están incluidos:
  - `railway.toml`
  - `nixpacks.toml`
  - `next.config.ts` (con configuración CORS)

## Paso 1: Crear Cuenta en Railway

1. Visita [https://railway.app/](https://railway.app/)
2. Haz clic en "Start a new project"
3. Regístrate con tu cuenta de GitHub (esto facilitará la conexión con tu repositorio)

## Paso 2: Crear Nuevo Proyecto en Railway

1. En el dashboard de Railway, haz clic en "New Project"
2. Selecciona "Deploy from GitHub repo"
3. Busca y selecciona "Lightwin075/rossi-inventory"
4. Selecciona la rama "main"
5. Railway detectará automáticamente que es una aplicación Next.js

## Paso 3: Configurar Base de Datos PostgreSQL

1. Railway creará automáticamente una base de datos PostgreSQL para tu proyecto
2. La variable de entorno `DATABASE_URL` se configurará automáticamente
3. No necesitas hacer nada adicional para la base de datos

## Paso 4: Configurar Variables de Entorno

Railway necesita algunas variables de entorno para que la aplicación funcione correctamente:

1. En el dashboard de Railway, ve a tu proyecto
2. Haz clic en "Settings" (engranaje) en la barra superior
3. Selecciona "Variables" en el menú lateral
4. Agrega las siguientes variables:

```
NEXTAUTH_SECRET=genera_un_secreto_aleatorio_aqui
# Puedes generar uno con: openssl rand -base64 32
# O usar este generador en línea: https://generate-secret.vercel.app/
```

## Paso 5: Configurar el Dominio de NextAuth

1. En las variables de entorno, también necesitas agregar:
```
NEXTAUTH_URL=https://rossi-inventory.up.railway.app
```

Reemplaza `rossi-inventory` con el nombre real de tu proyecto en Railway si es diferente.

## Paso 6: Ejecutar Migraciones de Base de Datos

Después del primer despliegue, necesitas ejecutar las migraciones de Prisma:

1. En el dashboard de Railway, ve a tu proyecto
2. Haz clic en "Deployments" en el menú lateral
3. Selecciona el último despliegue
4. Haz clic en "Console" (la terminal en la parte inferior)
5. Ejecuta el siguiente comando:
```bash
npx prisma migrate deploy
```

## Paso 7: Ejecutar Seed de Datos (Opcional)

Para crear datos de prueba iniciales:

1. En la misma consola de Railway, ejecuta:
```bash
npm run db:seed
```

Esto creará los usuarios de prueba:
- Admin Principal: `admin@rossi.com` / `admin123`
- Usuario Almacén: `almacen@rossi.com` / `admin123`

## Paso 8: Verificar el Despliegue

1. Una vez completado el despliegue, Railway te proporcionará una URL
2. Accede a esa URL para verificar que la aplicación se cargue correctamente
3. Prueba iniciar sesión con las credenciales de prueba

## Consideraciones Importantes

- El plan gratuito de Railway tiene $5 de crédito mensual
- La aplicación puede tener tiempo de inactividad después de 15 minutos sin uso
- Para producción, considera actualizar a un plan de pago

## Problemas Comunes y Soluciones

1. **Error de base de datos**: Asegúrate de que `DATABASE_URL` esté configurada correctamente (Railway lo hace automáticamente)
2. **Error de autenticación**: Verifica que `NEXTAUTH_SECRET` y `NEXTAUTH_URL` estén configuradas correctamente
3. **Error de CORS**: La configuración ya está incluida en `next.config.ts`

¡Tu aplicación Rossi Inventory ahora está lista para ser desplegada en Railway!