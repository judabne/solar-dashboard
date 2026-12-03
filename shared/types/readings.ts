export type BatteryStatus = 'charging' | 'discharging' | 'idle' | 'unknown'

export type ProviderId = 'shinemonitor' | 'batali'

export interface ProviderSourceMeta {
  connected: boolean
  available: boolean
  error: string | null
}

export interface NormalizedReadings {
  inverterUpdatedAt: string | null
  batteryUpdatedAt: string | null
  solarGenerationW: number | null
  /** Plant-day PV total from ShineMonitor `energy_today` (kWh). */
  solarGeneratedTodayKwh: number | null
  gridPowerW: number | null
  homeConsumptionW: number | null
  batteryPercent: number | null
  /** Signed DC power (W): negative = charging, positive = discharging (Batt Current × Battery Voltage). */
  batteryPowerW: number | null
  workState: string | null
  providers: Record<ProviderId, ProviderSourceMeta>
}

export interface HistoryPoint {
  timestamp: string
  value: number | null
}

export interface HistorySeries {
  metric: 'solarGenerationW' | 'gridPowerW' | 'homeConsumptionW' | 'batteryPercent' | 'batteryPowerW'
  label: string
  unit: string
  available: boolean
  message: string | null
  points: HistoryPoint[]
}

export interface HistoryResponse {
  rangeStart: string
  rangeEnd: string
  series: HistorySeries[]
}
