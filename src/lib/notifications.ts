import { prisma } from '@/lib/db';
import { NotificationType } from '@prisma/client';

/**
 * Create a new notification
 * @param userId - User ID (optional for global notifications)
 * @param type - Notification type
 * @param title - Notification title
 * @param message - Notification message
 * @param relatedId - Related entity ID (optional)
 * @param relatedType - Related entity type (optional)
 */
export async function createNotification(
  type: NotificationType,
  title: string,
  message: string,
  userId?: string,
  relatedId?: string,
  relatedType?: string
) {
  try {
    const notification = await prisma.notification.create({
      data: {
        type,
        title,
        message,
        userId: userId || null,
        relatedId: relatedId || null,
        relatedType: relatedType || null
      }
    });
    
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
}

/**
 * Create a low stock notification
 * @param productId - Product ID
 * @param productName - Product name
 * @param currentStock - Current stock level
 * @param minStock - Minimum stock level
 */
export async function createLowStockNotification(
  productId: string,
  productName: string,
  currentStock: number,
  minStock: number
) {
  const title = `Stock bajo: ${productName}`;
  const message = `El producto ${productName} tiene ${currentStock} unidades en stock, por debajo del mínimo de ${minStock}.`;
  
  return createNotification(
    NotificationType.LOW_STOCK,
    title,
    message,
    undefined, // Global notification
    productId,
    'Product'
  );
}

/**
 * Create an expiring batch notification
 * @param batchId - Batch ID
 * @param productName - Product name
 * @param expiryDate - Expiry date
 */
export async function createExpiringBatchNotification(
  batchId: string,
  productName: string,
  expiryDate: Date
) {
  const title = `Lote próximo a vencer: ${productName}`;
  const message = `El lote del producto ${productName} vence el ${expiryDate.toLocaleDateString('es-ES')}.`;
  
  return createNotification(
    NotificationType.EXPIRING,
    title,
    message,
    undefined, // Global notification
    batchId,
    'Batch'
  );
}

/**
 * Create a payment due notification
 * @param orderId - Order ID
 * @param orderNumber - Order number
 * @param paymentDate - Payment due date
 */
export async function createPaymentDueNotification(
  orderId: string,
  orderNumber: number,
  paymentDate: Date
) {
  const title = `Pago pendiente: Orden #${orderNumber}`;
  const message = `La orden de compra #${orderNumber} tiene un pago pendiente con fecha de vencimiento ${paymentDate.toLocaleDateString('es-ES')}.`;
  
  return createNotification(
    NotificationType.PAYMENT_DUE,
    title,
    message,
    undefined, // Global notification
    orderId,
    'PurchaseOrder'
  );
}

/**
 * Get unread notifications count for a user
 * @param userId - User ID
 */
export async function getUnreadNotificationsCount(userId: string) {
  try {
    const count = await prisma.notification.count({
      where: {
        OR: [
          { userId },
          { userId: null } // Global notifications
        ],
        isRead: false
      }
    });
    
    return count;
  } catch (error) {
    console.error('Error getting unread notifications count:', error);
    return 0;
  }
}

/**
 * Mark notification as read
 * @param notificationId - Notification ID
 */
export async function markNotificationAsRead(notificationId: string) {
  try {
    const notification = await prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true }
    });
    
    return notification;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
}

/**
 * Mark all notifications as read for a user
 * @param userId - User ID
 * @param type - Notification type (optional)
 */
export async function markAllNotificationsAsRead(userId: string, type?: NotificationType) {
  try {
    const where: any = {
      OR: [
        { userId },
        { userId: null } // Global notifications
      ],
      isRead: false
    };
    
    if (type) {
      where.type = type;
    }
    
    const notifications = await prisma.notification.findMany({
      where
    });
    
    await prisma.notification.updateMany({
      where,
      data: { isRead: true }
    });
    
    return notifications.length;
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    throw error;
  }
}