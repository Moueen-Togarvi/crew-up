/**
 * One-click demo sign-in. Setting NEXT_PUBLIC_DEMO_PASSWORD shows the role
 * buttons on the login page and opens these accounts. Without it the buttons
 * disappear and the accounts are refused. The password is public by design.
 */
export const DEMO_PASSWORD = process.env.NEXT_PUBLIC_DEMO_PASSWORD ?? ''

export const DEMO_ACCOUNTS = [
  { label: 'Contractor', email: 'contractor@demo.local', name: 'Marcus Hale', role: 'CONTRACTOR' },
  { label: 'Subcontractor', email: 'subcontractor@demo.local', name: 'Ray Delgado', role: 'SUBCONTRACTOR' },
] as const
