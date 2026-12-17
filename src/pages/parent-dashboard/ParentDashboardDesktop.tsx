import { motion } from 'framer-motion'
import { getRankByPoints, STUDENT_RANKS } from '../../shared/utils/ranks'
import { fadeUp } from '../../shared/animations/fadeUp'
import { GreetingStrip } from './GreetingStrip'
import { LiveNowBanner } from './LiveNowBanner'
import { ChildSwitcher } from './ChildSwitcher'
import { ChildPanel } from './ChildPanel'
import { TodayTimeline } from './TodayTimeline'
import { WeeklyPulse } from './WeeklyPulse'
import { PointsActivityCard } from './PointsActivityCard'
import { SupportStrip } from './SupportStrip'
import { AnnouncementsBanner } from '../../shared/components/AnnouncementsBanner'
import { SessionCallAlert } from '../../components/ui/SessionCallAlert'
import type { ParentDashboardProps } from './types'
import type { Student } from '../../types'

interface ShellProps extends ParentDashboardProps {
  childNames: Record<string, string>
}

export const ParentDashboardDesktop = ({
  adminPhone,
  children: kids,
  allPointLogs,
  activeTimers,
  childStats,
  timeline,
  weekly,
  points,
  selectedChildId,
  onSelectChild,
  formatTime,
  childNames,
}: ShellProps) => {
  const rank = getRankByPoints(points, STUDENT_RANKS)
  const subjectCount = kids.reduce((sum, c) => sum + (c.enrollments?.length || 0), 0)
  const selectedChild: Student | undefined = kids.find((c) => c.id === selectedChildId) ?? kids[0]

  return (
    <div
      className="min-h-screen bg-background font-parent transition-colors duration-slow"
      dir="rtl"
    >
      <div className="mx-auto max-w-page space-y-6 px-2.5 pb-12 pt-2 sm:px-4 md:px-6 md:pt-4">
        <motion.div {...fadeUp(0)}>
          <GreetingStrip
            childCount={kids.length}
            subjectCount={subjectCount}
            todayCount={weekly.todayCount}
            attendanceRate={weekly.attendanceRate}
          />
        </motion.div>

        <motion.div {...fadeUp(0.05)}>
          <LiveNowBanner
            activeTimers={activeTimers}
            childNames={childNames}
            formatTime={formatTime}
          />
        </motion.div>

        <motion.div {...fadeUp(0.08)}>
          <WeeklyPulse stats={weekly} />
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-6 md:col-span-1 lg:col-span-8">
            {kids.length > 0 && (
              <>
                <motion.div {...fadeUp(0.1)}>
                  <ChildSwitcher
                    children={kids}
                    selectedId={selectedChildId}
                    onSelect={onSelectChild}
                  />
                </motion.div>
                <motion.div {...fadeUp(0.15)}>
                  {selectedChild && (
                    <ChildPanel
                      key={selectedChild.id}
                      child={selectedChild}
                      stats={
                        childStats[selectedChild.id] || {
                          attendanceRate: 0,
                          completed: 0,
                          cancelled: 0,
                          sessionsUsed: 0,
                          sessionsTotal: 0,
                          progress: 0,
                          nextSession: null,
                          notes: [],
                        }
                      }
                    />
                  )}
                </motion.div>
              </>
            )}
          </div>

          <div className="space-y-6 md:col-span-1 lg:sticky lg:top-20 lg:col-span-4 lg:self-start">
            <motion.div {...fadeUp(0.12)}>
              <PointsActivityCard
                points={points}
                rankName={rank.name}
                rankIcon={rank.icon}
                logs={allPointLogs}
              />
            </motion.div>
            <motion.div {...fadeUp(0.24)}>
              <SupportStrip adminPhone={adminPhone} />
            </motion.div>
            <motion.div {...fadeUp(0.26)}>
              <SessionCallAlert />
            </motion.div>
            <motion.div {...fadeUp(0.28)}>
              <AnnouncementsBanner
                href="/parent-announcements"
                label="إعلانات الأكاديمية"
                description="آخر الإعلانات والتنبيهات الموجهة لأولياء الأمور"
                variant="classic"
              />
            </motion.div>
            <motion.div {...fadeUp(0.3)}>
              <TodayTimeline items={timeline} compact />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
