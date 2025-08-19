import { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { createAuditLog } from '@/lib/audit'
import { generatePurchaseOrderPDF } from '@/lib/pdf'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await requireAuth()
    const { id } = req.query

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Invalid purchase order ID' })
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', ['POST'])
      return res.status(405).end(`Method ${req.method} Not Allowed`)
    }

    // Get order with all required data
    const order = await prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        supplier: true,
        items: {
          include: {
            product: true
          }
        }
      }
    })

    if (!order) {
      return res.status(404).json({ error: 'Purchase order not found' })
    }

    // Only send WhatsApp for issued orders
    if (order.status !== 'ISSUED') {
      return res.status(400).json({ error: 'Order must be processed first' })
    }

    // Check if supplier has a phone number
    if (!order.supplier.phones || order.supplier.phones.length === 0) {
      return res.status(400).json({ error: 'Supplier does not have a phone number' })
    }

    const supplierPhone = order.supplier.phones[0];

    try {
      // Generate PDF
      const pdfBuffer = await generatePurchaseOrderPDF({
        orderNumber: order.orderNumber,
        supplier: {
          name: order.supplier.name,
          ruc: order.supplier.ruc,
          address: order.supplier.address || undefined,
          email: order.supplier.email,
          phone: supplierPhone
        },
        creationDate: order.creationDate,
        estimatedArrival: order.estimatedArrival,
        items: order.items.map(item => ({
          productName: item.product.name,
          quantity: Number(item.quantity),
          unit: item.product.unit,
          unitCost: Number(item.unitCost),
          subtotal: Number(item.subtotal)
        })),
        subtotal: Number(order.subtotal),
        taxRate: Number(order.taxRate),
        taxAmount: Number(order.taxAmount),
        total: Number(order.total)
      })

      // Save PDF to temporary file (in a real implementation, you might save to cloud storage)
      const fs = require('fs');
      const path = require('path');
      const tempDir = path.join(process.cwd(), 'tmp');
      
      // Create temp directory if it doesn't exist
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }
      
      const pdfPath = path.join(tempDir, `purchase-order-${order.orderNumber}.pdf`);
      fs.writeFileSync(pdfPath, pdfBuffer);

      // Here you would integrate with a WhatsApp API service
      // For now, we'll simulate the sending process
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // In a real implementation, you would do something like:
      /*
      const accountSid = process.env.TWILIO_ACCOUNT_SID
      const authToken = process.env.TWILIO_AUTH_TOKEN
      const client = require('twilio')(accountSid, authToken)
      
      const message = await client.messages.create({
        from: 'whatsapp:+14155238886', // Your WhatsApp number
        to: `whatsapp:${supplierPhone}`,
        body: `Hola ${order.supplier.name},\n\nAdjunto encontrará la orden de compra #${order.orderNumber}.\n\nSaludos cordiales.`,
        mediaUrl: `https://your-domain.com/tmp/purchase-order-${order.orderNumber}.pdf`
      })
      */
      
      // For simulation purposes, we'll return a success response
      const result = {
        sid: 'SMXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX',
        status: 'sent',
        dateCreated: new Date().toISOString()
      }

      // Update WhatsApp sent status
      await prisma.purchaseOrder.update({
        where: { id },
        data: { whatsappSent: true }
      })

      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'WHATSAPP_SENT',
        tableName: 'purchase_orders',
        recordId: id,
        newValues: { whatsappSent: true, recipientPhone: supplierPhone, result },
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })

      return res.status(200).json({ 
        message: 'WhatsApp message sent successfully',
        result
      })
    } catch (error) {
      console.error('Error sending WhatsApp:', error)
      return res.status(500).json({ error: 'Failed to send WhatsApp message' })
    }
  } catch (error) {
    console.error('Send WhatsApp API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}