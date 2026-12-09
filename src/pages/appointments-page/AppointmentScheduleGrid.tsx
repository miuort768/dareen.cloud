import {
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  BookOpen,
  CalendarX,
  Eye,
  EyeOff,
} from 'lucide-react'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'
import type { AppointmentEvent } from '../../features/appointments/types'

interface AppointmentScheduleGridProps {
  appointmentsByDay: { day: string; appointments: AppointmentEvent[] }[]
  todayName: string
  onSelectAppointment: (appointment: AppointmentEvent) => void
  onCompleteSession: (id: string, e?: React.MouseEvent) => void
  isPending?: boolean
  canComplete?: boolean
  hasActiveFilters?: boolean
  onShowWeek?: () => void
  compactLayout?: boolean
}

// لون مختلف لكل يوم من أيام الأسبوع
const DAY_PALETTE: Record<string, { header: string; border: string; text: string; badge: string }> =
  {
    السبت: {
      header: 'bg-gradient-to-l from-success to-success-hover',
      border: 'border-success',
      text: 'text-on-success',
      badge: 'bg-white/20 text-on-success',
    },
    الأحد: {
      header: 'bg-gradient-to-l from-info to-info-hover',
      border: 'border-info',
      text: 'text-on-info',
      badge: 'bg-white/20 text-on-info',
    },
    الاثنين: {
      header: 'bg-gradient-to-l from-warning to-warning-hover',
      border: 'border-warning',
      text: 'text-on-warning',
      badge: 'bg-white/20 text-on-warning',
    },
    الثلاثاء: {
      header: 'bg-gradient-to-l from-primary via-primary-deep to-primary-hover',
      border: 'border-primary/40',
      text: 'text-on-primary',
      badge: 'bg-white/20 text-on-primary',
    },
    الأربعاء: {
      header: 'bg-chart-1',
      border: 'border-chart-1',
      text: 'text-on-primary',
      badge: 'bg-white/20 text-on-primary',
    },
    الخميس: {
      header: 'bg-gradient-to-l from-error to-error-hover',
      border: 'border-error',
      text: 'text-on-error',
      badge: 'bg-white/20 text-on-error',
    },
    الجمعة: {
      header: 'bg-chart-4',
      border: 'border-chart-4',
      text: 'text-on-primary',
      badge: 'bg-white/20 text-on-primary',
    },
  }
const DEFAULT_PALETTE = {
  header: 'bg-gradient-to-l from-primary to-primary-deep',
  border: 'border-primary/40',
  text: 'text-on-primary',
  badge: 'bg-white/20 text-on-primary',
}

