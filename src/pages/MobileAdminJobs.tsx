import {
  Briefcase,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  MessageCircle,
  Phone,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { cn } from '../lib/utils'

interface JobApplication {
  id: string
  name: string
  phone?: string
  whatsapp?: string
  position?: string
  subject?: string
  contacted?: boolean
  createdAt?: string
  notes?: string
  experience?: string
}

interface MobileAdminJobsProps {
  apps: JobApplication[]
  filtered: JobApplication[]
  loading: boolean
  search: string
  onSearchChange: (val: string) => void
  subjectFilter: string
  onSubjectFilterChange: (val: string) => void
  subjects: string[]
  pendingCount: number
  contactedCount: number
  onContacted: (id: string) => void
  onDelete: (id: string) => void
  onDeleteAll: () => void
  onExportCsv: () => void
  onExportPdf: () => void
}

export const MobileAdminJobs = ({
  apps,
  filtered,
  loading,
  search,
  onSearchChange,
  subjectFilter,
  onSubjectFilterChange,
  subjects,
  pendingCount,
  contactedCount,
  onContacted,
  onDelete,
  onDeleteAll,
  onExportCsv,
  onExportPdf,
}: MobileAdminJobsProps) => {
  return (
    <div className="space-y-4 pb-24 pt-2 md:hidden" dir="rtl">
      {/* Mobile App Header */}
      <div className="px-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-main">طلبات التوظيف</h1>
            <p className="mt-0.5 text-xs text-muted">{apps.length} طلب مسجل</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onExportCsv}
              aria-label="تصدير CSV"
              className="active:bg-surface-active flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-main shadow-elevation-1"
            >
              <Download size={16} />
            </button>
            <button
              type="button"
              onClick={onExportPdf}
              aria-label="تصدير PDF"
              className="active:bg-surface-active flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-main shadow-elevation-1"
            >
              <FileText size={16} />
            </button>
            <button
              type="button"
              onClick={onDeleteAll}
              aria-label="حذف الكل"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-error text-on-error shadow-elevation-1 active:opacity-90"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>

        {/* Compact Stat Pills */}
        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className="rounded-2xl border border-border bg-card p-3 shadow-elevation-1">
            <span className="text-[11px] font-medium text-muted">الإجمالي</span>
            <p className="mt-0.5 font-dash text-lg font-black text-main">{apps.length}</p>
          </div>
          <div className="border-warning/20 bg-warning-soft/50 rounded-2xl border p-3">
            <span className="text-[11px] font-medium text-warning-strong">قيد المراجعة</span>
            <p className="mt-0.5 font-dash text-lg font-black text-warning-strong">
              {pendingCount}
            </p>
          </div>
          <div className="border-success/20 bg-success-soft/50 rounded-2xl border p-3">
            <span className="text-[11px] font-medium text-success-strong">تم التواصل</span>
            <p className="mt-0.5 font-dash text-lg font-black text-success-strong">
              {contactedCount}
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mt-3">
          <Search
            size={15}
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="ابحث بالاسم، الهاتف، التخصص..."
            className="h-11 w-full rounded-xl border border-border bg-card pe-9 ps-10 text-sm text-main outline-none transition-all placeholder:text-muted focus:border-primary/50 focus:ring-2 focus:ring-primary/10"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="مسح البحث"
              className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Subject Filter Chips */}
        <div className="scrollbar-none mt-2.5 flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onSubjectFilterChange('')}
            className={cn(
              'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors',
              !subjectFilter
                ? 'bg-primary text-on-primary shadow-elevation-1'
                : 'border border-border bg-card text-muted',
            )}
          >
            الكل
          </button>
          {subjects.map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => onSubjectFilterChange(subj)}
              className={cn(
                'shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors',
                subjectFilter === subj
                  ? 'bg-primary text-on-primary shadow-elevation-1'
                  : 'border border-border bg-card text-muted',
              )}
            >
              {subj}
            </button>
          ))}
        </div>
      </div>

      {/* Applications List */}
      <div className="space-y-3 px-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-2xl border border-border bg-card p-4"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-10 text-center">
            <Briefcase size={28} className="mx-auto mb-2 text-muted" />
            <p className="text-xs font-bold text-muted">لا توجد طلبات توظيف مطابقة</p>
          </div>
        ) : (
          filtered.map((app) => {
            const waNumber = (app.whatsapp || app.phone || '').replace(/[^0-9]/g, '')
            return (
              <div
                key={app.id}
                className="overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-elevation-1"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-black text-main">{app.name}</h3>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {[app.position, app.subject].filter(Boolean).join(' • ') || 'متقدم للعمل'}
                    </p>
                  </div>
                  <span
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold',
                      app.contacted
                        ? 'bg-success-soft text-success-strong'
                        : 'bg-warning-soft text-warning-strong',
                    )}
                  >
                    {app.contacted ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                    {app.contacted ? 'تم التواصل' : 'قيد المراجعة'}
                  </span>
                </div>

                {(app.experience || app.notes) && (
                  <p className="mt-2.5 line-clamp-2 rounded-xl bg-surface p-2.5 text-xs leading-relaxed text-muted">
                    {app.experience || app.notes}
                  </p>
                )}

                <div className="border-border/60 mt-3 flex items-center gap-2 border-t pt-3">
                  {waNumber && (
                    <a
                      href={`https://wa.me/${waNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-success text-xs font-bold text-on-success shadow-elevation-1"
                    >
                      <MessageCircle size={14} />
                      <span>واتساب</span>
                    </a>
                  )}
                  {app.phone && (
                    <a
                      href={`tel:${app.phone}`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-main"
                      aria-label="اتصال"
                    >
                      <Phone size={15} />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onContacted(app.id)}
                    className={cn(
                      'flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition-colors',
                      app.contacted
                        ? 'border-border bg-surface text-muted'
                        : 'border-primary/20 bg-primary-soft text-primary',
                    )}
                  >
                    <CheckCircle2 size={14} />
                    <span>{app.contacted ? 'إلغاء التواصل' : 'تم التواصل'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(app.id)}
                    aria-label="حذف الطلب"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-error-soft text-error"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
