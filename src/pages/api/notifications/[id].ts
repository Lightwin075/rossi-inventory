import { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { createAuditLog } from '@/lib/audit'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await requireAuth()
    const { id } = req.query
    
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Notification ID is required' })
    }
    
    // Check if notification exists and user has access
    const notification = await prisma.notification.findFirst({
      where: {
        id,
        OR: [
          { userId: user.id },
          { userId: null } // Global notifications
        ]
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    })
    
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' })
    }
    
    if (req.method === 'GET') {
      return res.status(200).json(notification)
    }
    
    if (req.method === 'PUT') {
      // Update notification (mark as read, etc.)
      const { isRead } = req.body
      
      const updatedNotification = await prisma.notification.update({
        where: { id },
        data: {
          isRead: isRead !== undefined ? isRead : notification.isRead
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      })
      
      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'UPDATE',
        tableName: 'notifications',
        recordId: id,
        oldValues: notification,
        newValues: updatedNotification,
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(200).json(updatedNotification)
    }
    
    if (req.method === 'DELETE') {
      // Delete notification (admin only for global, owner for personal)
      if (notification.userId === null && user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Insufficient permissions to delete global notification' })
      }
      
      if (notification.userId !== user.id && notification.userId !== null) {
        return res.status(403).json({ error: 'Insufficient permissions to delete this notification' })
      }
      
      await prisma.notification.delete({
        where: { id }
      })
      
      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'DELETE',
        tableName: 'notifications',
        recordId: id,
        oldValues: notification,
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(204).end()
    }
    
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  } catch (error) {
    console.error('Notification API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}