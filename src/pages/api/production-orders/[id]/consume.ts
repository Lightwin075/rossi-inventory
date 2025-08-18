import { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { createAuditLog } from '@/lib/audit'
import { ProductionStatus } from '@prisma/client'

interface ConsumedItem {
  ingredient: {
    id: string;
    name: string;
    unit: string;
  };
  requiredQuantity: number;
  movement: any;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await requireAuth()
    const { id } = req.query

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid production order ID' })
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', ['POST'])
      return res.status(405).end(`Method ${req.method} Not Allowed`)
    }

    // Get production order with recipe and product
    const order = await prisma.productionOrder.findUnique({
      where: { id },
      include: {
        product: true,
        employee: true
      }
    })

    if (!order) {
      return res.status(404).json({ error: 'Production order not found' })
    }

    // Check if order is in progress
    if (order.status !== 'IN_PROGRESS') {
      return res.status(400).json({ error: 'Order must be in progress to consume materials' })
    }

    // Get recipe for the product
    const recipe = await prisma.recipe.findUnique({
      where: { productId: order.productId },
      include: {
        items: {
          include: {
            ingredient: true
          }
        }
      }
    })

    if (!recipe) {
      return res.status(400).json({ error: 'No recipe found for this product' })
    }

    // Get target warehouse (if specified)
    const targetWarehouseId = order.targetWarehouseId

    // Calculate required quantities based on produced quantity
    const producedQuantity = Number(order.producedQuantity) || 0
    const targetQuantity = Number(order.targetQuantity)
    
    if (producedQuantity <= 0) {
      return res.status(400).json({ error: 'No quantity produced yet' })
    }

    // Calculate consumption ratio
    const consumptionRatio = producedQuantity / targetQuantity

    // Validate and consume ingredients
    const consumedItems: ConsumedItem[] = []
    for (const item of recipe.items) {
      const requiredQuantity = Number(item.quantity) * consumptionRatio
      
      // Find available inventory for this ingredient
      let availableQuantity = 0
      let batchId: string | null = null
      let warehouseId: string | null = null
      
      if (item.ingredient.storageType === 'BATCH') {
        // For batch products, find a batch with sufficient quantity
        const batch = await prisma.batch.findFirst({
          where: {
            productId: item.ingredientId,
            currentQuantity: {
              gte: requiredQuantity
            },
            warehouseId: targetWarehouseId || undefined
          },
          orderBy: {
            expiryDate: 'asc' // Use oldest first
          }
        })
        
        if (!batch) {
          return res.status(400).json({ 
            error: `Insufficient quantity of ${item.ingredient.name} in batches` 
          })
        }
        
        availableQuantity = Number(batch.currentQuantity)
        batchId = batch.id
        warehouseId = batch.warehouseId
        
        // Update batch quantity
        await prisma.batch.update({
          where: { id: batchId },
          data: {
            currentQuantity: {
              decrement: requiredQuantity
            }
          }
        })
      } else {
        // For bulk products, check total available quantity
        const movements = await prisma.inventoryMovement.aggregate({
          where: {
            productId: item.ingredientId,
            warehouseId: targetWarehouseId || undefined
          },
          _sum: {
            quantity: true
          }
        })
        
        availableQuantity = Number(movements._sum.quantity) || 0
        
        if (availableQuantity < requiredQuantity) {
          return res.status(400).json({ 
            error: `Insufficient quantity of ${item.ingredient.name} in inventory` 
          })
        }
        
        // Get warehouse ID from latest movement
        const latestMovement = await prisma.inventoryMovement.findFirst({
          where: {
            productId: item.ingredientId,
            warehouseId: targetWarehouseId || undefined
          },
          orderBy: {
            createdAt: 'desc'
          }
        })
        
        warehouseId = latestMovement?.warehouseId || null
      }
      
      // Create inventory movement for consumption
      const movement = await prisma.inventoryMovement.create({
        data: {
          type: 'OUT',
          productId: item.ingredientId,
          warehouseId: warehouseId || '',
          batchId: batchId || undefined,
          quantity: requiredQuantity,
          description: `Consumed for production order #${order.orderNumber}`,
          employeeId: order.employeeId,
          userId: user.id
        },
        include: {
          product: true,
          warehouse: true,
          batch: true
        }
      })
      
      consumedItems.push({
        ingredient: {
          id: item.ingredient.id,
          name: item.ingredient.name,
          unit: item.ingredient.unit
        },
        requiredQuantity,
        movement
      })
    }

    // Create audit log
    await createAuditLog({
      userId: user.id,
      action: 'CONSUME',
      tableName: 'production_orders',
      recordId: id,
      newValues: { consumedItems, orderId: id },
      ipAddress: req.socket.remoteAddress,
      userAgent: req.headers['user-agent']
    })

    return res.status(200).json({
      message: 'Materials consumed successfully',
      consumedItems
    })
  } catch (error) {
    console.error('Production Order Consume API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}