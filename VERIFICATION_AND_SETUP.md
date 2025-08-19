# Verificación de Instalación y Configuración Local - Sistema de Inventario Rossi

## 1. Verificación de Node.js

### 1.1. Comprobar si Node.js está instalado

Abre una terminal o línea de comandos y ejecuta:

```bash
node --version
```

Si Node.js está instalado correctamente, verás algo como:
```
v18.17.0
```

### 1.2. Comprobar si npm está instalado

Ejecuta en la terminal:

```bash
npm --version
```

Si npm está instalado correctamente, verás algo como:
```
9.6.7
```

### 1.3. Si Node.js no está instalado

#### En Windows:
1. Visita https://nodejs.org/
2. Descarga la versión LTS (recomendada)
3. Ejecuta el instalador y sigue las instrucciones
4. Reinicia tu terminal y verifica la instalación

#### En macOS:
1. Usando Homebrew:
   ```bash
   brew install node
   ```

2. O visita https://nodejs.org/ y descarga la versión LTS

#### En Linux (Ubuntu/Debian):
```bash
sudo apt update
sudo apt install nodejs npm
```

## 2. Verificación de PostgreSQL

### 2.1. Comprobar si PostgreSQL está instalado

Ejecuta en la terminal:

```bash
psql --version
```

Si PostgreSQL está instalado correctamente, verás algo como:
```
psql (PostgreSQL) 15.3
```

### 2.2. Comprobar si el servicio de PostgreSQL está corriendo

#### En Windows:
1. Abre el "Services" (services.msc)
2. Busca "postgresql"
3. Verifica que el servicio esté en estado "Running"

#### En macOS:
```bash
brew services list | grep postgresql
```

#### En Linux:
```bash
sudo systemctl status postgresql
```

### 2.3. Si PostgreSQL no está instalado

#### En Windows:
1. Visita https://www.postgresql.org/download/
2. Descarga el instalador para Windows
3. Ejecuta el instalador y sigue las instrucciones
4. Durante la instalación, se te pedirá crear una contraseña para el usuario "postgres"

#### En macOS:
```bash
brew install postgresql
brew services start postgresql
```

#### En Linux (Ubuntu/Debian):
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

## 3. Configuración Inicial de PostgreSQL

### 3.1. Acceder a PostgreSQL

#### En Windows/macOS/Linux:
```bash
sudo -u postgres psql
```

O en Windows, si instalaste con el instalador de EnterpriseDB:
```bash
psql -U postgres
```

### 3.2. Crear base de datos para el sistema

Dentro de la consola de PostgreSQL:

```sql
CREATE DATABASE rossi_inventory;
CREATE USER rossi_user WITH ENCRYPTED PASSWORD 'rossi_password';
GRANT ALL PRIVILEGES ON DATABASE rossi_inventory TO rossi_user;
\q
```

## 4. Configuración del Proyecto

### 4.1. Clonar el Repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd rossi-inventory
```

### 4.2. Instalar Dependencias

```bash
npm install
```

### 4.3. Configurar Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto con el siguiente contenido:

```env
# Database
DATABASE_URL="postgresql://rossi_user:rossi_password@localhost:5432/rossi_inventory"

# NextAuth
NEXTAUTH_SECRET="tu_secreto_aqui_generado_con_openssl_rand_base64_32"
NEXTAUTH_URL="http://localhost:3000"

