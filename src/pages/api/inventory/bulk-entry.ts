import { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { createAuditLog } from '@/lib/audit'
import { StorageType, MovementType } from '@prisma/client'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await requireAuth()
    
    if (req.method === 'POST') {
      // Bulk entry of inventory from purchase order
      const { purchaseOrderId, items } = req.body
      
      // Validations
      if (!purchaseOrderId || !items || !Array.isArray(items)) {
        return res.status(400).json({ error: 'Purchase order ID and items are required' })
      }
      
      // Check if purchase order exists
      const purchaseOrder = await prisma.purchaseOrder.findUnique({
        where: { id: purchaseOrderId },
        include: {
          items: {
            include: {
              product: true
            }
          }
        }
      })
      
      if (!purchaseOrder) {
        return res.status(404).json({ error: 'Purchase order not found' })
      }
      
      // Process each item
      const movements: any[] = []
      
      for (const item of items) {
        const { productId, quantity, unitCost, warehouseId, batchNumber, expiryDate, description } = item
        
        // Check if product exists
        const product = await prisma.product.findUnique({
          where: { id: productId }
        })
        
        if (!product) {
          return res.status(404).json({ error: `Product with ID ${productId} not found` })
        }
        
        // Check if warehouse exists
        const warehouse = await prisma.warehouse.findUnique({
          where: { id: warehouseId }
        })
        
        if (!warehouse) {
          return res.status(404).json({ error: `Warehouse with ID ${warehouseId} not found` })
        }
        
        // Create inventory movement
        const movement = await prisma.inventoryMovement.create({
          data: {
            type: MovementType.IN,
            productId,
            warehouseId,
            quantity: parseFloat(quantity),
            description: description || `Ingreso masivo desde orden de compra #${purchaseOrder.orderNumber}`,
            employeeId: user.id,
            userId: user.id
          }
        })
        
        movements.push(movement)
        
        // If product is stored in batches, create batch
        if (product.storageType === StorageType.BATCH) {
          const batch = await prisma.batch.create({
            data: {
              code: `${product.code}-${new Date().toISOString().slice(0, 10)}-${batchNumber || 1}`,
              productId,
              warehouseId,
              batchNumber: batchNumber || 1,
              initialQuantity: parseFloat(quantity),
              currentQuantity: parseFloat(quantity),
              creationDate: new Date(),
              expiryDate: expiryDate ? new Date(expiryDate) : null,
              description: description || null
            }
          })
          
          // Update movement with batch ID
          await prisma.inventoryMovement.update({
            where: { id: movement.id },
            data: { batchId: batch.id }
          })
        }
      }
      
      // Update purchase order status to RECEIVED
      await prisma.purchaseOrder.update({
        where: { id: purchaseOrderId },
        data: { status: 'RECEIVED' }
      })
      
      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'CREATE',
        tableName: 'inventory_movements',
        recordId: 'bulk-entry',
        newValues: { count: movements.length, purchaseOrderId },
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(201).json({ 
        message: `Successfully created ${movements.length} inventory movements`,
        movements 
      })
    }
    
    res.setHeader('Allow', ['POST'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  } catch (error) {
    console.error('Bulk Inventory Entry API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}