// Adds the sample data once, when demo sign-in is on. Runs on every Vercel build,
// so it only ever writes to an empty database.
import { db } from '../src/lib/db'
import { DEMO_PASSWORD } from '../src/lib/demo-accounts'
import { seedDemoData } from '../src/lib/seed'

async function main() {
  if (!DEMO_PASSWORD) return console.log('Demo sign-in is off, so nothing was seeded.')
  if ((await db.user.count()) > 0) return console.log('Users already exist, so nothing was seeded.')
  console.log('Demo data created:', await seedDemoData())
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => db.$disconnect())
