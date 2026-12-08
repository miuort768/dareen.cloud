import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuthStore } from '../../../store/authStore'
import { useDashboardData } from '../hooks/useDashboardData'
import { ExecutiveDashboard } from '../components/executive/ExecutiveDashboardLayout'
import { MobileDashboardView } from '../components/MobileDashboardView'
import { Skeleton } from '../../../shared/components/ui'
import { useDeviceWidth } from '../../../shared/hooks/useDeviceWidth'
import { AlertCircle } from 'lucide-react'
import { useAcademicYear } from '../../../context/useApp'

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06 } },
}

export const Dashboard = () => {
  useEffect(() => {
    document.title = 'لوحة التحكم | دارين السابعة للتعليم والتدريب'
  }, [])
  const currentUser = useAuthStore((s) => s.currentUser)
  const academicYear = useAcademicYear()
  const device = useDeviceWidth()

  const {
    stats,
    todaySessions,
    monthlyData,
    lowBalanceStudents,
    tasks,
    loading,
    rawStudents,
    rawSessions,
    rawStudentInvoices,
    fetchDashboardData,
  } = useDashboardData(currentUser)

  if (
    !currentUser ||
    (!currentUser.permissions?.includes('*') && !currentUser.permissions?.includes('dashboard'))
  ) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-error-soft">
            <AlertCircle size={28} className="text-error" />
          </div>
          <h2 className="mb-2 text-lg font-normal text-main">لا تملك صلاحية الوصول</h2>
          <p className="mb-4 text-sm text-muted">
            ليس لديك صلاحية لعرض لوحة التحكم. يرجى التواصل مع مدير النظام.
          </p>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex h-8 items-center justify-center rounded-lg border-2 border-primary/30 px-3.5 text-xs font-light text-primary transition-colors duration-normal hover:border-primary/60 hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus active:scale-[0.98]"
          >
            العودة
          </button>
        </div>
      </div>
    )
  }

  return (
    <AnimatePresence mode="wait">
      {loading ? (
        <motion.div
          key="loading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="min-h-full bg-background"
          dir="rtl"
        >
          {device === 'mobile' ? (
            <div className="mx-auto block max-w-page space-y-4 px-2.5 pt-3 sm:px-4 md:hidden">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-6 w-40" />
                </div>
                <Skeleton className="h-[54px] w-[54px] rounded-full" />
              </div>
              <div className="flex gap-2.5 overflow-hidden">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton
                    key={`skel-mob-${i}`}
                    className="h-[88px] w-[108px] shrink-0 rounded-2xl"
                  />
                ))}
              </div>
              <Skeleton className="h-[120px] rounded-2xl" />
              <Skeleton className="h-[180px] rounded-2xl" />
            </div>
          ) : (
            <div className="relative z-10 mx-auto hidden max-w-page space-y-6 px-6 md:block">
              <Skeleton className="h-[180px] rounded-2xl" />
              <div className="grid grid-cols-4 gap-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={`skel-kpi-${i}`}
                    className="rounded-2xl border border-border bg-card p-5 shadow-elevation-1"
                  >
                    <Skeleton className="mb-3 h-10 w-10 rounded-xl" />
                    <Skeleton className="mb-1 h-8 w-24" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-6">
                <Skeleton className="h-[280px] rounded-2xl" />
                <Skeleton className="h-[280px] rounded-2xl" />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <Skeleton className="h-60 rounded-2xl" />
                <Skeleton className="h-60 rounded-2xl" />
              </div>
            </div>
          )}
        </motion.div>
      ) : (
        <motion.div
          key="content"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="relative min-h-full bg-background font-admin"
          dir="rtl"
        >
          {/* Subtle ambient lighting for luxury admin depth */}
          <div
            className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(109,40,217,0.06),transparent_70%)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none fixed -start-48 top-1/3 -z-10 h-96 w-96 rounded-full bg-primary/5 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="bg-accent/5 pointer-events-none fixed -end-48 top-2/3 -z-10 h-96 w-96 rounded-full blur-3xl"
            aria-hidden="true"
          />
          {device === 'mobile' ? (
            /* Mobile */
            <div className="block md:hidden">
              <MobileDashboardView
                currentUser={currentUser}
                stats={stats}
                todaySessions={todaySessions}
                monthlyData={monthlyData}
                lowBalanceStudents={lowBalanceStudents}
                tasks={tasks}
                rawStudents={rawStudents}
                rawSessions={rawSessions}
                rawStudentInvoices={rawStudentInvoices}
                onRefresh={fetchDashboardData}
              />
            </div>
          ) : (
            /* Desktop */
            <div className="relative z-10 mx-auto hidden max-w-page px-4 sm:px-6 md:block">
              <ExecutiveDashboard
                academicYear={academicYear}
                userName={currentUser?.name || currentUser?.username}
              />
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default Dashboard
