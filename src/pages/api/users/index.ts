import { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { createAuditLog } from '@/lib/audit'
import bcrypt from 'bcrypt'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await requireAuth()
    
    // Only admins and super admins can access user management
    if (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN') {
      return res.status(403).json({ error: 'Insufficient permissions' })
    }
    
    if (req.method === 'GET') {
      // Get users with optional filtering
      const { page = '1', limit = '10', isActive, roleId } = req.query
      const skip = (parseInt(page as string) - 1) * parseInt(limit as string)
      
      const where: any = {}
      
      if (isActive !== undefined) {
        where.isActive = isActive === 'true'
      }
      
      if (roleId) {
        where.roleId = roleId
      }
      
      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: parseInt(limit as string),
          orderBy: { createdAt: 'desc' },
          include: {
            role: {
              select: {
                name: true,
                type: true
              }
            }
          }
        }),
        prisma.user.count({ where })
      ])
      
      // Remove password field from response
      const usersWithoutPassword = users.map(u => {
        const { password, ...userWithoutPassword } = u
        return userWithoutPassword
      })
      
      return res.status(200).json({
        users: usersWithoutPassword,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string))
        }
      })
    }
    
    if (req.method === 'POST') {
      // Create a new user
      const { email, firstName, lastName, phone, roleId, password } = req.body
      
      // Validations
      if (!email || !firstName || !lastName || !roleId || !password) {
        return res.status(400).json({ error: 'Email, first name, last name, role and password are required' })
      }
      
      // Check if email is already taken
      const existingUser = await prisma.user.findUnique({
        where: { email }
      })
      
      if (existingUser) {
        return res.status(400).json({ error: 'Email is already taken' })
      }
      
      // Check if role exists
      const role = await prisma.role.findUnique({
        where: { id: roleId }
      })
      
      if (!role) {
        return res.status(404).json({ error: 'Role not found' })
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10)
      
      // Create the user
      const newUser = await prisma.user.create({
        data: {
          email,
          firstName,
          lastName,
          phone: phone || null,
          roleId,
          password: hashedPassword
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
      const { password: _, ...userWithoutPassword } = newUser
      
      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'CREATE',
        tableName: 'users',
        recordId: newUser.id,
        newValues: userWithoutPassword,
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(201).json(userWithoutPassword)
    }
    
    res.setHeader('Allow', ['GET', 'POST'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  } catch (error) {
    console.error('Users API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}