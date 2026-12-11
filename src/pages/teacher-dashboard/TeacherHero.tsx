import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { ar } from 'date-fns/locale'
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react'
import { CURRENCY_SYMBOL } from '../../config/constants'
import { CountUp } from '../../shared/components/CountUp'
import { RankBadge } from '../../shared/components/RankBadge'
import { getRankByPoints, getNextRank, TEACHER_RANKS } from '../../shared/utils/ranks'
import type { DashboardStats as Stats, LowBalanceStudent } from '../../features/dashboard/types'
import { hasMonthSessions, monthCompletionPercent } from './heroMetrics'

interface TeacherHeroProps {
  name: string
  stats: Stats
  lowBalanceStudents: LowBalanceStudent[]
}

const getGreeting = (): string => {
  const h = new Date().getHours()
  if (h < 5) return 'ليلة طيبة'
  if (h < 12) return 'صباح الخير'
  if (h < 17) return 'يوم سعيد'
  return 'مساء الخير'
}

const RING_SIZE = 56
const RING_RADIUS = 24
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

/** Teacher hero — Modern Double-Bezel layout merging greeting + achievements. */
export const TeacherHero = ({ name, stats, lowBalanceStudents }: TeacherHeroProps) => {
  const firstName = (name || 'المعلمة').split(' ')[0] || 'المعلمة'
  const today = format(new Date(), 'eeee، d MMMM yyyy', { locale: ar })
  const percent = monthCompletionPercent(stats.monthCompletedSessions, stats.monthTotalSessions)
  const showRing = hasMonthSessions(stats.monthTotalSessions)

  const points = stats.teacherPoints || 0
  const rank = getRankByPoints(points, TEACHER_RANKS)
  const { next, pointsNeeded } = getNextRank(points, TEACHER_RANKS)
  const expiredCount = lowBalanceStudents.filter((s) => s.remainingSessions === 0).length
  const lowCount = lowBalanceStudents.filter((s) => s.remainingSessions > 0).length

  const currentRankIdx = [...TEACHER_RANKS].reverse().findIndex((r) => points >= r.minPoints)
  const actualIdx = TEACHER_RANKS.length - 1 - currentRankIdx
  const currentRank = TEACHER_RANKS[actualIdx]!
  const xpProgress = next
    ? Math.min(
        Math.round(
          ((points - currentRank.minPoints) / (next.minPoints - currentRank.minPoints)) * 100,
        ),
        100,
      )
    : 100

  return (
    <section
      aria-label="ترحيب وإنجازات"
      className="via-border/50 to-primary-soft/30 relative rounded-3xl bg-gradient-to-br from-primary/20 p-1 shadow-elevation-1 transition-colors duration-normal hover:shadow-elevation-2"
    >
      <div className="border-border/80 relative overflow-hidden rounded-[22px] border bg-card">
        <div
          className="via-primary-soft/50 pointer-events-none absolute inset-0 bg-gradient-to-br from-primary-light to-transparent opacity-80"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -start-12 -top-12 h-48 w-48 rounded-full bg-primary/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-12 -end-12 h-48 w-48 rounded-full bg-accent opacity-15 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col gap-3 p-3.5 sm:p-4 lg:p-5">
          {/* Top Row: Greeting (start) + Progress & Rank (end) */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="bg-surface/80 inline-flex items-center gap-1.5 rounded-full border border-primary/20 px-2.5 py-0.5 text-[11px] font-normal text-muted shadow-soft backdrop-blur-sm">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                </span>
                <CalendarDays size={12} className="text-primary" />
                <span className="font-dash">{today}</span>
              </div>

              <h1 className="font-teacher-heading text-lg font-black leading-tight tracking-tight text-main sm:text-xl lg:text-2xl">
                {getGreeting()}، {firstName}
              </h1>

              <p className="text-[11px] font-normal text-muted sm:text-xs">
                ملخص يومك التعليمي وتقدم طلابك في مكان واحد
              </p>

              {/* Quick inline summary pills */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="border-border/70 bg-surface/80 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium text-main">
                  <Users size={12} className="text-primary" />
                  {stats.studentsCount === 1 ? 'طالب واحد' : `${stats.studentsCount} طلاب`}
                </span>
                <span className="border-border/70 bg-surface/80 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium text-main">
                  <CalendarDays size={12} className="text-primary" />
                  {stats.todaySessions > 0 ? `${stats.todaySessions} حصص اليوم` : 'لا حصص اليوم'}
                </span>
                <span className="border-border/70 bg-surface/80 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium text-main">
                  <CheckCircle2 size={12} className="text-primary" />
                  {showRing
                    ? `${stats.monthCompletedSessions} من ${stats.monthTotalSessions}`
                    : 'لا إنجاز بعد'}
                </span>
              </div>
            </div>

            {/* Compact Progress + Rank Card */}
            <div className="border-border/80 bg-surface/85 flex shrink-0 items-center gap-3 rounded-2xl border p-2.5 shadow-elevation-1 backdrop-blur-sm sm:p-3">
              <div
                className="relative flex shrink-0 items-center justify-center"
                aria-label={`إنجاز حصص الشهر ${percent} بالمئة`}
              >
                <svg
                  width={RING_SIZE}
                  height={RING_SIZE}
                  viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
                  className="h-12 w-12"
                >
                  <circle
                    cx={RING_SIZE / 2}
                    cy={RING_SIZE / 2}
                    r={RING_RADIUS}
                    fill="none"
                    stroke="currentColor"
                    className="text-primary/15"
                    strokeWidth={5}
                  />
                  <motion.circle
                    cx={RING_SIZE / 2}
                    cy={RING_SIZE / 2}
                    r={RING_RADIUS}
                    fill="none"
                    stroke="currentColor"
                    className="text-primary"
                    strokeWidth={5}
                    strokeLinecap="round"
                    strokeDasharray={RING_CIRCUMFERENCE}
                    initial={{ strokeDashoffset: RING_CIRCUMFERENCE }}
                    animate={{ strokeDashoffset: RING_CIRCUMFERENCE * (1 - percent / 100) }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                    transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
                  />
                </svg>
                <span className="absolute flex items-baseline gap-0.5">
                  <CountUp
                    value={percent}
                    format={(n) => `${Math.round(n)}`}
                    className="font-dash text-xs font-bold tabular-nums leading-none text-primary"
                  />
                  <span className="text-[10px] font-bold leading-none text-primary">%</span>
                </span>
              </div>

              <div className="min-w-0 space-y-1.5">
                <div className="flex items-center gap-2">
                  <RankBadge rank={rank} size="sm" />
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-main">
                    <Zap size={12} className="text-accent" />
                    <CountUp
                      value={points}
                      className="font-dash font-bold tabular-nums text-primary"
                    />
                  </span>
                </div>
                {next && (
                  <div className="space-y-1">
                    <div
                      className="h-1.5 w-32 overflow-hidden rounded-full bg-accent-soft sm:w-36"
                      role="progressbar"
                      aria-valuenow={xpProgress}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="تقدم الرتبة"
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-l from-accent to-accent-hover transition-colors duration-700"
                        style={{ width: `${Math.max(xpProgress, 6)}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-muted">
                      باقي <span className="font-dash font-bold text-main">{pointsNeeded}</span> لـ
                      «{next.name}»
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom 4 KPIs */}
          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
            {/* صافي أرباح الشهر */}
            <div className="group rounded-2xl bg-gradient-to-br from-primary via-primary-deep to-primary-hover p-2.5 shadow-elevation-2 shadow-primary/20 transition-colors duration-normal hover:-translate-y-0.5 hover:shadow-elevation-3 lg:p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/20 shadow-soft transition-transform duration-normal group-hover:scale-110">
                  <TrendingUp size={13} className="text-white" />
                </div>
                <span className="truncate text-[11px] font-semibold leading-tight text-white/90">
                  صافي أرباح الشهر
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-dash text-xl font-black tabular-nums leading-none text-white lg:text-2xl">
                  <CountUp
                    value={stats.monthNetProfit || 0}
                    format={(n) => Math.round(n).toLocaleString('ar-EG')}
                  />
                </span>
                <span className="text-[11px] font-semibold text-white/80">{CURRENCY_SYMBOL}</span>
              </div>
              <p className="mt-1 text-[10px] font-medium leading-tight text-white/70">
                تقديري يُحسب بنهاية الشهر
              </p>
            </div>

            {/* الحصص المنفذة */}
            <div className="border-success/25 bg-success-soft/50 group rounded-2xl border p-2.5 shadow-elevation-1 transition-colors duration-normal hover:-translate-y-0.5 hover:shadow-elevation-2 lg:p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-success text-on-success shadow-soft transition-transform duration-normal group-hover:scale-110">
                  <CheckCircle2 size={13} />
                </div>
                <span className="truncate text-[11px] font-semibold leading-tight text-success-strong">
                  الحصص المنفذة
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-dash text-xl font-black tabular-nums leading-none text-main lg:text-2xl">
                  <CountUp value={stats.monthCompletedSessions || 0} />
                </span>
                <span className="text-[11px] font-semibold text-muted">
                  / {stats.monthTotalSessions || 0}
                </span>
              </div>
              <p className="mt-1 text-[10px] font-semibold leading-tight text-success-strong">
                نسبة الإنجاز {percent}%
              </p>
            </div>

            {/* اشتراكات منتهية */}
            <div className="border-error/25 bg-error-soft/50 group rounded-2xl border p-2.5 shadow-elevation-1 transition-colors duration-normal hover:-translate-y-0.5 hover:shadow-elevation-2 lg:p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-error text-on-error shadow-soft transition-transform duration-normal group-hover:scale-110">
                  <AlertCircle size={13} />
                </div>
                <span className="truncate text-[11px] font-semibold leading-tight text-error-strong">
                  اشتراكات منتهية
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-dash text-xl font-black tabular-nums leading-none text-main lg:text-2xl">
                  {expiredCount}
                </span>
                <span className="text-[11px] font-semibold text-muted">طلاب</span>
              </div>
              <p className="mt-1 text-[10px] font-semibold leading-tight text-error-strong">
                تحتاج لتجديد فوري
              </p>
            </div>

            {/* قاربت على الانتهاء */}
            <div className="border-warning/25 bg-warning-soft/50 group rounded-2xl border p-2.5 shadow-elevation-1 transition-colors duration-normal hover:-translate-y-0.5 hover:shadow-elevation-2 lg:p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-warning text-on-warning shadow-soft transition-transform duration-normal group-hover:scale-110">
                  <Clock size={13} />
                </div>
                <span className="truncate text-[11px] font-semibold leading-tight text-warning-strong">
                  قاربت على الانتهاء
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="font-dash text-xl font-black tabular-nums leading-none text-main lg:text-2xl">
                  {lowCount}
                </span>
                <span className="text-[11px] font-semibold text-muted">طلاب</span>
              </div>
              <p className="mt-1 text-[10px] font-semibold leading-tight text-warning-strong">
                متبقي حصتان أو أقل
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
