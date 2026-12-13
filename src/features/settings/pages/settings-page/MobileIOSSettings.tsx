import { useState, useMemo } from 'react'
import { ChevronLeft, Search, Wrench, X } from 'lucide-react'
import { cn } from '../../../../lib/utils'
import { TABS } from './index'
import type { TabId } from './index'

interface TabGroup {
  label: string
  items: TabId[]
}

interface MobileIOSSettingsProps {
  tabGroups: TabGroup[]
  activeTab: TabId
  onSelectTab: (tabId: TabId) => void
  maintenanceMode: boolean
  academyName: string
}

const GROUP_ICON_STYLES: Record<string, string> = {
  عام: 'bg-primary text-on-primary',
  النظام: 'bg-info text-on-info',
  'المالية والتقارير': 'bg-success text-on-success',
  الاتصالات: 'bg-warning text-on-warning',
  المظهر: 'bg-accent text-on-accent',
  الصيانة: 'bg-error text-on-error',
}

export const MobileIOSSettings = ({
  tabGroups,
  activeTab,
  onSelectTab,
  maintenanceMode,
  academyName,
}: MobileIOSSettingsProps) => {
  const [search, setSearch] = useState('')

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return tabGroups
    return tabGroups
      .map((group) => ({
        ...group,
        items: group.items.filter((id) => {
          const tab = TABS.find((t) => t.id === id)
          return tab?.label.toLowerCase().includes(q)
        }),
      }))
      .filter((g) => g.items.length > 0)
  }, [tabGroups, search])

  return (
    <div className="space-y-5 pb-8" dir="rtl">
      {/* iOS Large Title Header */}
      <div className="px-1 pt-2">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-black tracking-tight text-main">الإعدادات</h1>
          {maintenanceMode && (
            <span className="inline-flex items-center gap-1 rounded-full bg-warning-soft px-2.5 py-1 text-[11px] font-bold text-warning-dark">
              <Wrench size={11} />
              صيانة
            </span>
          )}
        </div>
        <p className="mt-0.5 text-xs text-muted">{academyName} — إدارة النظام والتفضيلات</p>

        {/* iOS Search Bar */}
        <div className="relative mt-3">
          <Search
            size={15}
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث في الإعدادات..."
            className="h-10 w-full rounded-xl border border-border bg-surface pe-9 ps-10 text-sm text-main outline-none transition-all placeholder:text-muted focus:border-primary/50 focus:bg-card focus:ring-2 focus:ring-primary/10"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="مسح البحث"
              className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted hover:text-main"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* iOS Grouped Inset Lists */}
      {filteredGroups.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center">
          <p className="text-xs font-bold text-muted">لا توجد أقسام مطابقة للبحث</p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredGroups.map((group) => {
            const iconStyle = GROUP_ICON_STYLES[group.label] || 'bg-primary text-on-primary'
            return (
              <section key={group.label}>
                <h2 className="mb-1.5 px-3 text-xs font-bold text-muted">{group.label}</h2>
                <div className="divide-border/60 divide-y overflow-hidden rounded-2xl border border-border bg-card shadow-elevation-1">
                  {group.items.map((tabId) => {
                    const tab = TABS.find((t) => t.id === tabId)
                    if (!tab) return null
                    const Icon = tab.icon
                    const isSelected = activeTab === tab.id
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => onSelectTab(tab.id)}
                        className={cn(
                          'active:bg-surface-active flex min-h-[50px] w-full items-center justify-between gap-3 px-3.5 py-2.5 text-start transition-colors',
                          isSelected && 'bg-primary-soft/40',
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={cn(
                              'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-elevation-1',
                              iconStyle,
                            )}
                          >
                            <Icon size={16} strokeWidth={2} />
                          </span>
                          <span className="truncate text-sm font-medium text-main">
                            {tab.label}
                          </span>
                        </div>
                        <ChevronLeft size={16} className="shrink-0 text-dim" />
                      </button>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      )}
    </div>
  )
}
