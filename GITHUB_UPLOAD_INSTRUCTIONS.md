# Instrucciones para Subir el Proyecto a GitHub

## Paso 1: Crear un Nuevo Repositorio en GitHub

1. Inicia sesión en tu cuenta de GitHub
2. Haz clic en el botón "New" (Nuevo) en la esquina superior derecha
3. Ingresa un nombre para tu repositorio (por ejemplo, "rossi-inventory")
4. (Opcional) Agrega una descripción
5. Elige si quieres que sea público o privado
6. No inicialices el repositorio con un README, .gitignore o licencia
7. Haz clic en "Create repository"

## Paso 2: Conectar tu Repositorio Local con GitHub

Después de crear el repositorio en GitHub, verás instrucciones. Necesitarás la URL de tu repositorio, que se parece a:
`https://github.com/tu-usuario/nombre-del-repositorio.git`

En tu terminal, ejecuta estos comandos:

```bash
# Agrega el origen remoto (reemplaza la URL con la de tu repositorio)
git remote add origin https://github.com/tu-usuario/nombre-del-repositorio.git

# Verifica que se haya agregado correctamente
git remote -v
```

## Paso 3: Subir el Código a GitHub

Ahora puedes subir tu código a GitHub:

```bash
# Sube la rama principal (master) y establece el upstream
git push -u origin master
```

Esto subirá todos los archivos a tu repositorio de GitHub.

## Paso 4: Verificar en GitHub

1. Visita tu repositorio en GitHub
2. Verifica que todos los archivos se hayan subido correctamente
3. Asegúrate de que la estructura del proyecto se vea como esperabas

## Problemas Comunes y Soluciones

### Error de Autenticación
Si recibes un error de autenticación:
1. Usa un token de acceso personal en lugar de tu contraseña
2. Configura Git para almacenar tus credenciales:
   ```bash
   git config --global credential.helper store
   ```

### Problemas de Tamaño
Si el repositorio es muy grande:
1. Verifica el tamaño con `git count-objects -vH`
2. Considera eliminar archivos grandes innecesarios antes de subir

## Siguientes Pasos

Una vez que tu código esté en GitHub:
1. Puedes configurar despliegue automático con Railway
2. Puedes colaborar con otros desarrolladores
3. Puedes hacer seguimiento de cambios y versiones

¡Tu proyecto ahora está disponible en GitHub y listo para ser desplegado en Railway!