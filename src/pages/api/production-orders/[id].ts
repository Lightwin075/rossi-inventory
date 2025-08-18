import { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { createAuditLog } from '@/lib/audit'
import { ProductionStatus } from '@prisma/client'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await requireAuth()
    const { id } = req.query
    
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Production order ID is required' })
    }
    
    // Check if production order exists
    const productionOrder = await prisma.productionOrder.findUnique({
      where: { id },
      include: {
        product: {
          select: {
            id: true,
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
    
    if (!productionOrder) {
      return res.status(404).json({ error: 'Production order not found' })
    }
    
    if (req.method === 'GET') {
      return res.status(200).json(productionOrder)
    }
    
    if (req.method === 'PUT') {
      // Update production order
      const { productId, targetQuantity, plannedFinishDate, employeeId, notes, finalNotes } = req.body
      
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
      
      // Update the production order
      const updatedProductionOrder = await prisma.productionOrder.update({
        where: { id },
        data: {
          productId,
          targetQuantity: parseFloat(targetQuantity),
          plannedFinishDate: new Date(plannedFinishDate),
          employeeId,
          notes: notes || null,
          finalNotes: finalNotes || null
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
        action: 'UPDATE',
        tableName: 'production_orders',
        recordId: id,
        oldValues: productionOrder,
        newValues: updatedProductionOrder,
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(200).json(updatedProductionOrder)
    }
    
    if (req.method === 'DELETE') {
      // Delete production order (only if in PRE_PRODUCTION status)
      if (productionOrder.status !== 'PRE_PRODUCTION') {
        return res.status(400).json({ error: 'Cannot delete production order that is in progress or finished' })
      }
      
      await prisma.productionOrder.delete({
        where: { id }
      })
      
      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'DELETE',
        tableName: 'production_orders',
        recordId: id,
        oldValues: productionOrder,
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(204).end()
    }
    
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  } catch (error) {
    console.error('Production Order API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}