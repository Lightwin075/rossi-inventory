# Solución para el Error de Construcción en Railway

## Problema Identificado
El error `npm run build` está fallando durante el despliegue en Railway. Este es un problema común que puede tener varias causas.

## Soluciones Propuestas

### 1. Actualizar el archivo railway.toml
Vamos a modificar el archivo `railway.toml` para asegurar que las variables de entorno necesarias estén disponibles durante la construcción:

```toml
[build]
builder = "nixpacks"

[deploy]
startCommand = "npm run start"

[variables]
NODE_ENV = "production"
```

### 2. Agregar un script de construcción personalizado
Vamos a crear un script de construcción que maneje mejor los errores:

1. Modificar `package.json` para agregar un script de construcción más robusto:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "build:prod": "next build",
    "start": "next start",
    "lint": "next lint",
    "db:seed": "npx ts-node prisma/seed.ts"
  }
}
```

### 3. Configuración de variables de entorno para Railway
Asegúrate de tener estas variables de entorno configuradas en Railway:

```
DATABASE_URL=postgresql://<user>:<password>@<host>:<port>/<database>
NEXTAUTH_SECRET=tu_secreto_generado
NEXTAUTH_URL=https://tu-app.up.railway.app
```

### 4. Verificar compatibilidad de versiones
Asegúrate de que las versiones de las dependencias sean compatibles:

1. En `package.json`, verifica que estas versiones sean compatibles:
   - `next`: "15.4.6"
   - `react`: "^18.3.1"
   - `react-dom`: "^18.3.1"
   - `typescript`: "^5.7.2"

### 5. Solución específica para el error de construcción

Vamos a crear un archivo `next.config.js` alternativo que pueda manejar mejor el entorno de Railway:

```javascript
// next.config.js
const nextConfig = {
  // Production optimizations
  compress: true,
  poweredByHeader: false,
  
  // Image optimization
  images: {
    domains: ['localhost', 'cdn.rossi.com'],
    formats: ['image/webp', 'image/avif'],
  },
  
  // Environment-specific settings
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
  
  // Experimental features for better performance
  experimental: {
    optimizePackageImports: ['@headlessui/react', '@heroicons/react'],
  },
  
  // Handle environment variables properly
  webpack: (config, { isServer }) => {
    // For server-side builds, we might need to handle environment variables differently
    if (isServer) {
      // Ensure environment variables are properly set
      process.env.NODE_ENV = process.env.NODE_ENV || 'production';
    }
    
    return config;
  },
};

module.exports = nextConfig;
```

## Pasos para Implementar la Solución

### Paso 1: Actualizar railway.toml
```toml
[build]
builder = "nixpacks"

[deploy]
startCommand = "npm run start"

[variables]
NODE_ENV = "production"
```

### Paso 2: Verificar package.json
Asegúrate de que tu `package.json` tenga los scripts correctos:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "db:seed": "npx ts-node prisma/seed.ts"
  }
}
```

### Paso 3: Configurar variables de entorno en Railway
En la configuración de tu proyecto Railway:
1. Ve a "Settings" > "Variables"
2. Asegúrate de tener:
   - `DATABASE_URL` (proporcionada automáticamente por Railway)
   - `NEXTAUTH_SECRET` (tu secreto generado)
   - `NEXTAUTH_URL` (la URL de tu aplicación en Railway)

### Paso 4: Reintentar el despliegue
1. Haz un nuevo commit en tu repositorio para activar un nuevo despliegue
2. O usa el botón "Redeploy" en Railway

## Solución de Problemas Adicionales

### Si el error persiste:
1. Verifica los registros de construcción detallados en Railway
2. Asegúrate de que todas las dependencias estén en `package.json`
3. Verifica que no haya errores de sintaxis en tus archivos TypeScript
4. Confirma que el archivo `.env` no contenga información sensible que cause errores

### Comandos útiles para depuración local:
```bash
# Verificar errores de TypeScript
npx tsc --noEmit

# Verificar errores de ESLint
npm run lint

# Construir localmente (para probar)
npm run build
```

¡Tu aplicación Rossi Inventory debería construirse correctamente con estas configuraciones!