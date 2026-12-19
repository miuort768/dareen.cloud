import React from 'react'
import type { LucideIcon } from 'lucide-react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface MobileMetricItem {
  id?: string
  title: string
  value: string | number
  icon: LucideIcon
  tone?: 'primary' | 'success' | 'warning' | 'info' | 'accent'
  trend?: {
    value: string | number
    isUp?: boolean
  }
  onClick?: () => void
}

export interface MobileMetricGridProps {
  metrics: MobileMetricItem[]
  className?: string
}

const TONE_STYLES = {
  primary: {
    iconBg: 'bg-primary-soft text-primary dark:bg-primary/20',
  },
  success: {
    iconBg: 'bg-success-soft text-success dark:bg-success/20',
  },
  warning: {
    iconBg: 'bg-warning-soft text-warning dark:bg-warning/20',
  },
  info: {
    iconBg: 'bg-info-soft text-info dark:bg-info/20',
  },
  accent: {
    iconBg: 'bg-accent-soft text-accent dark:bg-accent/20',
  },
}

/**
 * شبكة الإحصائيات 2×2 الموحدة للوحات الجوال (نفس تصميم Academy Finance في الصور)
 * بطاقات بيضاء ناعمة بظل خفيف، أيقونة دائرية/مربعة ناعمة في الأعلى، وقيمة كبيرة في المنتصف،
 * ومسمى المؤشر مع نسبة النمو/التغير في الأسفل.
 */
export const MobileMetricGrid: React.FC<MobileMetricGridProps> = ({ metrics, className }) => {
  return (
    <div className={cn('grid grid-cols-2 gap-3', className)} dir="rtl">
      {metrics.map((item, index) => {
        const Icon = item.icon
        const toneStyle = TONE_STYLES[item.tone || 'primary']

        return (
          <div
            key={item.id || index}
            onClick={item.onClick}
            role={item.onClick ? 'button' : undefined}
            tabIndex={item.onClick ? 0 : undefined}
            className={cn(
              'group relative flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-elevation-1 outline-none transition-all duration-normal hover:border-primary/30 hover:shadow-elevation-2 focus-visible:ring-2 focus-visible:ring-focus',
              item.onClick && 'cursor-pointer active:scale-[0.97]',
            )}
          >
            {/* Value + Title */}
            <div className="min-w-0 flex-1">
              <p className="truncate font-dash text-xl font-black tabular-nums leading-tight tracking-tight text-main sm:text-2xl">
                {item.value}
              </p>
              <p className="mt-0.5 truncate text-xs font-semibold text-muted">{item.title}</p>
              {item.trend && (
                <div
                  className={cn(
                    'mt-1 flex items-center gap-1 text-[11px] font-medium',
                    item.trend.isUp !== false ? 'text-success' : 'text-error',
                  )}
                >
                  {item.trend.isUp !== false ? (
                    <TrendingUp size={13} strokeWidth={2.2} />
                  ) : (
                    <TrendingDown size={13} strokeWidth={2.2} />
                  )}
                  <span>{item.trend.value}</span>
                </div>
              )}
            </div>

            {/* Icon */}
            <div
              className={cn(
                'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-normal group-hover:scale-105',
                toneStyle.iconBg,
              )}
            >
              <Icon size={20} strokeWidth={1.9} />
            </div>
          </div>
        )
      })}
    </div>
  )
}
