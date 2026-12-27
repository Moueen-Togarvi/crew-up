import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Read the database per request, not at build time
export const dynamic = 'force-dynamic'

export async function GET() {
  // Public: only aggregate counts, shown on the landing page
  const [jobs, subcontractors, contractors, bids] = await Promise.all([
    db.job.count({ where: { status: 'OPEN' } }),
    db.user.count({ where: { role: 'SUBCONTRACTOR' } }),
    db.user.count({ where: { role: 'CONTRACTOR' } }),
    db.bid.count(),
  ])
  return NextResponse.json({ jobs, subcontractors, contractors, bids })
}
