import { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { createAuditLog } from '@/lib/audit'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await requireAuth()
    
    if (req.method === 'POST') {
      // Mark all notifications as read for the user
      const { type } = req.body
      
      const where: any = {
        OR: [
          { userId: user.id },
          { userId: null } // Global notifications
        ],
        isRead: false
      }
      
      if (type) {
        where.type = type
      }
      
      const notifications = await prisma.notification.findMany({
        where
      })
      
      // Update all matching notifications
      await prisma.notification.updateMany({
        where,
        data: {
          isRead: true
        }
      })
      
      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'UPDATE',
        tableName: 'notifications',
        recordId: 'bulk-update',
        newValues: { count: notifications.length, type, isRead: true },
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(200).json({ 
        message: `Marked ${notifications.length} notifications as read`,
        count: notifications.length
      })
    }
    
    res.setHeader('Allow', ['POST'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  } catch (error) {
    console.error('Notifications read-all API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}