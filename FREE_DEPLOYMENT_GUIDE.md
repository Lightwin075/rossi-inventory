# Guía de Despliegue Gratuito - Sistema de Inventario Rossi

## 1. Opciones de Despliegue Gratuito

Existen varias plataformas gratuitas donde puedes desplegar el Sistema de Inventario Rossi para realizar pruebas:

### 1.1. Vercel (Recomendado para Frontend)
- **Ventajas:**
  - Integración perfecta con Next.js
  - Despliegue automático desde GitHub
  - SSL gratuito
  - Dominio personalizado gratuito
- **Limitaciones:**
  - No incluye base de datos PostgreSQL gratuita
  - Funciones serverless con límites de ejecución

### 1.2. Render (Para Backend + Base de Datos)
- **Ventajas:**
  - Incluye PostgreSQL gratuito
  - Soporta aplicaciones web y servicios
  - SSL gratuito
- **Limitaciones:**
  - Tiempo de inactividad en el plan gratuito
  - Límites en recursos

### 1.3. Railway (Todo en Uno)
- **Ventajas:**
  - Incluye PostgreSQL gratuito
  - Integración con GitHub
  - Despliegue automático
  - SSL gratuito
- **Limitaciones:**
  - Límites en uso de recursos
  - Tiempo de inactividad en el plan gratuito

### 1.4. Supabase (Base de Datos)
- **Ventajas:**
  - PostgreSQL gratuito con 500MB
  - API REST y GraphQL gratuita
  - Autenticación integrada
- **Limitaciones:**
  - Necesita integración con otro servicio para el frontend

## 2. Despliegue en Vercel + Render (Recomendado)

Esta combinación permite desplegar el frontend en Vercel y el backend en Render con base de datos PostgreSQL gratuita.

### 2.1. Preparación del Proyecto

