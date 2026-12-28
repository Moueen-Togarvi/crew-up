import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { signSession, setSessionCookie } from '@/lib/auth'
import { toPublicUser } from '@/lib/serialize'
import { rateLimit } from '@/lib/rate-limit'
import { loginSchema } from '@/lib/validations'
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/lib/demo-accounts'

// Creates or restores a demo account when it is used with the demo password.
async function ensureDemoAccount(email: string, password: string) {
  const demo = DEMO_ACCOUNTS.find((a) => a.email === email)
  if (!demo || !DEMO_PASSWORD || password !== DEMO_PASSWORD) return
  const existing = await db.user.findUnique({ where: { email } })
  if (existing?.emailVerified && (await bcrypt.compare(password, existing.passwordHash))) return
  const account = { passwordHash: await bcrypt.hash(password, 12), emailVerified: new Date() }
  await db.user.upsert({
    where: { email },
    update: account,
    create: { ...account, email, name: demo.name, role: demo.role },
  })
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  const rl = rateLimit({ key: `login:${ip}`, max: 10, windowMs: 60_000 })
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many login attempts. Try again later.' }, { status: 429 })
  }

  try {
    const body = await req.json()
    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.format() }, { status: 400 })
    }
    const { email, password } = parsed.data

    const normalizedEmail = email.toLowerCase().trim()
    if (!DEMO_PASSWORD && normalizedEmail.endsWith('@demo.local')) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }
    await ensureDemoAccount(normalizedEmail, password)

    const user = await db.user.findUnique({ where: { email: normalizedEmail } })
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }
    const ok = await bcrypt.compare(password, user.passwordHash)
    if (!ok) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }

    // Check email verification (skip for OAuth users with empty password hash)
    if (!user.emailVerified && user.passwordHash) {
      return NextResponse.json(
        { error: 'Please verify your email first', code: 'EMAIL_NOT_VERIFIED', email: user.email },
        { status: 403 }
      )
    }

    const token = await signSession({ userId: user.id, email: user.email, role: user.role, sessionVersion: user.sessionVersion })
    await setSessionCookie(token)
    return NextResponse.json({ user: toPublicUser(user) })
  } catch (e) {
    console.error('Login error:', e)
    return NextResponse.json({ error: 'Login failed' }, { status: 500 })
  }
}
