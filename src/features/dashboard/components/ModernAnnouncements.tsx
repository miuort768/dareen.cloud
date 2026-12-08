import { useState, useEffect, useMemo, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, AlertTriangle, X, Check, RefreshCw } from 'lucide-react'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'
import { Button } from '../../../shared/components/ui'
import { useDialogFocus } from '../../../shared/hooks/useDialogFocus'
import { Badge } from '../../../shared/components/ui'
import { announcementTypeOf } from '../../announcements/types'
import type { Announcement } from '../../announcements/types'

const DISMISSED_KEY = 'dismissed_announcements'

/** قراءة آمنة لقائمة المُسلَّم منها — لا تكسر الشجرة عند قيمة تالفة */
const loadDismissedIds = (): string[] => {
  try {
    const saved = localStorage.getItem(DISMISSED_KEY)
    if (!saved) return []
    const parsed = JSON.parse(saved)
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

export const ModernAnnouncements = () => {
  const [rawAnnouncements, setRawAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [dismissedIds, setDismissedIds] = useState<string[]>(loadDismissedIds)
  const [currentIndex, setCurrentIndex] = useState(0)
  // الإعلان المثبّت للإقرار — يمنع تبديل المحتوى أثناء الدوران التلقائي
  const [ackTarget, setAckTarget] = useState<Announcement | null>(null)

  // جلب واحد فقط — بلا عاصفة refetch عند كل استبعاد
  useEffect(() => {
    let cancelled = false
    const fetchAnnouncements = async () => {
      try {
        const data = await api.get<Announcement[]>('/announcements')
        if (!cancelled) setRawAnnouncements(data?.filter((a) => a.isActive) || [])
      } catch (err) {
        console.error('Error fetching announcements:', err)
        if (!cancelled) setError(true)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchAnnouncements()
    return () => {
      cancelled = true
    }
  }, [])

  const announcements = useMemo(
    () => rawAnnouncements.filter((a) => !dismissedIds.includes(a.id)),
    [rawAnnouncements, dismissedIds],
  )

  // إبقاء الفهرس داخل الحدود بعد أي تغيير للقائمة
  useEffect(() => {
    setCurrentIndex((prev) =>
      announcements.length === 0 ? 0 : Math.min(prev, announcements.length - 1),
    )
  }, [announcements.length])

  // دوران تلقائي كل 8 ثوانٍ — يتوقف أثناء نافذة الإقرار (WCAG 2.2.2)
  useEffect(() => {
    if (ackTarget !== null || announcements.length <= 1) return
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % announcements.length)
    }, 8000)
    return () => clearInterval(timer)
  }, [announcements.length, ackTarget])

  const current = announcements[currentIndex]

  const handleDismiss = useCallback((target: Announcement) => {
    setDismissedIds((prev) => {
      const updated = [...prev, target.id]
      try {
        localStorage.setItem(DISMISSED_KEY, JSON.stringify(updated))
      } catch (e) {
        console.error('Failed persisting dismissal', e)
      }
      return updated
    })
    setAckTarget(null)
    setCurrentIndex(0)
  }, [])

  const { containerRef, handleKeyDown } = useDialogFocus(!!ackTarget, () => setAckTarget(null))

  if (loading || (!error && announcements.length === 0)) return null

  if (error) {
    return (
      <div
        dir="rtl"
        className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4 dark:border-primary/20"
      >
        <div className="flex items-center gap-2 text-xs font-normal text-error">
          <AlertTriangle size={14} />
          تعذر تحميل الإعلانات
        </div>
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 rounded-lg text-xs font-normal"
          onClick={() => window.location.reload()}
        >
          <RefreshCw size={12} /> إعادة
        </Button>
      </div>
    )
  }

  if (!current) return null

  const type = announcementTypeOf(current.type)
  const TypeIcon = type.icon

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-border bg-card font-dash shadow-elevation-1 shadow-primary/10 dark:border-primary/20 dark:bg-card',
        current.type === 'urgent' && 'border-s-4 border-s-error',
        current.type === 'holiday' && 'border-s-4 border-s-warning',
        current.type === 'event' && 'border-s-4 border-s-info',
      )}
      dir="rtl"
    >
      {/* الرأس: النوع + العداد + التنقل */}
      <div
        className="flex items-center justify-between gap-2 border-b border-border px-4 py-2"
        style={{ backgroundColor: type.cssVar.bg }}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              'flex items-center gap-1.5 rounded-lg border border-transparent px-2 py-1 text-micro font-normal',
              type.badge,
            )}
          >
            <TypeIcon size={12} />
            <span className="truncate">{type.label}</span>
          </span>
          {announcements.length > 1 && (
            <span className="shrink-0 rounded-md bg-primary-soft px-1.5 py-0.5 text-[11px] font-normal tabular-nums text-primary">
              {currentIndex + 1} / {announcements.length}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {announcements.length > 1 && (
            <>
              <Button
                variant="outline"
                size="icon"
                onClick={() =>
                  setCurrentIndex(
                    (prev) => (prev - 1 + announcements.length) % announcements.length,
                  )
                }
                aria-label="الإعلان السابق"
                className="h-7 w-7 rounded-lg"
              >
                <ChevronRight size={13} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentIndex((prev) => (prev + 1) % announcements.length)}
                aria-label="الإعلان التالي"
                className="h-7 w-7 rounded-lg"
              >
                <ChevronLeft size={13} />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* المحتوى القابل للنقر للإقرار */}
      <button
        type="button"
        onClick={() => setAckTarget(current)}
        aria-haspopup="dialog"
        className="group relative block w-full cursor-pointer p-5 text-start transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus"
      >
        <div key={current.id} className="flex items-start gap-3">
          <div
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
              type.iconBg,
            )}
          >
            <TypeIcon size={17} className={type.iconText} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="truncate text-sm font-medium leading-tight text-main">
                {current.title}
              </h4>
              <Badge
                variant="outline"
                className={cn(
                  'h-5 shrink-0 rounded-lg border px-1.5 text-[11px] font-normal',
                  type.badge,
                )}
              >
                {current.date}
              </Badge>
            </div>
            <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-muted">
              {current.content}
            </p>
          </div>
        </div>
      </button>

      {/* شريط التقدم تحت أزرار التنقل / صف الرأس فعلياً — نضعه مباشرة تحت المحتوى؟ لا. حسب الطلب: تحت أزرار التنقل. أفضل موضع: بعد النافذة أو قبلها؛ لكن الرأس هو الذي يحتوي الأزرار. لذا نضع شريط التقدم بالعرض متساوي مع المحتوى داخل البطانة بدل خارجها. */}
      <div className="border-t border-border px-5 pb-1.5 pt-1.5">
        <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-surface dark:bg-hover">
          <div
            className="absolute start-0 top-0 h-full rounded-full bg-gradient-to-r from-primary via-primary-deep to-primary-hover transition-colors duration-500"
            style={{ width: `${((currentIndex + 1) / announcements.length) * 100}%` }}
          />
        </div>
      </div>

      {/* نافذة تأكيد القراءة — مثبتة على الإعلان المفتوح */}
      {ackTarget &&
        createPortal(
          <div
            ref={containerRef}
            onKeyDown={handleKeyDown}
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 backdrop-blur-sm md:items-center md:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="تأكيد قراءة الإعلان"
            onClick={() => setAckTarget(null)}
          >
            <div
              className="w-full max-w-lg rounded-2xl border border-border bg-card p-5 shadow-elevation-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-5 flex items-center gap-3">
                <div
                  className={cn(
                    'flex h-12 w-12 items-center justify-center rounded-xl',
                    ackTarget && announcementTypeOf(ackTarget.type).iconBg,
                  )}
                >
                  {(() => {
                    const AckIcon = announcementTypeOf(ackTarget.type).icon
                    return (
                      <AckIcon size={22} className={announcementTypeOf(ackTarget.type).iconText} />
                    )
                  })()}
                </div>
                <div>
                  <h3 className="text-base font-normal leading-tight text-main">تأكيد القراءة</h3>
                  <p className="mt-0.5 text-micro font-medium text-muted">إشعار الامتثال</p>
                </div>
                <button
                  onClick={() => setAckTarget(null)}
                  aria-label="إغلاق"
                  className="ms-auto flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-muted transition-colors hover:bg-hover hover:text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus md:h-9 md:w-9"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="mb-5 rounded-xl border-s-4 border-primary bg-surface p-4">
                <p className="text-sm font-normal leading-relaxed text-main">«{ackTarget.title}»</p>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">
                  {ackTarget.content}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  data-autofocus
                  onClick={() => handleDismiss(ackTarget)}
                  className="h-10 gap-1.5 rounded-xl text-xs font-normal"
                >
                  <Check size={14} />
                  موافق، تم الاطلاع
                </Button>
                <Button
                  onClick={() => setAckTarget(null)}
                  variant="outline"
                  className="h-10 gap-1.5 rounded-xl text-xs font-normal"
                >
                  <X size={14} />
                  إغلاق
                </Button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
