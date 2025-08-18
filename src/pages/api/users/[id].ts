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
      where: { id },
      include: {
        role: {
          select: {
            name: true,
            type: true
          }
        }
      }
    })
    
    if (!existingUser) {
      return res.status(404).json({ error: 'User not found' })
    }
    
    if (req.method === 'GET') {
      // Remove password from response
      const { password, ...userWithoutPassword } = existingUser
      return res.status(200).json(userWithoutPassword)
    }
    
    if (req.method === 'PUT') {
      // Update user
      const { email, firstName, lastName, phone, roleId, isActive } = req.body
      
      // Validations
      if (!email || !firstName || !lastName || !roleId) {
        return res.status(400).json({ error: 'Email, first name, last name and role are required' })
      }
      
      // Check if email is already taken by another user
      const userWithSameEmail = await prisma.user.findUnique({
        where: { email }
      })
      
      if (userWithSameEmail && userWithSameEmail.id !== id) {
        return res.status(400).json({ error: 'Email is already taken' })
      }
      
      // Check if role exists
      const role = await prisma.role.findUnique({
        where: { id: roleId }
      })
      
      if (!role) {
        return res.status(404).json({ error: 'Role not found' })
      }
      
      // Update the user
      const updatedUser = await prisma.user.update({
        where: { id },
        data: {
          email,
          firstName,
          lastName,
          phone: phone || null,
          roleId,
          isActive: isActive !== undefined ? isActive : existingUser.isActive
        },
        include: {
          role: {
            select: {
              name: true,
              type: true
            }
          }
        }
      })
      
      // Remove password from response
      const { password, ...userWithoutPassword } = updatedUser
      
      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'UPDATE',
        tableName: 'users',
        recordId: id,
        oldValues: existingUser,
        newValues: userWithoutPassword,
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(200).json(userWithoutPassword)
    }
    
    if (req.method === 'DELETE') {
      // Delete user (cannot delete yourself)
      if (user.id === id) {
        return res.status(400).json({ error: 'Cannot delete yourself' })
      }
      
      await prisma.user.delete({
        where: { id }
      })
      
      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'DELETE',
        tableName: 'users',
        recordId: id,
        oldValues: existingUser,
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(204).end()
    }
    
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  } catch (error) {
    console.error('User API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}