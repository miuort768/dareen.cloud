import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle,
  FileText,
  AlignLeft,
  Search,
  Clock,
  Mail,
  Send,
  ArrowLeft,
  BookMarked,
  CheckCircle2,
  GraduationCap,
  Globe,
  Phone,
  ChevronDown,
  Languages,
  MessageCircle,
  X,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/utils'
import { api } from '../../lib/api'
import { useAcademyName } from '../../context/AppContext'
import { types, directTypes, curriculums, languages } from './LibraryConfig'
import { AdBanner } from './AdBanner'
import { AdSenseUnit } from './AdSenseUnit'
import { PlatformOffer } from './PlatformOffer'
import { BLOG_COUNTRIES, normalizePhoneInput } from './blogCustomers'
import type { BlogPost } from '../../data/blogPosts'

type TypeId = 'foundation' | 'solutions' | 'notes' | 'more'

interface TypeStyle {
  desc: string
  miniDesc: string
  badge: string
  iconWrap: string
  iconColor: string
  dot: string
  gradient: string
  linkColor: string
  countColor: string
  cardBg: string
  cardBorder: string
}

const TYPE_ICONS: Record<TypeId, LucideIcon> = {
  foundation: Languages,
  solutions: CheckCircle,
  notes: FileText,
  more: AlignLeft,
}

const TYPE_STYLES: Record<TypeId, TypeStyle> = {
  foundation: {
    desc: 'تعلم اللغات بأساليب متنوعة وتفاعلية',
    miniDesc: 'لغات متعددة للتعلم الذاتي',
    badge: 'bg-warning text-on-warning',
    iconWrap: 'bg-warning-soft',
    iconColor: 'text-warning',
    dot: 'bg-warning',
    gradient: 'from-warning-soft to-transparent',
    linkColor: 'text-warning',
    countColor: 'text-warning',
    cardBg: 'bg-card',
    cardBorder: 'border-border hover:border-warning',
  },
  solutions: {
    desc: 'حلول كاملة وموثوقة لكتب المناهج',
    miniDesc: 'حلول معتمدة لجميع الكتب',
    badge: 'bg-success text-on-success',
    iconWrap: 'bg-success-soft',
    iconColor: 'text-success',
    dot: 'bg-success',
    gradient: 'from-success-soft to-transparent',
    linkColor: 'text-success',
    countColor: 'text-success',
    cardBg: 'bg-card',
    cardBorder: 'border-border hover:border-success',
  },
  notes: {
    desc: 'مذكرات وملخصات جاهزة للتحميل المباشر',
    miniDesc: 'ملخصات منظمة للمذاكرة',
    badge: 'bg-info text-on-info',
    iconWrap: 'bg-info-soft',
    iconColor: 'text-info',
    dot: 'bg-info',
    gradient: 'from-info-soft to-transparent',
    linkColor: 'text-info',
    countColor: 'text-info',
    cardBg: 'bg-card',
    cardBorder: 'border-border hover:border-info',
  },
  more: {
    desc: 'مزيد من الموارد والأدوات التعليمية المتنوعة',
    miniDesc: 'موارد تعليمية إضافية',
    badge: 'bg-primary text-on-primary',
    iconWrap: 'bg-primary-soft',
    iconColor: 'text-primary',
    dot: 'bg-primary',
    gradient: 'from-primary/5 to-transparent',
    linkColor: 'text-primary',
    countColor: 'text-primary',
    cardBg: 'bg-card',
    cardBorder: 'border-border hover:border-primary/40',
  },
}

const FALLBACK_STYLE: TypeStyle = {
  desc: '',
  miniDesc: '',
  badge: 'bg-primary text-on-primary',
  iconWrap: 'bg-primary-soft',
  iconColor: 'text-primary',
  dot: 'bg-primary',
  gradient: 'from-primary/5 to-transparent',
  linkColor: 'text-primary',
  countColor: 'text-primary',
  cardBg: 'bg-card',
  cardBorder: 'border-border hover:border-primary/40',
}

type SolidTone = 'primary' | 'success' | 'info' | 'warning' | 'error' | 'accent'

