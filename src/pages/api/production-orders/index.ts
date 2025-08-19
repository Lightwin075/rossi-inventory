import { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { createAuditLog } from '@/lib/audit'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await requireAuth()
    
    if (req.method === 'GET') {
      // Get production orders with optional filtering
      const { page = '1', limit = '10', status, productId } = req.query
      const skip = (parseInt(page as string) - 1) * parseInt(limit as string)
      
      const where: any = {}
      
      if (status) {
        where.status = status
      }
      
      if (productId) {
        where.productId = productId
      }
      
      const [productionOrders, total] = await Promise.all([
        prisma.productionOrder.findMany({
          where,
          skip,
          take: parseInt(limit as string),
          orderBy: { createdAt: 'desc' },
          include: {
            product: {
              select: {
                name: true
              }
            },
            employee: {
              select: {
                firstName: true,
                lastName: true
              }
            },
            user: {
              select: {
                firstName: true,
                lastName: true
              }
            }
          }
        }),
        prisma.productionOrder.count({ where })
      ])
      
      return res.status(200).json({
        productionOrders,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string))
        }
      })
    }
    
    if (req.method === 'POST') {
      // Create a new production order
      const { productId, targetQuantity, plannedFinishDate, employeeId, notes } = req.body
      
      // Validations
      if (!productId || !targetQuantity || !plannedFinishDate || !employeeId) {
        return res.status(400).json({ error: 'Product, target quantity, planned finish date and employee are required' })
      }
      
      // Check if product exists
      const product = await prisma.product.findUnique({
        where: { id: productId }
      })
      
      if (!product) {
        return res.status(404).json({ error: 'Product not found' })
      }
      
      // Check if employee exists
      const employee = await prisma.employee.findUnique({
        where: { id: employeeId }
      })
      
      if (!employee) {
        return res.status(404).json({ error: 'Employee not found' })
      }
      
      // Create the production order
      const productionOrder = await prisma.productionOrder.create({
        data: {
          orderNumber: await getNextOrderNumber(),
          productId,
          targetQuantity: parseFloat(targetQuantity),
          plannedFinishDate: new Date(plannedFinishDate),
          employeeId,
          userId: user.id,
          notes: notes || null
        },
        include: {
          product: {
            select: {
              name: true
            }
          },
          employee: {
            select: {
              firstName: true,
              lastName: true
            }
          },
          user: {
            select: {
              firstName: true,
              lastName: true
            }
          }
        }
      })
      
      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'CREATE',
        tableName: 'production_orders',
        recordId: productionOrder.id,
        newValues: productionOrder,
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(201).json(productionOrder)
    }
    
    res.setHeader('Allow', ['GET', 'POST'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  } catch (error) {
    console.error('Production Orders API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

// Helper function to get next order number
async function getNextOrderNumber() {
  const lastOrder = await prisma.productionOrder.findFirst({
    orderBy: { orderNumber: 'desc' }
  })
  
  return lastOrder ? lastOrder.orderNumber + 1 : 1
}