export const AppointmentScheduleGrid = ({
  appointmentsByDay,
  todayName,
  onSelectAppointment,
  onCompleteSession,
  isPending = false,
  canComplete = true,
  hasActiveFilters = false,
  onShowWeek,
  compactLayout = false,
}: AppointmentScheduleGridProps) => {
  const [hideEmptyDays, setHideEmptyDays] = useState(false)
  const total = appointmentsByDay.reduce((s, d) => s + d.appointments.length, 0)

  if (total === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-20 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary-soft"
        >
          <CalendarX size={40} className="text-primary" strokeWidth={1.5} />
        </motion.div>
        <h3 className="mb-2 text-xl font-normal text-main">
          {hasActiveFilters ? 'لا نتائج مطابقة' : 'لا توجد مواعيد'}
        </h3>
        <p className="max-w-xs text-sm font-normal text-muted">
          {hasActiveFilters
            ? 'جرّب تغيير الفلاتر أو البحث بكلمة أخرى'
            : 'لا توجد مواعيد مسجلة في الجدول الأسبوعي بعد'}
        </p>
      </motion.div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Summary bar → زر واضح يعرض الأسبوع الكامل بعداد الحصص + زر إخفاء الأيام الفارغة */}
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={onShowWeek}
          className="flex flex-1 items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-start outline-none transition-all hover:bg-surface focus-visible:ring-2 focus-visible:ring-focus"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Calendar size={15} />
            </span>
            <span className="text-sm font-medium text-main">جدول الأسبوع الكامل</span>
          </span>
          <span className="flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-micro font-medium tabular-nums text-on-primary">
            {total} حصة
          </span>
        </button>
        <button
          type="button"
          onClick={() => setHideEmptyDays((v) => !v)}
          aria-pressed={hideEmptyDays}
          className={cn(
            'flex min-h-11 items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-normal outline-none transition-all focus-visible:ring-2 focus-visible:ring-focus',
            hideEmptyDays
              ? 'border-primary bg-primary text-on-primary shadow-elevation-1'
              : 'border-border bg-card text-main hover:bg-surface',
          )}
        >
          {hideEmptyDays ? (
            <Eye size={14} strokeWidth={1.7} />
          ) : (
            <EyeOff size={14} strokeWidth={1.7} />
          )}
          {hideEmptyDays ? 'إظهار كل الأيام' : 'إخفاء الأيام الفارغة'}
        </button>
      </div>

      <div className={cn('grid grid-cols-1 gap-4', !compactLayout && 'xl:grid-cols-2')}>
        {appointmentsByDay
          .filter((d) => !hideEmptyDays || d.appointments.length > 0)
          .map(({ day, appointments }) => {
            const isToday = day === todayName
            const palette = isToday
              ? { ...DEFAULT_PALETTE, border: 'border-primary/50' }
              : (DAY_PALETTE[day] ?? DEFAULT_PALETTE)
            return (
              <motion.div
                key={day}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={cn(
                  'flex flex-col overflow-hidden rounded-2xl border bg-card transition-shadow',
                  isToday ? 'border-primary shadow-elevation-1' : `${palette.border} shadow-soft`,
                )}
              >
                {/* Day header */}
                <div
                  className={cn(
                    'flex items-center justify-between border-b px-4 py-3',
                    palette.border,
                    palette.header,
                  )}
                >
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className={palette.text} />
                    <h3 className={cn('text-sm font-bold', palette.text)}>{day}</h3>
                    {isToday && (
                      <span className="rounded-xl bg-white/20 px-2 py-0.5 text-micro font-medium text-white">
                        اليوم
                      </span>
                    )}
                  </div>
                  <span
                    className={cn(
                      'rounded-xl px-2.5 py-0.5 text-micro font-medium tabular-nums',
                      appointments.length > 0 ? palette.badge : 'bg-white/10 text-white/80',
                    )}
                  >
                    {appointments.length} موعد
                  </span>
                </div>

                {/* Day appointments */}
                {appointments.length > 0 ? (
                  <div className="divide-y divide-border">
                    {appointments.map((app) => (
                      <div
                        key={app.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`تفاصيل موعد ${app.studentName} في ${app.subject}`}
                        onClick={() => onSelectAppointment(app)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            onSelectAppointment(app)
                          }
                        }}
                        className="flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-hover focus-visible:bg-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus"
                      >
                        {/* Time chip */}
                        <div className="flex h-12 w-16 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl bg-primary-soft ring-1 ring-primary/10">
                          <Clock size={11} className="text-primary" />
                          <span className="text-xs font-medium tabular-nums text-primary">
                            {app.time}
                          </span>
                        </div>

                        {/* Info */}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <p className="truncate text-base font-medium text-main">
                              {app.studentName}
                            </p>
                            <span className="inline-flex max-w-full items-center gap-1 rounded-lg bg-primary-soft px-2 py-0.5 text-sm font-normal text-primary">
                              <BookOpen size={12} className="shrink-0" strokeWidth={1.7} />
                              <span className="truncate">{app.subject}</span>
                            </span>
                            <span className="inline-flex max-w-full items-center gap-1 rounded-lg bg-surface px-2 py-0.5 text-sm font-normal text-info ring-1 ring-border">
                              <ShieldCheck size={12} className="shrink-0" strokeWidth={1.7} />
                              <span className="truncate">{app.teacherName || 'غير محددة'}</span>
                            </span>
                            {app.studentGrade && (
                              <span className="rounded-lg bg-surface px-2 py-0.5 text-micro font-normal text-muted">
                                {app.studentGrade}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Complete */}
                        {canComplete && (
                          <button
                            onClick={(e) => onCompleteSession(app.id, e)}
                            disabled={isPending}
                            aria-label={`إتمام موعد ${app.studentName}`}
                            className="flex shrink-0 items-center gap-1 rounded-2xl bg-success px-2.5 py-1.5 text-micro font-normal text-on-success transition-all hover:bg-success-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus active:scale-95 disabled:opacity-50"
                          >
                            <CheckCircle2 size={12} />
                            إتمام
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-1 items-center justify-center gap-2 py-6 text-xs font-medium text-muted">
                    <CalendarX size={14} className="opacity-60" />
                    لا توجد مواعيد في هذا اليوم
                  </div>
                )}
              </motion.div>
            )
          })}
      </div>
    </div>
  )
}
