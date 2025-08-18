import { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { createAuditLog } from '@/lib/audit'
import bcrypt from 'bcrypt'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await requireAuth()
    const { id } = req.query
    
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'User ID is required' })
    }
    
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id }
    })
    
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' })
    }
    
    if (req.method === 'POST') {
      // Reset user password
      const { password } = req.body
      
      // Validations
      if (!password) {
        return res.status(400).json({ error: 'Password is required' })
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10)
      
      // Update the user password
      const updatedUser = await prisma.user.update({
        where: { id },
        data: {
          password: hashedPassword
        }
      })
      
      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'UPDATE',
        tableName: 'users',
        recordId: id,
        oldValues: { password: '********' },
        newValues: { password: '********' },
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(200).json({ message: 'Password reset successfully' })
    }
    
    res.setHeader('Allow', ['POST'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  } catch (error) {
    console.error('Reset Password API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}