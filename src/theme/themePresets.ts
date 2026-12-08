export interface ThemePreset {
  id: string
  color: string
  colors: [string, string, string]
  label: string
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'earth',
    color: '#2563eb',
    colors: ['#2563eb', '#10b981', '#38bdf8'],
    label: 'كوكب الأرض',
  },
  {
    id: 'watermelon',
    color: '#e11d48',
    colors: ['#e11d48', '#16a34a', '#fda4af'],
    label: 'البطيخة',
  },
  {
    id: 'tree',
    color: '#15803d',
    colors: ['#15803d', '#b45309', '#86efac'],
    label: 'الشجرة',
  },
  {
    id: 'sunset',
    color: '#ea580c',
    colors: ['#ea580c', '#e11d48', '#f59e0b'],
    label: 'غروب الشمس',
  },
  {
    id: 'ocean',
    color: '#0891b2',
    colors: ['#0891b2', '#2563eb', '#2dd4bf'],
    label: 'المحيط',
  },
  {
    id: 'lavender',
    color: '#7c3aed',
    colors: ['#7c3aed', '#c026d3', '#a78bfa'],
    label: 'الخزامى',
  },
  {
    id: 'desert',
    color: '#d97706',
    colors: ['#d97706', '#b45309', '#fcd34d'],
    label: 'الصحراء',
  },
  {
    id: 'indigo',
    color: '#4f46e5',
    colors: ['#4f46e5', '#0ea5e9', '#d4af37'],
    label: 'الليل الملكي',
  },
]
