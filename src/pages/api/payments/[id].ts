import { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { createAuditLog } from '@/lib/audit'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await requireAuth()
    const { id } = req.query
    
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Payment ID is required' })
    }
    
    // Check if payment exists
    const payment = await prisma.payment.findUnique({
      where: { id },
      include: {
        purchaseOrder: {
          select: {
            id: true,
            orderNumber: true,
            total: true,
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
    
    if (!payment) {
      return res.status(404).json({ error: 'Payment not found' })
    }
    
    if (req.method === 'GET') {
      return res.status(200).json(payment)
    }
    
    if (req.method === 'PUT') {
      // Update payment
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
      
      // Update the payment
      const updatedPayment = await prisma.payment.update({
        where: { id },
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
              id: true,
              orderNumber: true,
              total: true,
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
        action: 'UPDATE',
        tableName: 'payments',
        recordId: id,
        oldValues: payment,
        newValues: updatedPayment,
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(200).json(updatedPayment)
    }
    
    if (req.method === 'DELETE') {
      // Delete payment
      const purchaseOrderId = payment.purchaseOrderId
      
      await prisma.payment.delete({
        where: { id }
      })
      
      // Update purchase order payment status if needed
      const payments = await prisma.payment.findMany({
        where: { purchaseOrderId }
      })
      
      const totalPaid = payments.reduce((sum, p) => sum + parseFloat(p.amount.toString()), 0)
      
      const purchaseOrder = await prisma.purchaseOrder.findUnique({
        where: { id: purchaseOrderId }
      })
      
      if (purchaseOrder && totalPaid < parseFloat(purchaseOrder.total.toString())) {
        await prisma.purchaseOrder.update({
          where: { id: purchaseOrderId },
          data: { paymentStatus: 'UNPAID' }
        })
      }
      
      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'DELETE',
        tableName: 'payments',
        recordId: id,
        oldValues: payment,
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(204).end()
    }
    
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  } catch (error) {
    console.error('Payment API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}