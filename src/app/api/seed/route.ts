import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { rateLimit } from '@/lib/rate-limit'
import { seedDemoData } from '@/lib/seed'

export async function POST(req: NextRequest) {
  // Rate limit: 2 seed requests per minute
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  const rl = rateLimit({ key: `seed:${ip}`, max: 2, windowMs: 60_000 })
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many seed requests. Try again later.' }, { status: 429 })
  }

  const seedSecret = process.env.SEED_SECRET
  if (!seedSecret) {
    return NextResponse.json({ error: 'Seed endpoint is disabled — set SEED_SECRET to enable' }, { status: 403 })
  }

  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${seedSecret}`) {
    return NextResponse.json({ error: 'Invalid seed secret' }, { status: 403 })
  }

  // wipe — run all deletes in a single transaction so nothing is left half-deleted
  await db.$transaction([
    db.message.deleteMany(),
    db.conversation.deleteMany(),
    db.review.deleteMany(),
    db.bid.deleteMany(),
    db.milestone.deleteMany(),
    db.favorite.deleteMany(),
    db.notification.deleteMany(),
    db.job.deleteMany(),
    db.subscription.deleteMany(),
    db.crewMember.deleteMany(),
    db.user.deleteMany(),
  ])

  return NextResponse.json({ ok: true, ...(await seedDemoData()) })
}
