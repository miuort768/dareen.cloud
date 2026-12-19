import React from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface OverviewCategoryItem {
  id: string
  label: string
  icon?: LucideIcon
  count?: number
}

export interface OverviewCategoryPillsProps {
  categories: OverviewCategoryItem[]
  activeId: string
  onSelect: (id: string) => void
  compact?: boolean
  className?: string
}

export const OverviewCategoryPills: React.FC<OverviewCategoryPillsProps> = ({
  categories,
  activeId,
  onSelect,
  compact = false,
  className,
}) => {
  return (
    <div
      className={cn(
        'scrollbar-none -mx-3.5 flex snap-x snap-mandatory overflow-x-auto px-3.5 py-1 sm:mx-0 sm:px-0',
        compact ? 'gap-1.5' : 'gap-2.5',
        className,
      )}
      dir="rtl"
    >
      {categories.map((cat) => {
        const isActive = cat.id === activeId
        const Icon = cat.icon

        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelect(cat.id)}
            className={cn(
              'group relative flex shrink-0 flex-row items-center justify-center rounded-full outline-none transition-all duration-normal focus-visible:ring-2 focus-visible:ring-focus active:scale-[0.96]',
              compact ? 'min-h-[38px] gap-1.5 px-3 py-1.5' : 'min-h-[44px] gap-2 px-4 py-2',
              isActive
                ? 'bg-primary font-medium text-on-primary shadow-elevation-2 ring-1 ring-primary'
                : 'border-border/80 border bg-card text-muted shadow-elevation-1 hover:border-primary/30 hover:text-main',
            )}
          >
            {/* Icon container */}
            <div
              className={cn(
                'flex items-center justify-center rounded-xl transition-colors',
                compact ? 'h-5 w-5' : 'h-8 w-8',
                isActive
                  ? 'bg-black/10 text-on-accent dark:bg-white/10'
                  : 'text-muted group-hover:text-main',
              )}
            >
              {Icon && <Icon size={compact ? 14 : 18} strokeWidth={isActive ? 2.3 : 1.8} />}
            </div>

            {/* Label */}
            <span
              className={cn(
                'whitespace-nowrap leading-none',
                compact ? 'text-[10px]' : 'text-[11px]',
              )}
            >
              {cat.label}
            </span>

            {/* Optional count badge */}
            {typeof cat.count === 'number' && (
              <span
                className={cn(
                  'font-dash text-[9px] font-medium leading-none',
                  isActive ? 'opacity-90' : 'text-dim',
                )}
              >
                {cat.count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
