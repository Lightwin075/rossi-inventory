import { prisma } from '@/lib/db';
import { 
  createLowStockNotification, 
  createExpiringBatchNotification, 
  createPaymentDueNotification 
} from '@/lib/notifications';

/**
 * Check for low stock products and create notifications
 */
export async function checkLowStockAlerts() {
  try {
    // Get products with stock below minimum
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        minStock: { not: null },
        storageType: 'BATCH' // For batch products, we'll check batch quantities
      },
      include: {
        batches: {
          where: {
            currentQuantity: { gt: 0 }
          }
        }
      }
    });

    // For bulk products, we'll need to calculate stock from movements
    const bulkProducts = await prisma.product.findMany({
      where: {
        isActive: true,
        minStock: { not: null },
        storageType: 'BULK'
      }
    });

    // Check batch products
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

    // Check bulk products (simplified - in a real system you'd need to calculate from movements)
    for (const product of bulkProducts) {
      // This is a placeholder - in a real system you'd calculate actual stock
      // For now, we'll skip bulk products in this check
      console.log(`Skipping bulk product ${product.name} in low stock check`);
    }

    console.log('Low stock alerts check completed');
  } catch (error) {
    console.error('Error checking low stock alerts:', error);
  }
}

/**
 * Check for expiring batches and create notifications
 */
export async function checkExpiringBatchAlerts() {
  try {
    // Get batches expiring in the next 30 days
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const expiringBatches = await prisma.batch.findMany({
      where: {
        expiryDate: {
          lte: thirtyDaysFromNow,
          gte: new Date() // Not already expired
        }
      },
      include: {
        product: true
      }
    });

    for (const batch of expiringBatches) {
      if (batch.expiryDate) {
        await createExpiringBatchNotification(
          batch.id,
          batch.product.name,
          batch.expiryDate
        );
      }
    }

    console.log('Expiring batch alerts check completed');
  } catch (error) {
    console.error('Error checking expiring batch alerts:', error);
  }
}

/**
 * Check for payment due dates and create notifications
 */
export async function checkPaymentDueAlerts() {
  try {
    // Get purchase orders with payment due in the next 7 days
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);

    const orders = await prisma.purchaseOrder.findMany({
      where: {
        paymentStatus: 'UNPAID',
        paymentDate: {
          lte: sevenDaysFromNow,
          gte: new Date() // Not already due
        }
      }
    });

    for (const order of orders) {
      if (order.paymentDate) {
        await createPaymentDueNotification(
          order.id,
          order.orderNumber,
          order.paymentDate
        );
      }
    }

    console.log('Payment due alerts check completed');
  } catch (error) {
    console.error('Error checking payment due alerts:', error);
  }
}

/**
 * Run all alert checks
 */
export async function runAllAlertChecks() {
  console.log('Running all alert checks...');
  
  await checkLowStockAlerts();
  await checkExpiringBatchAlerts();
  await checkPaymentDueAlerts();
  
  console.log('All alert checks completed');
}