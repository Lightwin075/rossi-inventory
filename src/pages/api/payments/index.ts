import { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { createAuditLog } from '@/lib/audit'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await requireAuth()
    
    if (req.method === 'GET') {
      // Get payments with optional filtering
      const { page = '1', limit = '10', purchaseOrderId, paymentTypeId } = req.query
      const skip = (parseInt(page as string) - 1) * parseInt(limit as string)
      
      const where: any = {}
      
      if (purchaseOrderId) {
        where.purchaseOrderId = purchaseOrderId
      }
      
      if (paymentTypeId) {
        where.paymentTypeId = paymentTypeId
      }
      
      const [payments, total] = await Promise.all([
        prisma.payment.findMany({
          where,
          skip,
          take: parseInt(limit as string),
          orderBy: { paymentDate: 'desc' },
          include: {
            purchaseOrder: {
              select: {
                orderNumber: true,
                supplier: {
                  select: {
                    name: true
                  }
                }
              }
            },
            paymentType: {
              select: {
                name: true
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
        prisma.payment.count({ where })
      ])
      
      return res.status(200).json({
        payments,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string))
        }
      })
    }
    
    if (req.method === 'POST') {
      // Create a new payment
      const { purchaseOrderId, amount, paymentDate, description, reference, paymentTypeId, receipt } = req.body
      
      // Validations
      if (!purchaseOrderId || !amount || !paymentDate || !paymentTypeId) {
        return res.status(400).json({ error: 'Purchase order, amount, payment date and payment type are required' })
      }
      
      // Check if purchase order exists
      const purchaseOrder = await prisma.purchaseOrder.findUnique({
        where: { id: purchaseOrderId }
      })
      
      if (!purchaseOrder) {
        return res.status(404).json({ error: 'Purchase order not found' })
      }
      
      // Create the payment
      const payment = await prisma.payment.create({
        data: {
          purchaseOrderId,
          amount: parseFloat(amount),
          paymentDate: new Date(paymentDate),
          description: description || null,
          reference: reference || null,
          paymentTypeId,
          receipt: receipt || null,
          userId: user.id
        },
        include: {
          purchaseOrder: {
            select: {
              orderNumber: true,
              supplier: {
                select: {
                  name: true
                }
              }
            }
          },
          paymentType: {
            select: {
              name: true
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
      
      // Update purchase order payment status if fully paid
      const payments = await prisma.payment.findMany({
        where: { purchaseOrderId }
      })
      
      const totalPaid = payments.reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0)
      
      if (totalPaid >= parseFloat(purchaseOrder.total.toString())) {
        await prisma.purchaseOrder.update({
          where: { id: purchaseOrderId },
          data: { paymentStatus: 'PAID' }
        })
      }
      
      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'CREATE',
        tableName: 'payments',
        recordId: payment.id,
        newValues: payment,
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(201).json(payment)
    }
    
    res.setHeader('Allow', ['GET', 'POST'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  } catch (error) {
    console.error('Payments API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}