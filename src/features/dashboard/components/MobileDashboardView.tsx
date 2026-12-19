import { useState, useMemo, useRef } from 'react'
import { motion } from 'framer-motion'
import {
  Loader2,
  Sparkles,
  Zap,
  CalendarCheck,
  Wallet,
  BellRing,
  Activity,
  UserPlus,
  Receipt,
  UserCheck,
  ListTodo,
  Megaphone,
  FileText,
  Calendar,
  Users,
  Sparkle,
  Building2,
  Crown,
  BookOpen,
  BarChart3,
  Star,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { Session } from '../../../types'
import type { User } from '../../../types/auth'
import type { DashboardStats, DashboardMonthData, DashboardTask, LowBalanceStudent } from '../types'
import {
  MobileSectionHeader,
  usePullToRefresh,
  OverviewHeader,
  OverviewHero,
  OverviewSearchFilter,
  OverviewCategoryPills,
  OverviewFeaturedCard,
  OverviewPromoBanner,
  MobileMetricGrid,
  MobileQuickActionsRow,
  type OverviewCategoryItem,
} from '../../../shared/components/mobile'
import { cn } from '@/lib/utils'
import { StatChipsRow } from './StatChipsRow'
import { TodaysFocus } from './TodaysFocus'
import { MoneyStrip } from './MoneyStrip'
import { FinanceOverview } from './FinanceOverview'
import { NotificationsCenter } from './NotificationsCenter'
import { ActivityTimeline } from './ActivityTimeline'

type LooseTask = { status?: string }

interface MobileDashboardViewProps {
  currentUser: User | null
  stats: DashboardStats
  todaySessions: Session[]
  monthlyData: DashboardMonthData[]
  lowBalanceStudents: LowBalanceStudent[]
  tasks: LooseTask[]
  rawStudents: unknown[]
  rawSessions: unknown[]
  rawStudentInvoices: unknown[]
  onRefresh: () => Promise<void> | void
}

const asTasks = (tasks: LooseTask[]) => tasks as DashboardTask[]
const asRecordList = (list: unknown[]) => list as Record<string, unknown>[]
const asTimelineSessions = (list: unknown[]) =>
  list as { id: string; studentName: string; date?: string; status?: string }[]

const ACTIONS = [
  { label: 'طالب جديد', icon: UserPlus, path: '/students', tone: 'bg-primary text-on-primary' },
  {
    label: 'تسجيل حضور',
    icon: UserCheck,
    path: '/attendance',
    tone: 'bg-success text-on-success',
  },
  {
    label: 'الفواتير',
    icon: Receipt,
    path: '/student-invoices',
    tone: 'bg-warning text-on-warning',
  },
  { label: 'المهام', icon: ListTodo, path: '/tasks', tone: 'bg-info text-on-info' },
  {
    label: 'إعلان جديد',
    icon: Megaphone,
    path: '/announcements',
    tone: 'bg-accent text-on-accent',
  },
  { label: 'التقارير', icon: FileText, path: '/reports', tone: 'bg-main text-inverse' },
]

export const MobileDashboardView = ({
  currentUser,
  stats,
  todaySessions,
  monthlyData,
  lowBalanceStudents,
  tasks,
  rawStudents,
  rawSessions,
  rawStudentInvoices,
  onRefresh,
}: MobileDashboardViewProps) => {
  const navigate = useNavigate()
  const { isRefreshing, pullDistance, handlers } = usePullToRefresh({ onRefresh })
  const quickActionsRef = useRef<HTMLDivElement>(null)

  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')

  const firstName = (currentUser?.name || 'المدير').split(' ')[0] || 'المدير'
  const pendingNotificationCount =
    (stats.lowBalanceCount || 0) + tasks.filter((t) => t.status !== 'completed').length

  const categories: OverviewCategoryItem[] = useMemo(
    () => [
      { id: 'all', label: 'الكل', icon: Sparkle },
      { id: 'sessions', label: 'الحصص', icon: Calendar, count: todaySessions.length },
      { id: 'students', label: 'الطلاب', icon: Users, count: stats.studentsCount },
      { id: 'finance', label: 'المالية', icon: Wallet, count: stats.pendingInvoices },
      { id: 'tasks', label: 'المهام', icon: ListTodo, count: tasks.length },
    ],
    [todaySessions.length, stats.studentsCount, stats.pendingInvoices, tasks.length],
  )

  // Filter today's sessions for the featured cards grid
  const filteredSessions = useMemo(() => {
    let list = todaySessions
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim()
      list = list.filter(
        (s) =>
          s.studentName?.toLowerCase().includes(q) ||
          s.subject?.toLowerCase().includes(q) ||
          s.time?.toLowerCase().includes(q),
      )
    }
    return list
  }, [todaySessions, searchQuery])

  const scrollToQuickActions = () => {
    quickActionsRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div
      {...handlers}
      className="overview-mobile-scope min-h-full bg-background pb-8 font-sans text-main"
      dir="rtl"
    >
      {/* Pull To Refresh Indicator */}
      <motion.div
        animate={{ height: isRefreshing ? 48 : pullDistance }}
        className="flex items-center justify-center overflow-hidden"
      >
        <div className="flex items-center gap-2.5 text-xs font-normal text-primary">
          {isRefreshing ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              <span>جاري التحديث...</span>
            </>
          ) : pullDistance > 45 ? (
            <>
              <Sparkles size={16} className="animate-pulse" />
              <span>أفلت للتحديث</span>
            </>
          ) : (
            <span className="text-muted">اسحب للتحديث</span>
          )}
        </div>
      </motion.div>

      <div className="mx-auto max-w-page space-y-4 px-3.5 pb-24 pt-1 sm:px-4">
        {/* 1. Petly Style Top Header */}
        <OverviewHeader
          appName="أكاديمية دارين"
          slogan="لوحة الإدارة والتحكم"
          logoIcon={<Building2 size={22} strokeWidth={2.2} className="text-on-accent" />}
          notificationCount={pendingNotificationCount}
          onNotificationClick={() => navigate('/announcements')}
          contextLabel="العام الدراسي الحالي 2024 - 2025"
        />

        {/* 2. Petly Style Hero Banner */}
        <OverviewHero
          badge="نظرة إدارية شاملة"
          badgeIcon={<Crown size={12} className="text-primary" />}
          title={`أهلاً بك، ${firstName}`}
          subtitle="متابعة دقيقة لكل الحصص والطلاب والتحصيلات المالية اليوم في مكان واحد."
          metric={{
            value: `${stats.attendanceRate}%`,
            label: 'نسبة الحضور',
          }}
          chips={[
            { label: 'حصص اليوم', value: todaySessions.length },
            { label: 'الطلاب', value: stats.studentsCount },
          ]}
          ctaText="إجراءات سريعة"
          onCtaClick={scrollToQuickActions}
          illustration={
            <div className="backdrop-blur-xs relative flex h-24 w-24 items-center justify-center rounded-[24px] border border-primary/25 bg-gradient-to-br from-primary/20 via-primary/10 to-surface p-3 text-primary shadow-elevation-2">
              <div className="absolute inset-1 rounded-[20px] border border-dashed border-primary/30" />
              <Crown size={42} strokeWidth={2} className="drop-shadow-xs" />
            </div>
          }
        />

        {/* 3. Search & Filter Bar */}
        <OverviewSearchFilter
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="ابحث عن حصة، طالب، أو مادة..."
        />

        {/* 4. Category Pills Row */}
        <OverviewCategoryPills
          categories={categories}
          activeId={activeCategory}
          onSelect={setActiveCategory}
        />

        {/* 4.1 Academy Finance Style Metric Grid (2x2) */}
        <MobileMetricGrid
          metrics={[
            {
              title: 'إجمالي الطلاب',
              value: stats.studentsCount,
              icon: Users,
              tone: 'primary',
              trend: { value: 'نشط', isUp: true },
              onClick: () => navigate('/students'),
            },
            {
              title: 'حصص اليوم',
              value: todaySessions.length,
              icon: CalendarCheck,
              tone: 'success',
              trend: { value: 'اليوم', isUp: true },
              onClick: () => navigate('/attendance'),
            },
            {
              title: 'نسبة الحضور',
              value: `${stats.attendanceRate}%`,
              icon: Activity,
              tone: 'accent',
              trend: { value: 'ممتاز', isUp: true },
              onClick: () => navigate('/attendance'),
            },
            {
              title: 'المهام المعلقة',
              value: tasks.length,
              icon: ListTodo,
              tone: 'warning',
              trend: { value: 'مهمة', isUp: false },
              onClick: () => navigate('/tasks'),
            },
          ]}
        />

        {/* 4.2 Quick Actions 4-Col Row */}
        <MobileQuickActionsRow
          title="إجراءات سريعة"
          actions={[
            { label: 'طالب جديد', icon: UserPlus, onClick: () => navigate('/students') },
            { label: 'تسجيل حضور', icon: UserCheck, onClick: () => navigate('/attendance') },
            { label: 'الفواتير', icon: Receipt, onClick: () => navigate('/student-invoices') },
            { label: 'التقارير', icon: FileText, onClick: () => navigate('/reports') },
          ]}
        />

        {/* 5. Featured Cards ("العناصر المميزة" / حصص اليوم) */}
        {(activeCategory === 'all' || activeCategory === 'sessions') && (
          <section>
            <div className="mb-2.5 flex items-center justify-between px-0.5">
              <div className="flex items-center gap-2">
                <span className="bg-accent/20 flex h-6 w-6 items-center justify-center rounded-lg text-accent">
                  <Star size={13} strokeWidth={2.5} className="fill-accent text-accent" />
                </span>
                <h3 className="text-sm font-medium text-main">حصص اليوم المميزة</h3>
              </div>
              <button
                type="button"
                onClick={() => navigate('/schedule')}
                className="text-xs font-normal text-accent hover:underline"
              >
                عرض الجدول الكل
              </button>
            </div>

            {filteredSessions.length > 0 ? (
              <div className="scrollbar-none -mx-3.5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3.5 pb-2 sm:mx-0 sm:px-0">
                {filteredSessions.slice(0, 4).map((s) => {
                  const isScheduled = s.status === 'scheduled' || !s.status
                  const isCompleted = s.status === 'completed'
                  return (
                    <OverviewFeaturedCard
                      key={s.id}
                      badge={{
                        label: isCompleted ? 'مكتملة' : isScheduled ? 'قادمة' : 'ملغاة',
                        tone: isCompleted ? 'success' : isScheduled ? 'info' : 'warning',
                      }}
                      title={s.studentName || 'طالب'}
                      subtitle={s.subject || 'جلسة تعليمية'}
                      meta={s.time ? `الساعة ${s.time}` : 'اليوم'}
                      highlight={s.time || 'اليوم'}
                      highlightLabel="موعد الحصة"
                      actionLabel="تفاصيل"
                      onClick={() => navigate('/attendance')}
                      visual={
                        <div className="flex flex-col items-center justify-center gap-1 text-primary">
                          <BookOpen size={26} strokeWidth={1.8} />
                          <span className="line-clamp-1 text-[11px] font-medium text-main">
                            {s.studentName}
                          </span>
                        </div>
                      }
                    />
                  )
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-border bg-card p-5 text-center shadow-elevation-1">
                <p className="text-xs font-normal text-muted">لا توجد حصص تطابق البحث حالياً</p>
              </div>
            )}
          </section>
        )}

        {/* 6. Quick Action App Launchers Grid */}
        <section ref={quickActionsRef}>
          <MobileSectionHeader title="إجراءات سريعة" icon={Zap} className="mb-2.5 px-0.5" />
          <div className="grid grid-cols-3 gap-2">
            {ACTIONS.map((action) => {
              const Icon = action.icon
              return (
                <button
                  key={action.label}
                  onClick={() => navigate(action.path)}
                  aria-label={action.label}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1.5 rounded-2xl px-1 py-3.5 outline-none transition-colors duration-normal hover:opacity-90 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.94]',
                    action.tone,
                  )}
                >
                  <Icon size={19} strokeWidth={1.9} />
                  <span className="text-[11px] font-normal leading-none">{action.label}</span>
                </button>
              )
            })}
          </div>
        </section>

        {/* 7. Petly Style Promo Banner */}
        <OverviewPromoBanner
          title="الإغلاق والتقارير الشهرية"
          subtitle="مراجعة الإيرادات والمصروفات والرواتب بدقة فائقة"
          icon={<BarChart3 size={24} className="text-accent" strokeWidth={2} />}
          onClick={() => navigate('/monthly-closing')}
          ariaLabel="الانتقال للإغلاق المالي"
        />

        {/* 8. Preserved Existing Panels */}
        {(activeCategory === 'all' || activeCategory === 'students') && (
          <StatChipsRow stats={stats} />
        )}

        {(activeCategory === 'all' ||
          activeCategory === 'sessions' ||
          activeCategory === 'tasks') && (
          <section>
            <MobileSectionHeader
              title="تركيز اليوم"
              subtitle={`${todaySessions.length} حصة · ${tasks.length} مهمة`}
              icon={CalendarCheck}
              className="mb-2"
            />
            <TodaysFocus
              todaySessions={todaySessions.map((s) => ({
                id: s.id,
                studentName: s.studentName || '',
                time: s.time || '',
                subject: s.subject,
                status: s.status,
              }))}
              tasks={asTasks(tasks)}
              lowBalanceCount={stats.lowBalanceCount}
            />
          </section>
        )}

        {(activeCategory === 'all' || activeCategory === 'finance') && (
          <section>
            <MobileSectionHeader title="المالية" icon={Wallet} className="mb-2" />
            <MoneyStrip stats={stats} />
            {monthlyData.length > 0 && (
              <div className="mt-2.5">
                <FinanceOverview monthlyData={monthlyData} showHeader={false} compact />
              </div>
            )}
          </section>
        )}

        {activeCategory === 'all' && (
          <>
            <section>
              <MobileSectionHeader title="التنبيهات" icon={BellRing} className="mb-2" />
              <NotificationsCenter
                tasks={asTasks(tasks)}
                lowBalanceStudents={lowBalanceStudents}
                students={asRecordList(rawStudents)}
                sessions={asRecordList(rawSessions)}
                studentInvoices={asRecordList(rawStudentInvoices)}
              />
            </section>

            <section>
              <MobileSectionHeader title="سجل النشاطات" icon={Activity} className="mb-2" />
              <ActivityTimeline
                sessions={asTimelineSessions(rawSessions)}
                tasks={asTasks(tasks)}
                showHeader={false}
              />
            </section>
          </>
        )}
      </div>
    </div>
  )
}
