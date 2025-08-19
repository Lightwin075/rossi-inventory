import { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { createAuditLog } from '@/lib/audit'
import { NotificationType } from '@prisma/client'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await requireAuth()
    
    if (req.method === 'GET') {
      // Get notifications for the user
      const { page = '1', limit = '10', isRead, type } = req.query
      const skip = (parseInt(page as string) - 1) * parseInt(limit as string)
      
      const where: any = {
        OR: [
          { userId: user.id },
          { userId: null } // Global notifications
        ]
      }
      
      if (isRead !== undefined) {
        where.isRead = isRead === 'true'
      }
      
      if (type) {
        where.type = type
      }
      
      const [notifications, total] = await Promise.all([
        prisma.notification.findMany({
          where,
          skip,
          take: parseInt(limit as string),
          orderBy: { createdAt: 'desc' },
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
        }),
        prisma.notification.count({ where })
      ])
      
      return res.status(200).json({
        notifications,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string))
        }
      })
    }
    
    if (req.method === 'POST') {
      // Create a new notification (admin only)
      if (user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Insufficient permissions' })
      }
      
      const { title, message, type, userId, relatedId, relatedType } = req.body
      
      // Validations
      if (!title || !message || !type) {
        return res.status(400).json({ error: 'Title, message and type are required' })
      }
      
      if (!Object.values(NotificationType).includes(type as NotificationType)) {
        return res.status(400).json({ error: 'Invalid notification type' })
      }
      
      const notification = await prisma.notification.create({
        data: {
          title,
          message,
          type: type as NotificationType,
          userId: userId || null,
          relatedId: relatedId || null,
          relatedType: relatedType || null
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
        action: 'CREATE',
        tableName: 'notifications',
        recordId: notification.id,
        newValues: notification,
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(201).json(notification)
    }
    
    res.setHeader('Allow', ['GET', 'POST'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  } catch (error) {
    console.error('Notifications API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}