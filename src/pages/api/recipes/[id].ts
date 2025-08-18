import { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { createAuditLog } from '@/lib/audit'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await requireAuth()
    const { id } = req.query
    
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Recipe ID is required' })
    }
    
    // Check if recipe exists
    const recipe = await prisma.recipe.findUnique({
      where: { id },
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
    
    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' })
    }
    
    if (req.method === 'GET') {
      return res.status(200).json(recipe)
    }
    
    if (req.method === 'PUT') {
      // Update recipe
      const { name, description, version, isActive, items } = req.body
      
      // Validations
      if (!name || !version) {
        return res.status(400).json({ error: 'Name and version are required' })
      }
      
      // Update the recipe
      const updatedRecipe = await prisma.recipe.update({
        where: { id },
        data: {
          name,
          description: description || null,
          version,
          isActive: isActive !== undefined ? isActive : recipe.isActive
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
      
      // Update recipe items if provided
      if (items && Array.isArray(items)) {
        // Delete existing items
        await prisma.recipeItem.deleteMany({
          where: { recipeId: id }
        })
        
        // Create new items
        await prisma.recipeItem.createMany({
          data: items.map((item: any) => ({
            recipeId: id,
            ingredientId: item.ingredientId,
            quantity: parseFloat(item.quantity),
            unit: item.unit
          }))
        })
        
        // Re-fetch updated recipe with items
        const recipeWithItems = await prisma.recipe.findUnique({
          where: { id },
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
        if (recipeWithItems) {
          await createAuditLog({
            userId: user.id,
            action: 'UPDATE',
            tableName: 'recipes',
            recordId: id,
            oldValues: recipe,
            newValues: recipeWithItems,
            ipAddress: req.socket.remoteAddress,
            userAgent: req.headers['user-agent']
          })
          
          return res.status(200).json(recipeWithItems)
        }
      }
      
      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'UPDATE',
        tableName: 'recipes',
        recordId: id,
        oldValues: recipe,
        newValues: updatedRecipe,
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(200).json(updatedRecipe)
    }
    
    if (req.method === 'DELETE') {
      // Delete recipe
      await prisma.recipe.delete({
        where: { id }
      })
      
      // Create audit log
      await createAuditLog({
        userId: user.id,
        action: 'DELETE',
        tableName: 'recipes',
        recordId: id,
        oldValues: recipe,
        ipAddress: req.socket.remoteAddress,
        userAgent: req.headers['user-agent']
      })
      
      return res.status(204).end()
    }
    
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  } catch (error) {
    console.error('Recipe API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}