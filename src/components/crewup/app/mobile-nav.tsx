'use client'

import { useState } from 'react'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'
import { LayoutDashboard, Briefcase, Users, MessageSquare, User, Heart, Activity, BarChart3, CalendarDays, Map, UsersRound, CreditCard, Settings, FilePlus2, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import type { View } from '@/lib/store'

export function MobileNav() {
  const user = useApp((s) => s.user)
  const view = useApp((s) => s.view)
  const setView = useApp((s) => s.setView)
  const setDirectoryRole = useApp((s) => s.setDirectoryRole)

  const [open, setOpen] = useState(false)

  if (!user) return null

  type Item = { view: View; label: string; icon: React.ElementType }
  const isContractor = user.role === 'CONTRACTOR'

  const primary: Item[] = [
    { view: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { view: 'directory', label: isContractor ? 'Find subs' : 'Find jobs', icon: isContractor ? Users : Briefcase },
    isContractor
      ? { view: 'post-job', label: 'Post job', icon: FilePlus2 }
      : { view: 'marketplace', label: 'My bids', icon: FilePlus2 },
    { view: 'messages', label: 'Chat', icon: MessageSquare },
  ]

  const more: Item[] = [
    ...(isContractor
      ? [{ view: 'marketplace', label: 'My jobs', icon: Briefcase } as Item]
      : [{ view: 'crew', label: 'My crew', icon: UsersRound } as Item]),
    { view: 'discover', label: 'Map', icon: Map },
    { view: 'analytics', label: 'Analytics', icon: BarChart3 },
    { view: 'activity', label: 'Activity', icon: Activity },
    { view: 'saved', label: 'Saved', icon: Heart },
    { view: 'schedule', label: 'Schedule', icon: CalendarDays },
    { view: 'profile', label: 'Profile', icon: User },
    { view: 'billing', label: 'Billing', icon: CreditCard },
    { view: 'settings', label: 'Settings', icon: Settings },
  ]

  const go = (next: View) => {
    if (next === 'directory') setDirectoryRole(user.role)
    setView(next)
    setOpen(false)
  }

  const tab = 'flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors'

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden">
        <div className="grid grid-cols-5">
          {primary.map((item) => (
            <button
              key={item.view}
              onClick={() => go(item.view)}
              aria-current={view === item.view ? 'page' : undefined}
              className={cn(tab, view === item.view ? 'text-primary' : 'text-muted-foreground')}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </button>
          ))}
          <button
            onClick={() => setOpen(true)}
            className={cn(tab, more.some((i) => i.view === view) ? 'text-primary' : 'text-muted-foreground')}
          >
            <Menu className="h-5 w-5" />
            More
          </button>
        </div>
      </nav>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl lg:hidden">
          <SheetHeader>
            <SheetTitle>More</SheetTitle>
            <SheetDescription>All other sections</SheetDescription>
          </SheetHeader>
          <div className="grid grid-cols-3 gap-2 px-4 pb-6">
            {more.map((item) => (
              <Button
                key={item.view}
                variant={view === item.view ? 'default' : 'outline'}
                className="h-auto flex-col gap-1.5 py-3 text-xs"
                onClick={() => go(item.view)}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Button>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