# Email (para nodemailer)
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=tu-email@gmail.com
EMAIL_SERVER_PASSWORD=tu-contraseña-de-app
EMAIL_FROM=tu-email@gmail.com
```

### 4.4. Generar Cliente Prisma

```bash
npx prisma generate
```

### 4.5. Aplicar Migraciones

```bash
npx prisma db push
```

### 4.6. Poblar la Base de Datos

```bash
npm run db:seed
```

## 5. Iniciar el Sistema

### 5.1. Iniciar el Servidor de Desarrollo

```bash
npm run dev
```

### 5.2. Acceder al Sistema

Abre tu navegador en:
```
http://localhost:3000
```

### 5.3. Acceder a Prisma Studio (Opcional)

Para ver la base de datos en una interfaz gráfica:
```bash
npx prisma studio
```

Luego accede a:
```
http://localhost:5555
```

## 6. Credenciales de Prueba

### Usuarios de Prueba
| Usuario | Email | Contraseña | Rol |
|---------|-------|------------|-----|
| Admin Principal | `admin@rossi.com` | `admin123` | Super Admin |
| Usuario Almacén | `almacen@rossi.com` | `admin123` | Warehouse |

## 7. Verificación del Funcionamiento

### 7.1. Verificar Páginas Principales
1. Dashboard principal
2. Catálogos (proveedores, productos, etc.)
3. Órdenes de compra
4. Inventario
5. Módulos recién implementados:
   - Pagos
   - Notificaciones
   - Producción
   - Usuarios
   - Recetas
   - Ingreso masivo de inventario

### 7.2. Verificar API Endpoints
Puedes usar herramientas como Postman o curl para verificar los endpoints:
- `GET http://localhost:3000/api/products`
- `GET http://localhost:3000/api/suppliers`
- `GET http://localhost:3000/api/notifications`

### 7.3. Verificar Base de Datos
Usa Prisma Studio o pgAdmin para verificar que las tablas y datos se han creado correctamente.

## 8. Solución de Problemas Comunes

### 8.1. Error de Conexión a la Base de Datos
- Verifica que PostgreSQL esté corriendo
- Confirma que los datos de conexión en `.env.local` sean correctos
- Asegúrate de que la base de datos `rossi_inventory` exista y el usuario tenga permisos

### 8.2. Error de Dependencias
- Ejecuta `npm install` nuevamente
- Verifica que tengas la versión correcta de Node.js (18 o superior)

### 8.3. Error de Migraciones
- Ejecuta `npx prisma db push` para aplicar cambios al schema
- Si hay conflictos, puedes resetear la base de datos con:
  ```bash
  npx prisma migrate reset
  ```

### 8.4. Error de Autenticación
- Verifica que `NEXTAUTH_SECRET` esté configurado correctamente
- Confirma que `NEXTAUTH_URL` sea `http://localhost:3000`

## 9. Comandos de Verificación

### Verificar Node.js y npm
```bash
node --version
npm --version
```

### Verificar PostgreSQL
```bash
psql --version
```

### Verificar estado del servicio PostgreSQL (Linux/macOS)
```bash
sudo systemctl status postgresql
```

### Verificar instalación del proyecto
```bash
npm run dev
```

## 10. Pasos Resumidos para Ejecutar el Sistema

1. **Verificar instalaciones:**
   ```bash
   node --version
   npm --version
   psql --version
   ```

2. **Iniciar servicios:**
   - Iniciar PostgreSQL (si no está corriendo)
   - Verificar que el servicio esté activo

3. **Configurar base de datos:**
   ```bash
   sudo -u postgres psql
   CREATE DATABASE rossi_inventory;
   CREATE USER rossi_user WITH ENCRYPTED PASSWORD 'rossi_password';
   GRANT ALL PRIVILEGES ON DATABASE rossi_inventory TO rossi_user;
   \q
   ```

4. **Configurar proyecto:**
   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd rossi-inventory
   npm install
   ```

5. **Crear archivo `.env.local`** con las credenciales de la base de datos

6. **Generar cliente Prisma y aplicar migraciones:**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

7. **Poblar base de datos:**
   ```bash
   npm run db:seed
   ```

8. **Iniciar servidor:**
   ```bash
   npm run dev
   ```

9. **Acceder al sistema en:**
   ```
   http://localhost:3000
   ```

Esta guía te permitirá verificar que tanto Node.js como PostgreSQL están instalados correctamente y ejecutar una versión local del Sistema de Inventario Rossi con todas sus funcionalidades.