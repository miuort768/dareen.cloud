import { Palette, Moon, Sun, Check } from 'lucide-react'
import { cn } from '../../../lib/utils'
import { THEME_PRESETS } from '../types'

interface AppearanceSectionProps {
  theme: string
  setTheme: (t: string) => void
  themeColor: string
  setThemeColor: (c: string) => void
}

export const AppearanceSection = ({
  theme,
  setTheme,
  themeColor,
  setThemeColor,
}: AppearanceSectionProps) => {
  return (
    <section className="rounded-2xl border border-divider bg-card p-5 shadow-elevation-1 md:p-6">
      <div className="mb-6 flex items-center gap-3 border-b border-divider pb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 shadow-elevation-1">
          <Palette size={18} className="text-primary" />
        </div>
        <div className="flex-1">
          <h2 className="text-sm font-medium text-main">المظهر</h2>
          <p className="mt-0.5 text-[11px] font-normal text-muted">الوضع الداكن وسمة الألوان</p>
        </div>
        <div className="hidden h-0.5 w-16 rounded-full bg-gradient-to-l from-primary/40 to-transparent sm:block" />
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between rounded-xl border border-divider bg-background p-4 transition-colors hover:border-divider">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              {theme === 'dark' ? (
                <Moon size={16} className="text-primary" />
              ) : (
                <Sun size={16} className="text-warning" />
              )}
            </div>
            <div>
              <p className="text-xs font-normal text-main">الوضع الداكن</p>
              <p className="mt-0.5 text-[11px] font-normal text-muted">تفعيل/إلغاء الوضع الليلي</p>
            </div>
          </div>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={cn(
              'relative h-7 w-12 shrink-0 rounded-full outline-none transition-all duration-slow focus-visible:ring-2 focus-visible:ring-focus',
              theme === 'dark'
                ? 'bg-gradient-to-r from-primary to-primary-active shadow-elevation-1 shadow-primary/30'
                : 'bg-divider hover:bg-border',
            )}
          >
            <span
              className={cn(
                'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-elevation-2 transition-all duration-slow',
                theme === 'dark' ? 'start-[1.375rem]' : 'start-0.5',
              )}
            />
          </button>
        </div>

        <div>
          <p className="mb-3 flex items-center gap-2 text-xs font-normal text-main">
            <Palette size={14} className="text-primary" />
            سمة الألوان
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {THEME_PRESETS.map((preset) => {
              const isActive = themeColor === preset.id
              return (
                <button
                  key={preset.id}
                  onClick={() => setThemeColor(preset.id)}
                  className={cn(
                    'group flex items-center gap-3 rounded-xl border p-2.5 text-start outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus',
                    isActive
                      ? 'border-primary bg-primary/5 shadow-elevation-1'
                      : 'hover:bg-hover/40 border-divider bg-background hover:border-border-strong',
                  )}
                >
                  <div className="relative flex h-9 w-9 shrink-0 overflow-hidden rounded-lg ring-1 ring-divider">
                    <span className="h-full w-1/3" style={{ backgroundColor: preset.colors[0] }} />
                    <span className="h-full w-1/3" style={{ backgroundColor: preset.colors[1] }} />
                    <span className="h-full w-1/3" style={{ backgroundColor: preset.colors[2] }} />
                    {isActive && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                        <Check size={14} className="text-white drop-shadow" />
                      </div>
                    )}
                  </div>
                  <span
                    className={cn(
                      'truncate text-xs font-medium transition-colors',
                      isActive ? 'text-primary' : 'text-main',
                    )}
                  >
                    {preset.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
