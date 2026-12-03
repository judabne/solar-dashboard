/**
 * Dashboard palette — keep metric line/fill tokens aligned with `app/assets/css/main.css` @theme.
 */
export const DASHBOARD_COLORS = {
  charge: '#16a34a',
  discharge: '#dc2626',
  chartMuted: '#94a3b8',
  solar: {
    line: '#f97316',
    fill: 'rgba(249, 115, 22, 0.1)'
  },
  grid: {
    line: '#3b82f6',
    fill: 'rgba(59, 130, 246, 0.1)'
  },
  battery: {
    line: '#f43f5e',
    fill: 'rgba(244, 63, 94, 0.1)'
  }
} as const

/** Tailwind utilities from @theme (`text-dashboard-charge`, etc.). */
export const DASHBOARD_COLOR_CLASS = {
  chargeText: 'text-dashboard-charge',
  dischargeText: 'text-dashboard-discharge'
} as const
