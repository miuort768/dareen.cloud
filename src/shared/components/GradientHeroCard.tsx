import React from 'react'
import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/utils'

interface GradientHeroCardProps {
  icon?: LucideIcon
  iconClassName?: string
  title: string
  subtitle?: string
  /** محتوى يوضع بعد الفاصل العمودي (إحصاءات، بحث...) */
  end?: React.ReactNode
  /** طبقة ديكور تُرسم داخل التدرج قبل المحتوى */
  decor?: React.ReactNode
  className?: string
}

/**
 * ترويسة متدرجة موحدة وفخمة لصفحات السياق (الحضور، المواعيد، الفواتير، الدفعات...)
 * تصميم Double-Bezel بإضاءة محيطية دقيقة ولمسات زجاجية عصرية.
 */
export const GradientHeroCard = ({
  icon: Icon,
  iconClassName,
  title,
  subtitle,
  end,
  decor,
  className,
}: GradientHeroCardProps) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className={cn(
      'to-primary-deep/40 group relative rounded-3xl bg-gradient-to-br from-white/20 via-primary/30 p-1 shadow-elevation-2 transition-all duration-normal hover:shadow-elevation-3',
      className,
    )}
  >
    <div className="relative overflow-hidden rounded-[20px] border border-white/20 bg-gradient-to-br from-primary via-primary-active to-primary-deep p-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.25)] sm:p-5 lg:p-6">
      <div className="pointer-events-none absolute -end-14 -top-16 h-44 w-44 rounded-full bg-white/15 blur-3xl transition-opacity duration-slow group-hover:opacity-80 lg:h-56 lg:w-56" />
      <div className="pointer-events-none absolute -bottom-16 -start-14 h-40 w-40 rounded-full bg-accent opacity-20 blur-3xl transition-opacity duration-slow group-hover:opacity-80 lg:h-52 lg:w-52" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(255,255,255,0.18),rgba(255,255,255,0))] opacity-80" />
      {decor}

      <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
        <div className="flex items-center gap-3.5">
          {Icon && (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-elevation-2 backdrop-blur-md transition-transform duration-normal group-hover:scale-105 sm:h-12 sm:w-12">
              <Icon size={22} className={cn('text-on-primary', iconClassName)} />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="font-heading text-lg font-black leading-tight tracking-tight text-on-primary sm:text-xl lg:text-2xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-xs font-normal text-white/90 sm:text-sm">{subtitle}</p>
            )}
          </div>
        </div>

        {end && (
          <>
            <div className="hidden h-12 w-px bg-white/20 lg:block" />
            <div className="w-full lg:w-auto">{end}</div>
          </>
        )}
      </div>
    </div>
  </motion.div>
)

GradientHeroCard.displayName = 'GradientHeroCard'
