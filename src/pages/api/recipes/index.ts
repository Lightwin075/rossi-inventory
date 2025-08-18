import { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { createAuditLog } from '@/lib/audit'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await requireAuth()
    
    if (req.method === 'GET') {
      // Get recipes with optional filtering
      const { page = '1', limit = '10', isActive, productId } = req.query
      const skip = (parseInt(page as string) - 1) * parseInt(limit as string)
      
      const where: any = {}
      
      if (isActive !== undefined) {
        where.isActive = isActive === 'true'
      }
      
      if (productId) {
        where.productId = productId
      }
      
      const [recipes, total] = await Promise.all([
        prisma.recipe.findMany({
          where,
          skip,
          take: parseInt(limit as string),
          orderBy: { createdAt: 'desc' },
          include: {
            product: {
              select: {
                name: true
              }
            },
            items: {
              include: {
                ingredient: {
                  select: {
                    name: true
                  }
                }
              }
            }
          }
        }),
        prisma.recipe.count({ where })
      ])
      
      return res.status(200).json({
        recipes,
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          pages: Math.ceil(total / parseInt(limit as string))
        }
      })
    }
    
    if (req.method === 'POST') {
      // Create a new recipe
      const { productId, name, description, version, isActive, items } = req.body
      
      // Validations
      if (!productId || !name || !version || !items || !Array.isArray(items)) {
        return res.status(400).json({ error: 'Product, name, version and items are required' })
      }
      
      // Check if product exists
      const product = await prisma.product.findUnique({
        where: { id: productId }
      })
      
      if (!product) {
        return res.status(404).json({ error: 'Product not found' })
      }
      
      // Check if recipe already exists for this product
      const existingRecipe = await prisma.recipe.findUnique({
        where: { productId }
      })
      
      if (existingRecipe) {
        return res.status(400).json({ error: 'Recipe already exists for this product' })
      }
      
      // Create the recipe
      const recipe = await prisma.recipe.create({
        data: {
          productId,
          name,
          description: description || null,
          version,
          isActive: isActive !== undefined ? isActive : true,
          items: {
            create: items.map((item: any) => ({
              ingredientId: item.ingredientId,
              quantity: parseFloat(item.quantity),
              unit: item.unit
            }))
          }
        },
        include: {
          product: {
            select: {
              name: true
            }
          },
          items: {
            include: {
              ingredient: {
                select: {
                  name: true
                }
              }
            }
          }
        }
      })
      
      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'CREATE',
        tableName: 'recipes',
        recordId: recipe.id,
        newValues: recipe,
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(201).json(recipe)
    }
    
    res.setHeader('Allow', ['GET', 'POST'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  } catch (error) {
    console.error('Recipes API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}