# Guía de Configuración Local - Sistema de Inventario Rossi

## 1. Requisitos Previos

Antes de comenzar, asegúrate de tener instalados los siguientes componentes en tu sistema:

### Node.js y npm
- Node.js versión 18 o superior
- npm versión 8 o superior

### Base de Datos PostgreSQL
- PostgreSQL versión 13 o superior
- pgAdmin (opcional, para administración gráfica)

### Herramientas de Desarrollo
- Git
- Editor de código (VS Code recomendado)

## 2. Clonar el Repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd rossi-inventory
```

## 3. Instalar Dependencias

```bash
npm install
```

## 4. Configuración de la Base de Datos

### 4.1. Crear Base de Datos

1. Inicia PostgreSQL en tu sistema
2. Crea una nueva base de datos llamada `rossi_inventory`:

```sql
CREATE DATABASE rossi_inventory;
```

### 4.2. Configurar Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto con el siguiente contenido:

```env
# Database
DATABASE_URL="postgresql://<usuario>:<contraseña>@localhost:5432/rossi_inventory"

# NextAuth
NEXTAUTH_SECRET="tu_secreto_aqui"
NEXTAUTH_URL="http://localhost:3000"

# Email (para nodemailer)
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=tu-email@gmail.com
EMAIL_SERVER_PASSWORD=tu-contraseña-de-app
EMAIL_FROM=tu-email@gmail.com
```

Reemplaza los valores entre `<>` con tus credenciales reales de PostgreSQL.

## 5. Configurar el Schema de Prisma

### 5.1. Generar Cliente Prisma

```bash
npx prisma generate
```

### 5.2. Aplicar Migraciones

```bash
npx prisma db push
```

## 6. Poblar la Base de Datos

### 6.1. Ejecutar Seed de Datos

```bash
npm run db:seed
```

Este comando creará:
- Usuarios de prueba (admin y warehouse)
- Proveedores de ejemplo
- Productos con códigos QR
- Tipos de productos
- Almacenes configurados
- Empleados
- Tipos de pago

## 7. Configurar NextAuth

### 7.1. Generar Secret Key

```bash
openssl rand -base64 32
```

Copia el resultado y pégalo como valor de `NEXTAUTH_SECRET` en tu archivo `.env.local`.

## 8. Iniciar el Servidor de Desarrollo

```bash
npm run dev
```

El sistema estará disponible en `http://localhost:3000`

## 9. Credenciales de Prueba

### Usuarios de Prueba
| Usuario | Email | Contraseña | Rol |
|---------|-------|------------|-----|
| Admin Principal | `admin@rossi.com` | `admin123` | Super Admin |
| Usuario Almacén | `almacen@rossi.com` | `admin123` | Warehouse |

## 10. Verificar Funcionamiento

### 10.1. Acceder al Sistema
1. Abre tu navegador en `http://localhost:3000`
2. Inicia sesión con las credenciales de prueba

### 10.2. Verificar Componentes
- Dashboard principal
- Catálogos (proveedores, productos, etc.)
- Órdenes de compra
- Inventario
- Módulos recién implementados (pagos, notificaciones, producción, usuarios, recetas)

### 10.3. Verificar Base de Datos
Puedes usar pgAdmin o `npx prisma studio` para verificar que los datos se han cargado correctamente:

```bash
npx prisma studio
```

Esto abrirá una interfaz en `http://localhost:5555` donde podrás ver todas las tablas y datos.

## 11. Solución de Problemas Comunes

### Error de Conexión a la Base de Datos
- Verifica que PostgreSQL esté corriendo
- Confirma que los datos de conexión en `.env.local` sean correctos
- Asegúrate de que la base de datos `rossi_inventory` exista

### Error de Dependencias
- Ejecuta `npm install` nuevamente
- Verifica que tengas la versión correcta de Node.js

### Error de Migraciones
- Ejecuta `npx prisma db push` para aplicar cambios al schema
- Si hay conflictos, puedes resetear la base de datos con:
  ```bash
  npx prisma migrate reset
  ```

### Error de Autenticación
- Verifica que `NEXTAUTH_SECRET` esté configurado correctamente
- Confirma que `NEXTAUTH_URL` sea `http://localhost:3000`

## 12. Comandos Útiles

### Desarrollo
```bash
# Iniciar servidor de desarrollo
npm run dev

# Construir para producción
npm run build

# Iniciar servidor de producción
npm run start
```

### Base de Datos
```bash
# Generar cliente Prisma
npx prisma generate

# Ver base de datos en Prisma Studio
npx prisma studio

# Aplicar migraciones
npx prisma db push

# Resetear base de datos y aplicar seed
npx prisma migrate reset
```

### Datos de Prueba
```bash
# Poblar base de datos con datos de prueba
npm run db:seed
```

## 13. Estructura del Proyecto

```
rossi-inventory/
├── prisma/
│   ├── schema.prisma     # Definición del schema de base de datos
│   └── seed.ts           # Datos de prueba
├── src/
│   ├── app/              # Páginas y layout de la aplicación
│   ├── components/       # Componentes reutilizables
│   ├── lib/              # Utilidades y funciones auxiliares
│   └── pages/api/        # Endpoints de la API
├── .env.local            # Variables de entorno (no incluido en el repo)
└── package.json          # Dependencias y scripts
```

## 14. Personalización Adicional

### Agregar Nuevos Módulos
1. Crear nuevas rutas en `src/app/`
2. Implementar endpoints en `src/pages/api/`
3. Crear componentes en `src/components/`
4. Actualizar schema de Prisma si es necesario
5. Ejecutar `npx prisma generate` y `npx prisma db push`

### Modificar Configuración
- Cambiar colores y temas en `tailwind.config.ts`
- Modificar estilos globales en `src/app/globals.css`
- Actualizar configuración de NextAuth en `src/pages/api/auth/[...nextauth].ts`

## 15. Consideraciones de Seguridad

### En Producción
- Cambia las credenciales de prueba por credenciales seguras
- Usa variables de entorno seguras para producción
- Configura HTTPS
- Implementa copias de seguridad regulares de la base de datos

### En Desarrollo
- No commitees archivos `.env.local` al repositorio
- Usa credenciales de prueba seguras pero no críticas
- Mantén actualizadas las dependencias

## 16. Próximos Pasos

### Desarrollo Adicional
- Implementar reportes avanzados
- Agregar más funcionalidades de análisis
- Mejorar la experiencia de usuario con más validaciones

### Despliegue
- Configurar despliegue en plataforma cloud (Vercel, AWS, etc.)
- Configurar base de datos en producción
- Configurar variables de entorno de producción
- Realizar pruebas de carga y rendimiento

Esta guía debería permitirte ejecutar el Sistema de Inventario Rossi en un ambiente local con una base de datos funcional. Si encuentras algún problema durante la configuración, consulta la sección de solución de problemas o verifica que todos los pasos se hayan seguido correctamente.