#### Modificar package.json
Asegúrate de tener los siguientes scripts en tu `package.json`:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "db:seed": "npx ts-node prisma/seed.ts"
  }
}
```

#### Crear archivo vercel.json (para Vercel)
```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/next"
    }
  ],
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/api/$1"
    }
  ]
}
```

### 2.2. Despliegue en Vercel

#### Paso 1: Crear cuenta en Vercel
1. Visita https://vercel.com/
2. Regístrate con tu cuenta de GitHub, GitLab o con email

#### Paso 2: Importar proyecto
1. Haz clic en "New Project"
2. Selecciona el repositorio del Sistema de Inventario Rossi
3. Configura las variables de entorno:
   - `NEXTAUTH_URL`: La URL de tu proyecto en Vercel
   - `NEXTAUTH_SECRET`: Un secreto generado con `openssl rand -base64 32`

#### Paso 3: Despliegue
1. Vercel desplegará automáticamente el proyecto
2. Obtén la URL de producción

### 2.3. Despliegue en Render (Backend y Base de Datos)

#### Paso 1: Crear cuenta en Render
1. Visita https://render.com/
2. Regístrate con tu cuenta de GitHub o con email

#### Paso 2: Crear base de datos PostgreSQL
1. En el dashboard de Render, haz clic en "New" > "PostgreSQL"
2. Configura:
   - Name: `rossi-inventory-db`
   - Database: `rossi_inventory`
   - User: `rossi_user`
3. Guarda las credenciales de conexión

#### Paso 3: Crear servicio web para el backend
1. En el dashboard de Render, haz clic en "New" > "Web Service"
2. Conecta tu repositorio de GitHub
3. Configura:
   - Name: `rossi-inventory-api`
   - Build Command: `npm install`
   - Start Command: `npm run start`
4. Agrega las variables de entorno:
   - `DATABASE_URL`: La URL de conexión a tu base de datos de Render
   - `NEXTAUTH_SECRET`: El mismo secreto usado en Vercel
   - `NEXTAUTH_URL`: La URL de tu servicio en Render
   - `EMAIL_SERVER_HOST`, `EMAIL_SERVER_PORT`, `EMAIL_SERVER_USER`, `EMAIL_SERVER_PASSWORD`, `EMAIL_FROM`: Credenciales de email

#### Paso 4: Configurar CORS
Modifica tu archivo `next.config.ts` para permitir solicitudes desde tu frontend en Vercel:

```typescript
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Production optimizations
  compress: true,
  poweredByHeader: false,
  
  // Image optimization
  images: {
    domains: ['localhost', 'cdn.rossi.com'],
    formats: ['image/webp', 'image/avif'],
  },
  
  // Headers for security and CORS
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'Access-Control-Allow-Origin',
            value: 'https://tu-proyecto-en-vercel.vercel.app', // Reemplaza con tu URL de Vercel
          },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, POST, PUT, DELETE, OPTIONS',
          },
          {
            key: 'Access-Control-Allow-Headers',
            value: 'Content-Type, Authorization',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
```

## 3. Despliegue en Railway (Alternativa Todo en Uno)

### 3.1. Preparación del Proyecto

#### Crear archivo railway.toml
```toml
[build]
builder = "nixpacks"

[deploy]
startCommand = "npm run start"
```

#### Crear archivo nixpacks.toml (opcional, para personalizar la construcción)
```toml
[phases]
setup = "npm install"
build = "npm run build"

[start]
command = "npm run start"
```

### 3.2. Despliegue en Railway

#### Paso 1: Crear cuenta en Railway
1. Visita https://railway.app/
2. Regístrate con tu cuenta de GitHub o con email

#### Paso 2: Crear proyecto
1. Haz clic en "New Project"
2. Selecciona "Deploy from GitHub repo"
3. Selecciona tu repositorio del Sistema de Inventario Rossi

#### Paso 3: Configurar servicios
Railway detectará automáticamente que necesitas:
- Una aplicación web (Next.js)
- Una base de datos PostgreSQL

#### Paso 4: Configurar variables de entorno
En la configuración del proyecto, agrega las variables de entorno:
- `DATABASE_URL`: Railway la configurará automáticamente
- `NEXTAUTH_SECRET`: Un secreto generado con `openssl rand -base64 32`
- `NEXTAUTH_URL`: La URL de tu proyecto en Railway
- `EMAIL_SERVER_HOST`, `EMAIL_SERVER_PORT`, `EMAIL_SERVER_USER`, `EMAIL_SERVER_PASSWORD`, `EMAIL_FROM`: Credenciales de email

#### Paso 5: Despliegue
1. Railway desplegará automáticamente el proyecto
2. Obten la URL de producción

## 4. Configuración Final

### 4.1. Actualizar URLs en la base de datos
Después del despliegue, es posible que necesites actualizar algunas URLs en la base de datos:

```sql
-- Actualizar URLs de NextAuth si es necesario
UPDATE users SET email = 'nuevo-email@dominio.com' WHERE email = 'admin@rossi.com';
```

### 4.2. Ejecutar seed de datos
Si usaste Railway, puedes ejecutar el seed de datos desde la consola de Railway:

```bash
npm run db:seed
```

O desde la consola de PostgreSQL:

```sql
-- Ejecutar el contenido de prisma/seed.ts manualmente
```

## 5. Pruebas del Sistema Desplegado

### 5.1. Verificar acceso al frontend
1. Accede a la URL proporcionada por Vercel o Railway
2. Verifica que la página de inicio de sesión se cargue correctamente

### 5.2. Verificar autenticación
1. Inicia sesión con las credenciales de prueba:
   - Admin Principal: `admin@rossi.com` / `admin123`
   - Usuario Almacén: `almacen@rossi.com` / `admin123`

### 5.3. Verificar funcionalidades principales
1. Dashboard principal
2. Catálogos (proveedores, productos, etc.)
3. Órdenes de compra
4. Inventario
5. Módulos implementados:
   - Pagos
   - Notificaciones
   - Producción
   - Usuarios
   - Recetas
   - Ingreso masivo de inventario

### 5.4. Verificar API endpoints
Usa herramientas como Postman o curl para verificar los endpoints:
- `GET https://tu-api-en-render/render.com/api/products`
- `GET https://tu-api-en-render/render.com/api/suppliers`
- `GET https://tu-api-en-render/render.com/api/notifications`

## 6. Consideraciones Importantes

### 6.1. Límites del Plan Gratuito
- **Vercel:** 100GB de ancho de banda, 1000 invocaciones de funciones serverless por día
- **Render:** Tiempo de inactividad después de 15 minutos de inactividad
- **Railway:** $5 de crédito mensual, 500 horas de uso

### 6.2. Optimización para Plan Gratuito
1. **Minimizar solicitudes:** Implementar caching en el frontend
2. **Reducir tamaño de payloads:** Optimizar imágenes y datos
3. **Manejo de errores:** Implementar reintentos y manejo de errores robusto
4. **Monitoreo:** Usar herramientas gratuitas como Google Analytics

### 6.3. Escalabilidad
Para producción, considera:
- Actualizar a planes de pago
- Separar frontend y backend en diferentes servicios
- Usar una CDN para contenido estático
- Implementar balanceo de carga

## 7. Solución de Problemas Comunes

### 7.1. Error de CORS
- Verifica que las URLs en `next.config.ts` sean correctas
- Asegúrate de que las variables de entorno estén configuradas correctamente

### 7.2. Error de conexión a la base de datos
- Verifica que `DATABASE_URL` esté configurada correctamente
- Confirma que la base de datos esté corriendo en el servicio de hosting

### 7.3. Error de autenticación
- Verifica que `NEXTAUTH_SECRET` sea el mismo en frontend y backend
- Confirma que `NEXTAUTH_URL` apunte a la URL correcta

### 7.4. Error de despliegue
- Revisa los logs de construcción en la plataforma de hosting
- Asegúrate de que todas las dependencias estén en `package.json`
- Verifica que los scripts de construcción sean correctos

## 8. Mantenimiento y Actualizaciones

### 8.1. Actualizar código
1. Haz push a tu repositorio de GitHub
2. La plataforma de hosting desplegará automáticamente los cambios

### 8.2. Actualizar base de datos
Si modificas el schema de Prisma:
1. Ejecuta `npx prisma migrate dev` localmente
2. Haz commit y push los cambios
3. En la plataforma de hosting, ejecuta las migraciones manualmente o configura un proceso automático

### 8.3. Monitoreo
- Usa las herramientas de monitoreo de la plataforma de hosting
- Configura alertas para errores críticos
- Revisa los logs regularmente

## 9. Conclusión

El Sistema de Inventario Rossi puede ser desplegado gratuitamente utilizando una combinación de servicios como Vercel para el frontend y Render o Railway para el backend y base de datos. Aunque los planes gratuitos tienen algunas limitaciones, son suficientes para realizar pruebas completas del sistema.

La configuración recomendada es:
1. **Frontend en Vercel:** Para aprovechar la integración perfecta con Next.js
2. **Backend y base de datos en Render o Railway:** Para tener control total sobre el servidor y base de datos

Esta configuración permitirá probar todas las funcionalidades del sistema, incluyendo:
- Autenticación y autorización
- Gestión de catálogos
- Órdenes de compra
- Inventario y movimientos
- Sistema de notificaciones
- Módulo de pagos
- Módulo de producción
- Administración de usuarios
- Gestión de recetas

Una vez que se hayan realizado las pruebas necesarias y se decida pasar a producción, se recomienda migrar a planes de pago para obtener mejor rendimiento, mayor disponibilidad y soporte técnico.