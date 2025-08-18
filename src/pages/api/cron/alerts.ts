import { NextApiRequest, NextApiResponse } from 'next'
import { requireAuth } from '@/lib/auth'
import { runScheduledAlertChecks } from '@/lib/cron'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    // This endpoint can be called without authentication for cron jobs
    // But we'll also allow admin users to trigger it manually
    if (req.headers.authorization !== `Bearer ${process.env.CRON_AUTH_TOKEN}`) {
      const user = await requireAuth()
      
      // Only admins can run this manually
      if (user.role !== 'SUPER_ADMIN' && user.role !== 'ADMIN') {
        return res.status(403).json({ error: 'Insufficient permissions' })
      }
    }
    
    if (req.method === 'POST') {
      // Run scheduled alert checks
      await runScheduledAlertChecks()
      
      return res.status(200).json({ 
        message: 'Scheduled alert checks completed successfully',
        timestamp: new Date().toISOString()
      })
    }
    
    res.setHeader('Allow', ['POST'])
    return res.status(405).end(`Method ${req.method} Not Allowed`)
  } catch (error) {
    console.error('Cron alerts API error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}