// Full saturated fills (text inherits on-<tone>) for the language & curriculum cards.
const SOLID_TONE: Record<SolidTone, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  success: 'bg-success text-on-success hover:bg-success-hover',
  info: 'bg-info text-on-info hover:bg-info-hover',
  warning: 'bg-warning text-on-warning hover:bg-warning-hover',
  error: 'bg-error text-on-error hover:bg-error-hover',
  accent: 'bg-accent text-on-accent hover:bg-accent-hover',
}

const LANGUAGE_TONE: Record<string, SolidTone> = {
  arabic: 'primary',
  english: 'success',
  french: 'info',
  spanish: 'warning',
}

const CURRICULUM_TONE: Record<string, SolidTone> = {
  kuwait: 'primary',
  qatar: 'success',
  oman: 'info',
  jordan: 'warning',
  uae: 'error',
  saudi: 'accent',
}

const getStyleFor = (post: BlogPost) => {
  const ct = (post.contentType || '') as TypeId
  const style = TYPE_STYLES[ct]
  if (style)
    return { style, label: types.find((t) => t.id === ct)?.name || ct, icon: TYPE_ICONS[ct] }
  return { style: FALLBACK_STYLE, label: post.category || 'مقالة', icon: FileText }
}

const formatDate = (date?: string) => {
  if (!date) return ''
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })
}

interface DesktopLibraryLandingProps {
  posts: BlogPost[]
  loading: boolean
  setSearchParams: (fn: (prev: URLSearchParams) => URLSearchParams) => void
}

