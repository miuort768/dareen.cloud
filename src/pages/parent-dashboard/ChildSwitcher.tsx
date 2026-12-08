import type { Student } from '../../types'
import { cn } from '../../lib/utils'

interface ChildSwitcherProps {
  children: Student[]
  selectedId: string | null
  onSelect: (id: string) => void
}

const AVATAR_TONES = [
  'bg-primary text-on-primary',
  'bg-success text-on-success',
  'bg-info text-on-info',
  'bg-accent text-on-accent',
  'bg-error text-on-error',
]

export const ChildSwitcher = ({ children: kids, selectedId, onSelect }: ChildSwitcherProps) => {
  if (kids.length === 0) return null

  return (
    <div
      role="tablist"
      aria-label="اختيار الابن"
      className="no-scrollbar flex gap-2.5 overflow-x-auto py-1"
    >
      {kids.map((child, idx) => {
        const active = child.id === selectedId
        const tone = AVATAR_TONES[idx % AVATAR_TONES.length]
        return (
          <button
            key={child.id}
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(child.id)}
            className={cn(
              'group inline-flex shrink-0 items-center gap-3 rounded-[20px] border px-4 py-2.5 transition-colors duration-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus active:scale-[0.97]',
              active
                ? 'border-primary bg-primary text-on-primary shadow-elevation-2'
                : 'border-border/80 bg-card text-main shadow-elevation-1 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-surface',
            )}
          >
            <span
              className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-black shadow-soft transition-transform duration-normal group-hover:scale-105',
                active ? 'bg-white/25 text-on-primary' : tone,
              )}
              aria-hidden="true"
            >
              {(child.name || 'ط').charAt(0)}
            </span>
            <span className="min-w-0 text-start">
              <span
                className={cn(
                  'block max-w-32 truncate text-xs font-black',
                  active ? 'text-on-primary' : 'text-main',
                )}
              >
                {child.name}
              </span>
              {child.grade && (
                <span
                  className={cn(
                    'block max-w-32 truncate text-[11px] font-semibold',
                    active ? 'text-on-primary/80' : 'text-muted',
                  )}
                >
                  {child.grade}
                </span>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}
