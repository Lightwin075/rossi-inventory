# Guía de Solución de Problemas de Despliegue - Sistema de Inventario Rossi

## 1. Errores Comunes de Construcción

### Error: "Unterminated string constant"
Este error indica que hay una cadena de texto sin cerrar correctamente en uno de los archivos.

**Solución:**
1. Verifica los archivos modificados recientemente:
   ```bash
   git diff --name-only HEAD~1 HEAD
   ```

2. Busca comillas sin cerrar en archivos TypeScript/JavaScript:
   ```bash
   # Verificar sintaxis de TypeScript
   npx tsc --noEmit
   
   # Verificar todos los archivos TypeScript
   find src -name "*.ts" -o -name "*.tsx" | xargs npx tsc --noEmit --allowJs false
   ```

3. Revisa archivos de configuración comunes:
   - `next.config.ts`
   - `package.json`
   - `tsconfig.json`

### Error: "Failed to compile"
Este error puede tener varias causas.

**Solución:**
1. Limpia la caché y reconstruye:
   ```bash
   rm -rf .next node_modules package-lock.json
   npm install
   npm run build
   ```

2. Verifica errores de ESLint:
   ```bash
   npm run lint
   ```

## 2. Problemas de Variables de Entorno

### Error: "Environment variable not set"
**Solución:**
1. Verifica que todas las variables requeridas estén configuradas:
   - `DATABASE_URL`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL`

2. Para despliegue local, asegúrate de tener un archivo `.env` con valores válidos.

### Error: "Invalid DATABASE_URL"
**Solución:**
1. Verifica el formato de la URL de base de datos:
   ```
   postgresql://usuario:contraseña@host:puerto/nombre_base_datos
   ```

2. Confirma que las credenciales sean correctas y la base de datos esté accesible.

## 3. Problemas de Base de Datos

### Error: "Connection refused" o "Connection timeout"
**Solución:**
1. Verifica que el servicio de base de datos esté corriendo
2. Confirma que las credenciales sean correctas
3. Verifica que el firewall no esté bloqueando la conexión

### Error: "PrismaClientInitializationError"
**Solución:**
1. Ejecuta las migraciones:
   ```bash
   npx prisma migrate deploy
   ```

2. Verifica el estado de las migraciones:
   ```bash
   npx prisma migrate status
   ```

## 4. Problemas de Autenticación

### Error: "Invalid token" o "Session not found"
**Solución:**
1. Verifica que `NEXTAUTH_SECRET` sea el mismo en todos los entornos
2. Confirma que `NEXTAUTH_URL` coincida con la URL de tu aplicación
3. Limpia las cookies del navegador

### Error: "OAuth error"
**Solución:**
1. Verifica las credenciales de OAuth
2. Confirma que las URLs de callback estén correctamente configuradas
3. Revisa los registros de error detallados

## 5. Problemas de Despliegue en Railway

### Error: "Build failed" sin detalles específicos
**Solución:**
1. Usa un script de construcción personalizado:
   ```bash
   #!/bin/bash
   echo "Node version: $(node --version)"
   echo "NPM version: $(npm --version)"
   npm install --verbose
   npm run build --verbose
   ```

2. Agrega variables de entorno para depuración:
   ```
   NEXT_TELEMETRY_DISABLED=1
   DEBUG=*
   ```

### Error: "Failed to parse Nixpacks config"
**Solución:**
1. Verifica la sintaxis de `nixpacks.toml`:
   ```toml
   [phases.setup]
   commands = ["npm install"]
   
   [phases.build]
   commands = ["npm run build"]
   
   [start]
   command = "npm run start"
   ```

2. Asegúrate de que no haya caracteres invisibles o espacios extra

## 6. Problemas de Despliegue en Vercel

### Error: "Build exceeded maximum execution time"
**Solución:**
1. Optimiza el código para reducir el tiempo de construcción
2. Divide la aplicación en partes más pequeñas
3. Considera usar incremental static regeneration

### Error: "Serverless function timeout"
**Solución:**
1. Optimiza las funciones para que se ejecuten más rápido
2. Considera mover operaciones pesadas a tareas en segundo plano
3. Usa caching para datos que no cambian frecuentemente

## 7. Problemas de CORS

### Error: "Blocked by CORS policy"
**Solución:**
1. Verifica la configuración de CORS en `next.config.ts`:
   ```typescript
   async headers() {
     return [
       {
         source: '/api/:path*',
         headers: [
           {
             key: 'Access-Control-Allow-Origin',
             value: 'https://tu-dominio.vercel.app',
           },
           // ... otros headers
         ],
       },
     ];
   }
   ```

2. Confirma que `NEXTAUTH_URL` coincida con tu dominio

## 8. Comandos Útiles para Depuración

### Verificación Local
```bash
# Limpiar y reconstruir
rm -rf .next node_modules package-lock.json
npm install
npm run build

# Verificar errores de TypeScript
npx tsc --noEmit

# Verificar errores de ESLint
npm run lint

# Verificar errores de dependencias
npm audit
```

### Verificación de Entorno
```bash
# Verificar versiones
node --version
npm --version

# Verificar variables de entorno
echo $DATABASE_URL
echo $NEXTAUTH_SECRET
```

### Verificación de Base de Datos
```bash
# Verificar estado de migraciones
npx prisma migrate status

# Ejecutar migraciones pendientes
npx prisma migrate deploy

# Ver datos en la base de datos
npx prisma studio
```

## 9. Recomendaciones Generales

1. **Siempre prueba localmente antes de desplegar:**
   ```bash
   npm run build
   npm run start
   ```

2. **Mantén las dependencias actualizadas:**
   ```bash
   npm outdated
   npm update
   ```

3. **Verifica los registros detallados:**
   - En Railway: Revisa "Deploy Logs" y "App Logs"
   - En Vercel: Revisa "Functions" y "Logs"

4. **Documenta los cambios:**
   - Haz commit de los cambios con mensajes descriptivos
   - Mantén actualizada la documentación del proyecto

¡Con esta guía podrás resolver la mayoría de los problemas de despliegue que puedas encontrar con el Sistema de Inventario Rossi!