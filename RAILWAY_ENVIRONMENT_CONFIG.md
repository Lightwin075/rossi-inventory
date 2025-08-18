# Configuración de Entorno para Railway - Rossi Inventory

## Variables de Entorno para Copiar y Pegar

Aquí tienes las variables de entorno que necesitas configurar en Railway, incluyendo el `NEXTAUTH_SECRET` que generaste:

```
NEXTAUTH_SECRET=x3L64s7J5io8MGiHWDndojQixsy6ckmqipzRpmVZEkU=
```

## Cómo Configurar en Railway

### Paso 1: Acceder a la Configuración
1. Ve a tu proyecto en Railway.app
2. Haz clic en "Settings" (engranaje) en la barra superior
3. Selecciona "Variables" en el menú lateral izquierdo

### Paso 2: Agregar las Variables
Copia y pega la variable de arriba en la sección de variables de entorno.

### Paso 3: Configurar NEXTAUTH_URL
Después de tu primer despliegue, Railway te proporcionará una URL. Agrégala así:

```
NEXTAUTH_URL=https://tu-app-de-rossi-inventory.up.railway.app
```

Reemplaza `tu-app-de-rossi-inventory` con el nombre real que Railway asigna a tu aplicación.

## Ejemplo Completo

Después del primer despliegue, tus variables se verán así:

```
NEXTAUTH_SECRET=x3L64s7J5io8MGiHWDndojQixsy6ckmqipzRpmVZEkU=
NEXTAUTH_URL=https://rossi-inventory-production.up.railway.app
```

## Importante

1. **Mantén tu secreto seguro**: No lo compartas públicamente
2. **No incluyas espacios**: Asegúrate de copiar la variable exactamente como aparece
3. **Incluye el signo igual**: Es parte del valor de la variable

## Después de Configurar

1. Haz un nuevo despliegue (redeploy) en Railway
2. Accede a tu aplicación usando la URL proporcionada por Railway
3. Prueba iniciar sesión con:
   - Usuario: `admin@rossi.com`
   - Contraseña: `admin123`

¡Tu aplicación Rossi Inventory está lista para funcionar con la configuración de autenticación correcta!