import { NextApiRequest, NextApiResponse } from 'next'
import { requireAuth } from '@/lib/auth'
import { runAllAlertChecks } from '@/lib/alerts'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const user = await requireAuth()
    
    // Only admins can run alert checks
    if (user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Insufficient permissions' })
    }
    
    if (req.method === 'POST') {
      // Run all alert checks
      await runAllAlertChecks()
      
      return res.status(200).json({ 
        message: 'Alert checks completed successfully',
        timestamp: new Date().toISOString()
      })
    }
    
    res.setHeader('Allow', ['POST'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  } catch (error) {
    console.error('Alert checks API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}