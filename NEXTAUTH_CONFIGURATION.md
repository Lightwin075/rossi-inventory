# Configuración de NEXTAUTH_SECRET y NEXTAUTH_URL para Railway

## Dónde Encontrar y Configurar las Variables de Entorno

### 1. NEXTAUTH_SECRET

Esta es una clave secreta utilizada por NextAuth.js para firmar tokens JWT y otros datos criptográficos. Debes generar una cadena aleatoria segura.

#### Opción A: Generar usando OpenSSL (recomendado)
Si tienes acceso a una terminal con OpenSSL:

```bash
openssl rand -base64 32
```

Esto generará una cadena como: `x8Zy$2pA9#mN5vR7!qW4eE6tT8uU1iI3`

#### Opción B: Generar en línea
Puedes usar un generador en línea como:
https://generate-secret.vercel.app/

#### Opción C: Generar con Node.js
Si tienes Node.js instalado:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'));"
```

### 2. NEXTAUTH_URL

Esta es la URL pública de tu aplicación desplegada en Railway. Después de hacer el primer despliegue, Railway te proporcionará una URL que se parece a:

```
https://rossi-inventory-production.up.railway.app
```

O puede ser personalizada si configuras un dominio personalizado.

## Cómo Configurar en Railway

### Paso 1: Acceder a la Configuración de Variables
1. Ve a tu proyecto en Railway.app
2. Haz clic en "Settings" (engranaje) en la barra superior
3. Selecciona "Variables" en el menú lateral izquierdo

### Paso 2: Agregar las Variables
Agrega estas dos variables de entorno:

| Variable | Valor | Descripción |
|----------|-------|-------------|
| `NEXTAUTH_SECRET` | `tu_secreto_generado` | Secreto para NextAuth |
| `NEXTAUTH_URL` | `https://tu-app.up.railway.app` | URL de tu aplicación |

### Ejemplo de Valores
```
NEXTAUTH_SECRET: j8Kp3Nv1Wq9Rt5Ym2Xz7Lc4Ae6Bf8Hg0
NEXTAUTH_URL: https://rossi-inventory.up.railway.app
```

## Problemas Comunes y Soluciones

### Error: "Invalid `NEXTAUTH_SECRET`"
- Asegúrate de que el secreto tenga al menos 32 caracteres
- Verifica que no haya espacios al inicio o final
- El secreto debe mantenerse en secreto (no lo compartas públicamente)

### Error: "Invalid callback URL"
- Verifica que `NEXTAUTH_URL` coincida exactamente con la URL de tu aplicación
- Asegúrate de incluir `https://` al inicio
- No incluyas una barra diagonal al final

### Error de Inicio de Sesión
Si no puedes iniciar sesión después del despliegue:
1. Verifica que ambas variables estén configuradas
2. Reinicia la aplicación desde el dashboard de Railway
3. Asegúrate de que las migraciones de base de datos se hayan ejecutado

## Consejos de Seguridad

1. **Mantén el secreto en secreto**: No lo incluyas en archivos de código ni commits
2. **Úsalo solo en Railway**: No lo compartas con otras personas
3. **Cambia el secreto si crees que ha sido comprometido**: Genera uno nuevo y actualiza la variable

## Verificación

Después de configurar las variables:
1. Haz un nuevo despliegue (redeploy) en Railway
2. Accede a tu aplicación
3. Intenta iniciar sesión con:
   - Usuario: `admin@rossi.com`
   - Contraseña: `admin123`

Si todo está configurado correctamente, deberías poder iniciar sesión sin problemas.

¡Tu aplicación Rossi Inventory está lista para funcionar con autenticación segura!