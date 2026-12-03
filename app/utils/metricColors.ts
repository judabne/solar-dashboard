import { DASHBOARD_COLORS } from '#shared/dashboardColors'

/** Chart and comparison colors derived from `DASHBOARD_COLORS`. */
export const METRIC_COLORS = {
  solar: DASHBOARD_COLORS.solar,
  grid: DASHBOARD_COLORS.grid,
  battery: DASHBOARD_COLORS.battery,
  consumptionBelowSolar: DASHBOARD_COLORS.charge,
  consumptionAboveSolar: DASHBOARD_COLORS.discharge,
  chartMuted: DASHBOARD_COLORS.chartMuted
} as const
