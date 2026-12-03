import type { BatteryStatus } from './types/readings'

const BATTERY_POWER_IDLE_W = 5

/** Raw inverter sign: negative = charging, positive = discharging. */
export function parseBatteryPowerStatus(batteryPowerW: number | null): BatteryStatus {
  if (batteryPowerW === null) {
    return 'unknown'
  }
  if (batteryPowerW < -BATTERY_POWER_IDLE_W) {
    return 'charging'
  }
  if (batteryPowerW > BATTERY_POWER_IDLE_W) {
    return 'discharging'
  }
  return 'idle'
}
