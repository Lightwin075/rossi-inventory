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
      where: { id }
    })
    
    if (!productionOrder) {
      return res.status(404).json({ error: 'Production order not found' })
    }
    
    if (req.method === 'PUT') {
      // Finish production order (only if in IN_PROGRESS status)
      if (productionOrder.status !== 'IN_PROGRESS') {
        return res.status(400).json({ error: 'Production order is not in progress' })
      }
      
      // Update the production order status
      const updatedProductionOrder = await prisma.productionOrder.update({
        where: { id },
        data: {
          status: 'FINISHED',
          actualFinishDate: new Date()
        }
      })
      
      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'UPDATE',
        tableName: 'production_orders',
        recordId: id,
        oldValues: { status: productionOrder.status },
        newValues: { status: updatedProductionOrder.status },
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(200).json(updatedProductionOrder)
    }
    
    res.setHeader('Allow', ['PUT'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  } catch (error) {
    console.error('Finish Production Order API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}