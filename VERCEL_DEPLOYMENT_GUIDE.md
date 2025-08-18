# Guía de Despliegue en Vercel - Sistema de Inventario Rossi

## 1. Preparación del Proyecto

Los archivos necesarios ya han sido creados:
- `vercel.json` - Configuración para despliegue en Vercel
- `next.config.ts` - Configuración actualizada con CORS
- `package.json` - Scripts de construcción y ejecución

## 2. Crear Cuenta en Vercel

1. Visita [https://vercel.com/](https://vercel.com/)
2. Regístrate con tu cuenta de GitHub, GitLab o con email

## 3. Importar Proyecto a Vercel

1. Haz clic en "New Project"
2. Selecciona el repositorio del Sistema de Inventario Rossi
3. Vercel detectará automáticamente que es una aplicación Next.js

## 4. Configurar Variables de Entorno

En la sección de configuración del proyecto, agrega las siguientes variables de entorno:

```
NEXTAUTH_SECRET=tu_secreto_aleatorio_aqui
# Puedes generar uno con: openssl rand -base64 32

NEXTAUTH_URL=https://tu-proyecto.vercel.app
# Reemplaza con la URL que Vercel asignará a tu proyecto

# Para el sistema de emails (opcional)
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=tu-email@gmail.com
EMAIL_SERVER_PASSWORD=tu-contraseña-de-app
EMAIL_FROM="Sistema Inventario Rossi <tu-email@gmail.com>"
```

## 5. Despliegue Automático

1. Vercel desplegará automáticamente el proyecto después de la configuración
2. Obtén la URL de producción que te proporcionará Vercel

## 6. Configurar Base de Datos Externa

Vercel no proporciona base de datos PostgreSQL gratuita, por lo que necesitarás usar un servicio externo como:

### Opción 1: Supabase (Recomendado)
1. Visita [https://supabase.com/](https://supabase.com/)
2. Crea una cuenta gratuita
3. Crea un nuevo proyecto
4. Obtén la cadena de conexión de la base de datos
5. Agrega la variable de entorno en Vercel:
   ```
   DATABASE_URL=postgresql://usuario:contraseña@db.supabase.co:5432/nombre_base_datos
   ```

### Opción 2: Render (Base de Datos Gratuita)
1. Visita [https://render.com/](https://render.com/)
2. Crea una cuenta gratuita
3. Crea una base de datos PostgreSQL
4. Obtén la cadena de conexión
5. Agrega la variable de entorno en Vercel:
   ```
   DATABASE_URL=postgresql://usuario:contraseña@dpg-xxxxx-postgres.render.com:5432/nombre_base_datos
   ```

## 7. Ejecutar Migraciones de Base de Datos

Después del primer despliegue, necesitas ejecutar las migraciones de Prisma:

1. Instala Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Inicia sesión en Vercel:
   ```bash
   vercel login
   ```

3. Enlaza tu proyecto local:
   ```bash
   vercel link
   ```

4. Ejecuta las migraciones:
   ```bash
   vercel env pull
   npx prisma migrate deploy
   ```

## 8. Ejecutar Seed de Datos (Opcional)

Para crear datos de prueba iniciales:

```bash
npm run db:seed
```

Esto creará los usuarios de prueba:
- Admin Principal: `admin@rossi.com` / `admin123`
- Usuario Almacén: `almacen@rossi.com` / `admin123`

## 9. Pruebas del Sistema

1. Accede a la URL proporcionada por Vercel
2. Verifica que la página de inicio de sesión se cargue correctamente
3. Inicia sesión con las credenciales de prueba
4. Prueba las funcionalidades principales:
   - Dashboard
   - Catálogos (proveedores, productos, etc.)
   - Órdenes de compra
   - Inventario
   - Sistema de notificaciones

## 10. Consideraciones Importantes

### Límites del Plan Gratuito de Vercel
- 100GB de ancho de banda mensual
- 1000 invocaciones de funciones serverless por día
- Tiempo de inactividad después de 15 minutos sin uso

### Optimización para Plan Gratuito
1. Minimizar solicitudes: Implementar caching en el frontend
2. Reducir tamaño de payloads: Optimizar imágenes y datos
3. Manejo de errores: Implementar reintentos y manejo de errores robusto

## 11. Problemas Comunes y Soluciones

### Error de CORS
- Verifica que `NEXTAUTH_URL` coincida con la URL de tu proyecto en Vercel
- Asegúrate de que las configuraciones de CORS en `next.config.ts` sean correctas

### Error de Conexión a Base de Datos
- Confirma que `DATABASE_URL` esté correctamente configurada
- Verifica que la base de datos externa esté accesible desde Vercel

### Error de Autenticación
- Asegúrate de que `NEXTAUTH_SECRET` sea el mismo en todas las configuraciones
- Verifica que `NEXTAUTH_URL` apunte a la URL correcta de Vercel

¡Tu aplicación Rossi Inventory ahora está lista para ser desplegada en Vercel como alternativa a Railway!