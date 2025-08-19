# Sistema de Notificaciones - Rossi Inventory

## Descripción General

El sistema de notificaciones implementado en Rossi Inventory permite a los usuarios recibir alertas automáticas y manuales sobre eventos importantes del sistema, como productos con bajo stock, lotes próximos a vencer, y pagos pendientes.

## Componentes Implementados

### 1. API de Notificaciones

#### Endpoints Disponibles

- `GET /api/notifications` - Obtener notificaciones del usuario
- `POST /api/notifications` - Crear una nueva notificación (solo admin)
- `GET /api/notifications/[id]` - Obtener una notificación específica
- `PUT /api/notifications/[id]` - Actualizar una notificación
- `DELETE /api/notifications/[id]` - Eliminar una notificación
- `POST /api/notifications/read-all` - Marcar todas las notificaciones como leídas
- `POST /api/notifications/check-alerts` - Ejecutar verificaciones de alertas manualmente
- `POST /api/cron/alerts` - Ejecutar tareas programadas de alertas
- `POST /api/cron/test` - Prueba de ejecución de tareas programadas

### 2. Frontend de Notificaciones

#### Página de Notificaciones (`/notifications`)

- Visualización de todas las notificaciones
- Filtros por tipo y estado
- Acciones para marcar como leídas
- Panel de notificaciones en el header
- Panel desplegable de notificaciones

### 3. Sistema de Alertas Automáticas

#### Alertas Implementadas

1. **Bajo Stock** - Cuando el stock de un producto cae por debajo del mínimo definido
2. **Próximo Vencimiento** - Cuando un lote está a punto de vencer (dentro de 30 días)
3. **Pago Pendiente** - Cuando una orden de compra tiene un pago pendiente (dentro de 7 días)

#### Mecanismo de Alertas

- **Alertas en Tiempo Real** - Se generan automáticamente al realizar movimientos de inventario
- **Alertas Programadas** - Se ejecutan cada hora y diariamente
- **Verificaciones Manuales** - Pueden ejecutarse desde la interfaz o API

### 4. Componentes Técnicos

#### Librerías Utilizadas

- `node-cron` - Para tareas programadas
- `@heroicons/react` - Iconos para la interfaz
- `react-hot-toast` - Notificaciones en la interfaz

#### Funciones Principales

- `createNotification()` - Crear notificaciones
- `checkLowStockAlerts()` - Verificar alertas de bajo stock
- `checkExpiringBatchAlerts()` - Verificar alertas de lotes próximos a vencer
- `checkPaymentDueAlerts()` - Verificar alertas de pagos pendientes
- `runScheduledAlertChecks()` - Ejecutar verificaciones programadas
- `initializeScheduledJobs()` - Inicializar tareas programadas

## Integración con el Sistema

### Movimientos de Inventario

Cuando se realiza un movimiento de inventario (entrada o salida), se verifica automáticamente si el producto tiene stock por debajo del mínimo y se crea una notificación si es necesario.

### Órdenes de Compra

Cuando se procesa una orden de compra, se verifica si hay pagos pendientes y se crea una notificación si es necesario.

### Lotes de Inventario

Cuando se crea o actualiza un lote de inventario, se verifica si está próximo a vencer y se crea una notificación si es necesario.

## Configuración

### Variables de Entorno Requeridas

- `CRON_AUTH_TOKEN` - Token para autenticar llamadas a endpoints de cron

### Configuración de Tareas Programadas

- **Cada hora**: Verificación de alertas de bajo stock y expiración
- **Cada día a las 1 AM**: Verificación de alertas diarias

## Uso

### Crear Notificación Manual

```bash
POST /api/notifications
{
  "type": "LOW_STOCK",
  "title": "Producto con bajo stock",
  "message": "El producto 'Producto A' tiene 5 unidades en stock",
  "userId": "user-id"
}
```

### Verificar Alertas Manualmente

```bash
POST /api/notifications/check-alerts
```

### Ejecutar Tareas Programadas

```bash
POST /api/cron/alerts
```

## Consideraciones de Seguridad

- Solo usuarios con rol de ADMIN o SUPER_ADMIN pueden crear notificaciones
- Las tareas programadas requieren autenticación con token
- Las notificaciones se filtran por usuario para mantener la privacidad

## Próximos Mejoramientos

1. Implementar notificaciones push en tiempo real
2. Agregar configuración de preferencias de notificaciones por usuario
3. Mejorar el sistema de notificaciones para soportar múltiples canales
4. Agregar notificaciones por correo electrónico
5. Implementar sistema de notificaciones por SMS