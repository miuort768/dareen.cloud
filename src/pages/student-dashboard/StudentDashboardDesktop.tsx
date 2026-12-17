import { motion } from 'framer-motion'
import { getRankByPoints, getNextRank, STUDENT_RANKS } from '../../shared/utils/ranks'
import { fadeUp } from '../../shared/animations/fadeUp'
import { periodLabel } from '../../features/attendance/utils/slotUtils'
import type {
  StudentDashboardData,
  Session,
  PointLog,
  StudentStats,
  TodayTimelineItem,
  NextSessionInfo,
  SubjectProgress,
} from './types'
import { GreetingStrip } from './GreetingStrip'
import { NextSessionRadar } from './NextSessionRadar'
import { TodayTimeline } from './TodayTimeline'
import { SubjectsBoard } from './SubjectsBoard'
import { RankJourney } from './RankJourney'
import { PointsFeed } from './PointsFeed'
import { InvoicesStrip } from './InvoicesStrip'
import { LiveSessionBanner, type StudentActiveSession } from './LiveSessionBanner'
import { KpiStrip } from './KpiStrip'
import { StudentSupportStrip } from './StudentSupportStrip'
import { AnnouncementsBanner } from '../../shared/components/AnnouncementsBanner'
import { SessionCallAlert } from '../../components/ui/SessionCallAlert'

interface ShellProps {
  studentData: StudentDashboardData | null
  sessions: Session[]
  pointLogs: PointLog[]
  stats: StudentStats
  todayItems: TodayTimelineItem[]
  nextSession: NextSessionInfo | null
  subjects: SubjectProgress[]
  activeSession: StudentActiveSession | null
}

export const StudentDashboardDesktop = ({
  studentData,
  sessions,
  pointLogs,
  stats,
  todayItems,
  nextSession,
  subjects,
  activeSession,
}: ShellProps) => {
  const points = studentData?.totalPoints || 0
  const rank = getRankByPoints(points, STUDENT_RANKS)
  const nextRank = getNextRank(points, STUDENT_RANKS)
  const recentSessions = sessions.slice(0, 3)
  const nextSessionLabel = nextSession
    ? nextSession.isToday
      ? `اليوم ${nextSession.hour} ${periodLabel(nextSession.period, true)}`
      : `${nextSession.day} ${nextSession.hour} ${periodLabel(nextSession.period, true)}`
    : null

  return (
    <div
      className="min-h-screen bg-background font-student transition-colors duration-slow"
      dir="rtl"
    >
      <div className="mx-auto max-w-page space-y-6 px-2.5 pb-12 pt-4 sm:px-4 md:px-6">
        <motion.div {...fadeUp(0)}>
          <GreetingStrip
            name={studentData?.name || 'الطالب'}
            grade={studentData?.grade || ''}
            attendanceRate={stats.attendanceRate}
            sessionsUsed={stats.sessionsUsed}
            sessionsTotal={stats.sessionsTotal}
            nextSessionLabel={nextSessionLabel}
          />
        </motion.div>

        <motion.div {...fadeUp(0.03)}>
          <KpiStrip stats={stats} />
        </motion.div>

        <LiveSessionBanner session={activeSession} />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-6 md:col-span-1 lg:col-span-8">
            <motion.div {...fadeUp(0.05)}>
              <NextSessionRadar session={nextSession} />
            </motion.div>

            <motion.div {...fadeUp(0.1)}>
              <TodayTimeline items={todayItems} />
            </motion.div>

            {subjects.length > 0 && (
              <motion.div {...fadeUp(0.15)}>
                <SubjectsBoard subjects={subjects} />
              </motion.div>
            )}
          </div>

          <div className="space-y-6 md:col-span-1 lg:sticky lg:top-20 lg:col-span-4 lg:self-start">
            <motion.div {...fadeUp(0.08)}>
              <RankJourney
                points={points}
                rank={rank}
                nextRankName={nextRank.next?.name || null}
                pointsNeeded={nextRank.pointsNeeded}
              />
            </motion.div>

            <motion.div {...fadeUp(0.14)}>
              <PointsFeed pointLogs={pointLogs} recentSessions={recentSessions} />
            </motion.div>

            <motion.div {...fadeUp(0.2)}>
              <InvoicesStrip />
            </motion.div>

            <motion.div {...fadeUp(0.22)}>
              <SessionCallAlert />
            </motion.div>

            <motion.div {...fadeUp(0.24)}>
              <AnnouncementsBanner
                href="/announcements"
                label="الإعلانات"
                description="اطلع على آخر التنبيهات والإعلانات العامة"
                variant="classic"
              />
            </motion.div>

            <motion.div {...fadeUp(0.28)}>
              <StudentSupportStrip />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}
