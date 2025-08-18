# Guía de Despliegue Simplificado - Sistema de Inventario Rossi

## Despliegue en Railway (La Opción Más Simple)

Esta guía te ayudará a desplegar el Sistema de Inventario Rossi en Railway, que es la opción más simple ya que maneja todo (frontend, backend y base de datos) en un solo lugar.

## Paso 1: Preparación del Proyecto

Los archivos de configuración necesarios ya han sido creados:
- `railway.toml` - Configuración básica de Railway
- `nixpacks.toml` - Configuración de construcción (opcional)
- `next.config.ts` - Configuración actualizada con CORS

## Paso 2: Crear Cuenta en Railway

1. Visita [https://railway.app/](https://railway.app/)
2. Regístrate con tu cuenta de GitHub o con email

## Paso 3: Desplegar el Proyecto

1. En el dashboard de Railway, haz clic en "New Project"
2. Selecciona "Deploy from GitHub repo" 
3. Conecta tu repositorio del Sistema de Inventario Rossi
4. Railway detectará automáticamente que necesitas:
   - Una aplicación web (Next.js)
   - Una base de datos PostgreSQL

## Paso 4: Configurar Variables de Entorno

Railway configurará automáticamente la base de datos, pero necesitas agregar algunas variables de entorno:

En la configuración del proyecto, agrega las siguientes variables:

```
NEXTAUTH_SECRET=genera_un_secreto_aleatorio
# (Puedes generar uno con: openssl rand -base64 32)
```

## Paso 5: Completar el Despliegue

1. Railway desplegará automáticamente el proyecto
2. Obten la URL de producción que te proporcionará Railway

## Paso 6: Ejecutar Seed de Datos (Opcional)

Después del despliegue, puedes ejecutar el seed de datos desde la consola de Railway:

```bash
npm run db:seed
```

Esto creará los usuarios de prueba:
- Admin Principal: `admin@rossi.com` / `admin123`
- Usuario Almacén: `almacen@rossi.com` / `admin123`

## Paso 7: Pruebas

1. Accede a la URL proporcionada por Railway
2. Verifica que la página de inicio de sesión se cargue correctamente
3. Inicia sesión con las credenciales de prueba

## Consideraciones Importantes

- El plan gratuito de Railway tiene $5 de crédito mensual
- La aplicación puede tener tiempo de inactividad después de 15 minutos sin uso
- Para producción, considera actualizar a un plan de pago

## Problemas Comunes

1. **Error de base de datos**: Railway configura automáticamente la base de datos, pero verifica que la variable `DATABASE_URL` esté presente
2. **Error de autenticación**: Asegúrate de que `NEXTAUTH_SECRET` esté configurada correctamente
3. **Error de CORS**: La configuración ya está incluida en `next.config.ts`

¡Tu aplicación ahora está lista para ser desplegada en Railway con la configuración más simple posible!