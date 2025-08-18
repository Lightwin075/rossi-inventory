import { prisma } from '@/lib/db';
import { 
  createLowStockNotification, 
  createExpiringBatchNotification, 
  createPaymentDueNotification 
} from '@/lib/notifications';

/**
 * Check and create low stock alert when inventory is updated
 * @param productId - Product ID
 */
export async function checkAndCreateLowStockAlert(productId: string) {
  try {
    // Get product with current stock
    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        batches: {
          where: {
            currentQuantity: { gt: 0 }
          }
        }
      }
    });

    if (!product || !product.minStock) {
      return;
    }

    // Calculate current stock
    const totalStock = product.batches.reduce((sum, batch) => sum + Number(batch.currentQuantity), 0);
    
    // Check if stock is below minimum
    if (totalStock < Number(product.minStock)) {
      await createLowStockNotification(
        product.id,
        product.name,
        totalStock,
        Number(product.minStock)
      );
    }
  } catch (error) {
    console.error('Error checking low stock alert:', error);
  }
}

/**
 * Check and create expiring batch alert when batch is created or updated
 * @param batchId - Batch ID
 */
export async function checkAndCreateExpiringBatchAlert(batchId: string) {
  try {
    // Get batch with product info
    const batch = await prisma.batch.findUnique({
      where: { id: batchId },
      include: { product: true }
    });

    if (!batch || !batch.expiryDate) {
      return;
    }

    // Check if batch expires in the next 30 days
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    
    if (batch.expiryDate <= thirtyDaysFromNow && batch.expiryDate >= new Date()) {
      await createExpiringBatchNotification(
        batch.id,
        batch.product.name,
        batch.expiryDate
      );
    }
  } catch (error) {
    console.error('Error checking expiring batch alert:', error);
  }
}

/**
 * Check and create payment due alert when purchase order is created or updated
 * @param orderId - Order ID
 */
export async function checkAndCreatePaymentDueAlert(orderId: string) {
  try {
    // Get order
    const order = await prisma.purchaseOrder.findUnique({
      where: { id: orderId }
    });

    if (!order || !order.paymentDate || order.paymentStatus !== 'UNPAID') {
      return;
    }

    // Check if payment is due in the next 7 days
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
    
    if (order.paymentDate <= sevenDaysFromNow && order.paymentDate >= new Date()) {
      await createPaymentDueNotification(
        order.id,
        order.orderNumber,
        order.paymentDate
      );
    }
  } catch (error) {
    console.error('Error checking payment due alert:', error);
  }
}

/**
 * Check all products for low stock alerts (called after inventory operations)
 */
export async function checkAllProductsForLowStockAlerts() {
  try {
    // Get all products with minimum stock defined
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        minStock: { not: null }
      },
      include: {
        batches: {
          where: {
            currentQuantity: { gt: 0 }
          }
        }
      }
    });

    // Check each product
    for (const product of products) {
      const totalStock = product.batches.reduce((sum, batch) => sum + Number(batch.currentQuantity), 0);
      
      if (product.minStock && totalStock < Number(product.minStock)) {
        await createLowStockNotification(
          product.id,
          product.name,
          totalStock,
          Number(product.minStock)
        );
      }
    }
  } catch (error) {
    console.error('Error checking all products for low stock alerts:', error);
  }
}