export const DesktopLibraryLanding = ({
  posts,
  loading,
  setSearchParams,
}: DesktopLibraryLandingProps) => {
  const academyName = useAcademyName()
  const [search, setSearch] = useState('')
  const [country, setCountry] = useState('')
  const [phone, setPhone] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [subscribeError, setSubscribeError] = useState<string | null>(null)

  const goToType = (id: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      if (id === 'foundation') {
        next.set('type', id)
        next.set('view', 'languages')
        ;['curriculum', 'level', 'grade', 'term', 'subject'].forEach((k) => next.delete(k))
      } else if (directTypes.includes(id)) {
        next.set('type', id)
        next.set('view', 'results')
        ;['curriculum', 'level', 'grade', 'term', 'subject'].forEach((k) => next.delete(k))
      } else {
        next.set('type', id)
        next.set('view', 'curriculums')
        ;['level', 'grade', 'term', 'subject'].forEach((k) => next.delete(k))
      }
      return next
    })
  }

  const latestPosts = useMemo(() => {
    return [...posts].sort(
      (a, b) => new Date(b.date || '').getTime() - new Date(a.date || '').getTime(),
    )
  }, [posts])

  const searchQuery = search.trim().toLowerCase()
  const articles = useMemo(() => {
    const source = searchQuery ? posts : latestPosts
    return source
      .filter((p) => {
        if (!searchQuery) return true
        const typeName = types.find((t) => t.id === p.contentType)?.name || ''
        const haystack = [p.title, p.excerpt, p.category, p.keywords, typeName]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        return haystack.includes(searchQuery)
      })
      .slice(0, 6)
  }, [posts, latestPosts, searchQuery])

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { foundation: 0, solutions: 0, notes: 0, more: 0 }
    posts.forEach((p) => {
      const ct = p.contentType || ''
      if (counts[ct] !== undefined) {
        counts[ct] += 1
      } else {
        const cat = (p.category || '').toLowerCase()
        if (cat.includes('حل')) counts.solutions += 1
        else if (cat.includes('مذكر')) counts.notes += 1
        else if (cat.includes('تأسيس')) counts.foundation += 1
        else counts.more += 1
      }
    })
    return counts
  }, [posts])

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault()
    if (!country || !phone.trim()) return
    setSubmitting(true)
    setSubscribeError(null)
    try {
      await api.post('/blog-customers', { country, phone: phone.trim() })
      setSubscribed(true)
    } catch (err) {
      setSubscribeError(err instanceof Error ? err.message : 'حدث خطأ ما، حاول مرة أخرى')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative z-10 mx-auto max-w-[1400px] px-6 py-8 lg:px-10 lg:py-10">
      {/* ===== TOP HEADING ===== */}
      <section className="mb-5 text-center">
        <h1 className="mb-3 font-heading text-3xl font-normal text-main lg:text-4xl">
          مركز ملفات <span className="text-primary">{academyName}</span>
        </h1>
        <p className="mx-auto max-w-lg text-sm font-medium leading-relaxed text-muted">
          دليلك الشامل للتفوق الدراسي — أحدث المناهج، مذكرات، ملخصات، وحلول الكتب لجميع المراحل في
          الكويت وقطر والإمارات والسعودية.
        </p>
      </section>

      <AdBanner slot="belowTypesHero" className="mb-8" />

      {/* ===== MOST READ FILES ===== */}
      <section className="mb-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/10 bg-primary-soft px-3 py-1">
              <span className="text-[10px] font-light text-primary">الأكثر قراءة</span>
            </div>
            <h2 className="font-heading text-2xl font-normal text-main lg:text-3xl">
              الملفات الأكثر قراءة
            </h2>
            <p className="mt-1.5 text-sm font-medium text-muted">
              اختر القسم الذي يناسب احتياجك التعليمي
            </p>
          </div>
        </div>

        {/* Category cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {types.map((t) => {
            const s = TYPE_STYLES[t.id as TypeId]
            const count = categoryCounts[t.id] || 0
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => goToType(t.id)}
                className={cn(
                  'group relative overflow-hidden rounded-2xl border bg-card p-5 text-start transition-all duration-300',
                  'cursor-pointer hover:-translate-y-1 hover:shadow-elevation-3',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2',
                  s.cardBorder,
                )}
              >
                <div
                  className={cn(
                    'absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity duration-300 group-hover:opacity-100',
                    s.gradient,
                  )}
                />
                <div className="relative z-10">
                  <div className="mb-3 flex items-center justify-between">
                    <span
                      className={cn(
                        'flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-all duration-300 group-hover:scale-110 group-hover:shadow-elevation-3',
                        s.iconWrap,
                      )}
                    >
                      <t.icon size={22} className={s.iconColor} />
                    </span>
                    {t.id !== 'foundation' && (
                      <span
                        className={cn('rounded-lg px-2.5 py-1 text-[11px] font-light', s.badge)}
                      >
                        {count} مقال
                      </span>
                    )}
                  </div>
                  <h3 className="mb-1 text-base font-light text-main transition-colors duration-300 group-hover:text-primary">
                    {t.name}
                  </h3>
                  <p className="mb-3 text-[11px] font-medium leading-relaxed text-muted">
                    {s.miniDesc}
                  </p>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 text-xs font-light transition-all duration-300 group-hover:gap-2.5',
                      s.linkColor,
                    )}
                  >
                    تصفح المقالات
                    <ArrowLeft
                      size={12}
                      className="transition-transform duration-300 group-hover:-translate-x-1"
                    />
                  </span>
                </div>
              </button>
            )
          })}
        </div>

        <PlatformOffer className="mt-5" />
      </section>

      {/* ===== SEARCH BAR ===== */}
      <section className="mb-6">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary-deep to-primary-hover p-5 shadow-elevation-1">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
          <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
            <div className="flex items-center gap-3 lg:w-80 lg:shrink-0">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15 text-on-primary shadow-elevation-2 ring-1 ring-white/20 backdrop-blur-sm">
                <Search size={22} />
              </span>
              <div>
                <h2 className="font-heading text-base font-normal text-on-primary">
                  ابحث في المكتبة
                </h2>
                <p className="text-xs font-medium text-white/80">تصفح أحدث المقالات والملفات</p>
              </div>
            </div>
            <div className="relative min-w-0 flex-1">
              <Search
                size={18}
                className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-primary"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث عن مادة، كتاب، أو ملزمة..."
                aria-label="البحث في المكتبة"
                className="h-12 w-full rounded-full border border-white/30 bg-card py-3 pe-4 ps-11 text-sm text-main outline-none transition-all placeholder:text-muted hover:border-white/60 focus:border-white focus:ring-2 focus:ring-white/40 dark:border-white/15 [&::-moz-search-clear-button]:hidden [&::-webkit-search-cancel-button]:hidden"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="مسح البحث"
                  className="absolute end-3.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-muted transition-colors hover:bg-hover hover:text-error"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <AdBanner slot="belowSearch" className="mb-4" />
      <AdSenseUnit slot="belowSearch" className="mb-6" />

      {/* ===== ARTICLES + SIDEBAR ===== */}
      <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-5">
          {/* Popular Categories */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-elevation-1">
            <h3 className="mb-4 flex items-center gap-2.5 text-sm font-light text-main">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <BookMarked size={15} />
              </span>
              الأقسام
            </h3>
            <ul className="space-y-1">
              {types.map((t) => {
                const s = TYPE_STYLES[t.id as TypeId]
                const count = categoryCounts[t.id] || 0
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => goToType(t.id)}
                      className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-all duration-200 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          className={cn(
                            'h-2 w-2 shrink-0 rounded-full transition-transform duration-200 group-hover:scale-125',
                            s.dot,
                          )}
                        />
                        <span className="truncate text-sm font-normal text-main transition-colors group-hover:text-primary">
                          {t.name}
                        </span>
                      </span>
                      <span
                        className={cn(
                          'shrink-0 rounded-lg bg-surface px-2 py-0.5 text-[11px] font-light transition-colors',
                          s.countColor,
                        )}
                      >
                        {count}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="relative overflow-hidden rounded-2xl">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-bl from-primary-deep via-primary to-primary-deep dark:from-card dark:via-card dark:to-card" />
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.03]"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />

            <div className="relative p-5">
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
                <Mail size={18} />
              </span>
              <h3 className="mb-1 text-sm font-light text-on-primary dark:text-main">
                اشترك في النشرة التعليمية
              </h3>
              <p className="mb-4 text-[11px] font-medium leading-relaxed text-white/50">
                ليصلك جديد الكتب والمذكرات مباشرة على هاتفك.
              </p>
              {subscribed ? (
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-4 py-3">
                  <CheckCircle2 size={15} className="shrink-0 text-success" />
                  <span className="text-xs font-normal text-white">تم التسجيل بنجاح!</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="form-light space-y-2.5">
                  <div>
                    <label
                      className="mb-1 block text-[10px] font-normal text-white/40"
                      htmlFor="newsletter-country-d"
                    >
                      الدولة
                    </label>
                    <div className="relative">
                      <Globe
                        size={13}
                        className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted"
                      />
                      <select
                        id="newsletter-country-d"
                        required
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full cursor-pointer appearance-none rounded-xl border border-border bg-card py-2.5 pe-9 ps-8 text-sm text-main outline-none transition-all [color-scheme:light] focus:border-primary focus:ring-2 focus:ring-focus"
                      >
                        <option value="" disabled>
                          اختر الدولة
                        </option>
                        {BLOG_COUNTRIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={13}
                        className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-muted"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      className="mb-1 block text-[10px] font-normal text-white/40"
                      htmlFor="newsletter-phone-d"
                    >
                      رقم الهاتف
                    </label>
                    <div className="relative">
                      <Phone
                        size={13}
                        className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted"
                      />
                      <input
                        id="newsletter-phone-d"
                        type="tel"
                        required
                        dir="ltr"
                        inputMode="tel"
                        value={phone}
                        onChange={(e) => setPhone(normalizePhoneInput(e.target.value))}
                        placeholder="5xxxxxxxx"
                        className="w-full rounded-xl border border-border bg-card py-2.5 pe-4 ps-8 text-sm text-main outline-none transition-all placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-focus"
                      />
                    </div>
                  </div>
                  {subscribeError && (
                    <p className="text-xs font-normal text-error">{subscribeError}</p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="hover:shadow-accent/30 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-2.5 text-sm font-light text-on-accent transition-all duration-300 hover:bg-accent-hover hover:shadow-elevation-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-primary-deep disabled:opacity-50"
                  >
                    {submitting ? 'جارٍ الإرسال...' : 'انضم مجاناً'}
                    {!submitting && <Send size={13} />}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Free Trial Session CTA Card */}
          <div className="border-success/20 mt-5 overflow-hidden rounded-2xl border bg-success-soft p-5 shadow-elevation-1">
            <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-success text-on-success">
              <MessageCircle size={18} />
            </span>
            <h3 className="mb-1 text-sm font-bold text-main">طلب حصة مجانية</h3>
            <p className="mb-4 text-xs leading-relaxed text-muted">
              جرّب حصة تقييمية مجانية مع نخبة معلمي {academyName} عبر واتساب.
            </p>
            <a
              href={`https://wa.me/201023449915?text=${encodeURIComponent(`السلام عليكم، أرغب في طلب حصة مجانية في ${academyName}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-success py-2.5 text-sm font-bold text-on-success shadow-elevation-2 transition-all hover:bg-success-dark hover:shadow-elevation-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <MessageCircle size={15} />
              <span>احجز عبر واتساب</span>
            </a>
          </div>
        </aside>

        {/* Articles */}
        <div className="min-w-0">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/10 bg-primary-soft px-3 py-1">
                <span className="text-[10px] font-light text-primary">آخر ما نُشر</span>
              </div>
              <h2 className="font-heading text-2xl font-normal text-main lg:text-3xl">
                أحدث المقالات
              </h2>
              <p className="mt-1.5 text-sm font-medium text-muted">
                {searchQuery
                  ? `نتائج البحث عن «${search.trim()}»`
                  : 'تصفح أحدث ما نُشر في المكتبة التعليمية'}
              </p>
            </div>
            <span className="hidden items-center gap-2 text-sm font-normal text-muted sm:inline-flex">
              <GraduationCap size={16} className="text-primary" />
              {posts.length} مقال
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="space-y-3 overflow-hidden rounded-2xl border border-border bg-card p-5"
                >
                  <div className="h-4 w-20 animate-pulse rounded-lg bg-surface" />
                  <div className="h-4 w-3/4 animate-pulse rounded-lg bg-surface" />
                  <div className="h-3 w-full animate-pulse rounded-lg bg-surface" />
                  <div className="h-3 w-1/2 animate-pulse rounded-lg bg-surface" />
                </div>
              ))}
            </div>
          ) : articles.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-14 text-center shadow-elevation-1">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <Search size={24} />
              </span>
              <h3 className="mb-1 text-base font-light text-main">لا توجد نتائج</h3>
              <p className="text-sm font-medium text-muted">
                جرّب كلمات بحث مختلفة أو تصفح الأقسام بالأسفل.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {articles.map((post) => {
                const { style, label, icon: Icon } = getStyleFor(post)
                return (
                  <Link
                    key={post.id}
                    to={`/books/${post.slug}`}
                    className="group relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-elevation-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
                  >
                    <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-l from-transparent via-primary/0 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[9px] font-light',
                          style.badge,
                        )}
                      >
                        <Icon size={9} />
                        {label}
                      </span>
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <h3 className="mb-1.5 line-clamp-2 text-sm font-light leading-snug text-main transition-colors duration-300 group-hover:text-primary">
                        {post.title}
                      </h3>
                      <p className="mb-3 line-clamp-3 text-[11px] font-medium leading-relaxed text-muted">
                        {post.excerpt}
                      </p>
                      <div className="mt-auto flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[10px] font-normal text-muted">
                          <Clock size={11} />
                          {formatDate(post.date)}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 text-[11px] font-light text-on-primary transition-all duration-300 hover:bg-primary-hover group-hover:gap-1.5 group-hover:shadow-elevation-2">
                          اقرأ المقال
                          <ArrowLeft
                            size={11}
                            className="transition-transform duration-300 group-hover:-translate-x-0.5"
                          />
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* ===== LANGUAGE SECTIONS ===== */}
      <section className="mt-14">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-warning-soft bg-warning-soft px-3 py-1">
              <Languages size={12} className="text-warning" />
              <span className="text-[10px] font-light text-warning">تعلم بمفردك</span>
            </div>
            <h2 className="font-heading text-2xl font-normal text-main lg:text-3xl">
              أقسام تعلم اللغة
            </h2>
            <p className="mt-1.5 text-sm font-medium text-muted">اختر اللغة التي تريد تعلمها</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {languages.map((lang) => {
            const tone = LANGUAGE_TONE[lang.id] ?? 'warning'
            return (
              <button
                key={lang.id}
                type="button"
                onClick={() => {
                  setSearchParams((prev) => {
                    const next = new URLSearchParams(prev)
                    next.set('type', 'foundation')
                    next.set('language', lang.id)
                    next.set('view', 'language-sections')
                    ;['curriculum', 'level', 'grade', 'term', 'subject'].forEach((k) =>
                      next.delete(k),
                    )
                    return next
                  })
                }}
                className={cn(
                  'group relative cursor-pointer overflow-hidden rounded-2xl p-5 text-start shadow-elevation-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-elevation-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2',
                  SOLID_TONE[tone],
                )}
              >
                <div className="pointer-events-none absolute -end-8 -top-10 h-28 w-28 rounded-full bg-white/10" />
                <div className="pointer-events-none absolute -bottom-12 -start-6 h-32 w-32 rounded-full bg-white/10" />
                <div className="relative z-10">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 transition-all duration-300 group-hover:scale-110">
                      <Globe size={22} />
                    </span>
                  </div>
                  <h3 className="mb-1 text-base font-light">{lang.name}</h3>
                  <p className="mb-3 text-[11px] font-medium leading-relaxed opacity-80">
                    {lang.sub}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-light transition-all duration-300 group-hover:gap-2.5">
                    تصفح المحتوى
                    <ArrowLeft
                      size={12}
                      className="transition-transform duration-300 group-hover:-translate-x-1"
                    />
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* ===== BOOK SOLUTIONS & NOTES BY CURRICULUM ===== */}
      <section className="mt-14">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-success-soft bg-success-soft px-3 py-1">
              <CheckCircle size={12} className="text-success" />
              <span className="text-[10px] font-light text-success">حلول الكتب والمذكرات</span>
            </div>
            <h2 className="font-heading text-2xl font-normal text-main lg:text-3xl">
              حسب المنهج الدراسي
            </h2>
            <p className="mt-1.5 text-sm font-medium text-muted">
              اختر المنهج الخاص بك للوصول للمحتوى
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {curriculums.map((curr) => {
            const tone = CURRICULUM_TONE[curr.id] ?? 'primary'
            return (
              <button
                key={curr.id}
                type="button"
                onClick={() => {
                  setSearchParams((prev) => {
                    const next = new URLSearchParams(prev)
                    next.set('curriculum', curr.id)
                    next.set('view', 'grades')
                    ;['grade', 'term', 'subject'].forEach((k) => next.delete(k))
                    return next
                  })
                }}
                className={cn(
                  'group relative cursor-pointer overflow-hidden rounded-2xl p-5 text-start shadow-elevation-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-elevation-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2',
                  SOLID_TONE[tone],
                )}
              >
                <div className="pointer-events-none absolute -end-8 -top-10 h-28 w-28 rounded-full bg-white/10" />
                <div className="pointer-events-none absolute -bottom-12 -start-6 h-32 w-32 rounded-full bg-white/10" />
                <div className="relative z-10">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/20 transition-all duration-300 group-hover:scale-110">
                      <curr.icon size={22} />
                    </span>
                  </div>
                  <h3 className="mb-1 text-base font-light">{curr.name}</h3>
                  <div className="mt-2 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md bg-white/20 px-2 py-0.5 text-[10px] font-light">
                      حلول الكتب
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-white/20 px-2 py-0.5 text-[10px] font-light">
                      المذكرات
                    </span>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-light transition-all duration-300 group-hover:gap-2.5">
                    تصفح المحتوى
                    <ArrowLeft
                      size={12}
                      className="transition-transform duration-300 group-hover:-translate-x-1"
                    />
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
