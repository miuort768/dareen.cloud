import { Users, GraduationCap, BookOpen, Award, Globe, type LucideIcon } from 'lucide-react'
import { useAnimatedNumber } from '../../../shared/hooks/useAnimatedNumber'
import { cn } from '../../../lib/utils'

interface StatData {
  icon: LucideIcon
  target: number
  suffix: string
  label: string
  iconBg: string
  iconColor: string
  numColor: string
  accentBar: string
  duration?: number
}

const stats: StatData[] = [
  {
    icon: Users,
    target: 5000,
    suffix: '+',
    label: 'طالب مسجل',
    iconBg: 'bg-primary-soft',
    iconColor: 'text-primary',
    numColor: 'text-primary',
    accentBar: 'bg-primary',
  },
  {
    icon: GraduationCap,
    target: 200,
    suffix: '+',
    label: 'معلم معتمد',
    iconBg: 'bg-success-soft',
    iconColor: 'text-success',
    numColor: 'text-success',
    accentBar: 'bg-success',
  },
  {
    icon: BookOpen,
    target: 10000,
    suffix: '+',
    label: 'حصة تعليمية',
    iconBg: 'bg-info-soft',
    iconColor: 'text-info',
    numColor: 'text-info',
    accentBar: 'bg-info',
  },
  {
    icon: Award,
    target: 5,
    suffix: '+',
    label: 'سنوات من التميز',
    iconBg: 'bg-warning-soft',
    iconColor: 'text-warning',
    numColor: 'text-warning',
    accentBar: 'bg-warning',
  },
  {
    icon: Globe,
    target: 7,
    suffix: '',
    label: 'نخدم في 7 دول',
    iconBg: 'bg-primary-soft',
    iconColor: 'text-primary',
    numColor: 'text-primary',
    accentBar: 'bg-primary',
    duration: 8000,
  },
]

const AnimatedStatCard = ({
  icon: Icon,
  target,
  suffix,
  label,
  iconBg,
  iconColor,
  numColor,
  accentBar,
  duration,
}: StatData) => {
  const { value, ref } = useAnimatedNumber(target, duration)

  return (
    <div
      ref={(el) => {
        ref.current = el
      }}
      className={cn(
        'group relative flex flex-row items-center gap-2.5 overflow-hidden rounded-2xl border border-border sm:gap-3',
        'bg-card px-3 py-2.5 text-start shadow-elevation-1 sm:px-3.5 sm:py-3',
        'transition-all duration-normal hover:-translate-y-0.5 hover:shadow-elevation-2',
        'last:col-span-2 md:last:col-span-1',
      )}
    >
      {/* Top accent bar */}
      <span className={cn('absolute start-0 top-0 h-0.5 w-full', accentBar)} aria-hidden="true" />

      {/* Icon badge */}
      <div
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-elevation-1 sm:h-10 sm:w-10',
          'transition-transform duration-normal group-hover:scale-105',
          iconBg,
          iconColor,
        )}
      >
        <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
      </div>

      {/* Number & Label */}
      <div className="flex min-w-0 flex-col items-start">
        <p
          className={cn(
            'font-dash text-lg font-black tabular-nums leading-tight tracking-tight sm:text-xl',
            numColor,
          )}
        >
          {value.toLocaleString('en')}
          {suffix && <span className="ms-0.5 text-sm sm:text-base">{suffix}</span>}
        </p>

        <p className="truncate text-[11px] font-bold leading-snug text-muted sm:text-xs">{label}</p>
      </div>
    </div>
  )
}

export const StatsCounter = () => {
  return (
    <section className="relative overflow-hidden bg-surface pb-4 pt-0 transition-colors duration-500 dark:bg-background md:pb-3 md:pt-0">
      <div className="container relative z-10 mx-auto px-4">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5 md:gap-4">
            {stats.map((s) => (
              <AnimatedStatCard key={s.label} {...s} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
