<script setup lang="ts">
import { dashboardSurfaceBorder } from '~/utils/dashboardSurface'
import { METRIC_COLORS } from '~/utils/metricColors'
import {
  Chart,
  LineElement,
  PointElement,
  LinearScale,
  TimeScale,
  Tooltip,
  Legend,
  Filler,
  LineController,
  CategoryScale
} from 'chart.js'
import zoomPlugin from 'chartjs-plugin-zoom'
import 'chartjs-adapter-date-fns'
import { Line } from 'vue-chartjs'
import type { ChartData, ChartOptions, ScriptableLineSegmentContext } from 'chart.js'

Chart.register(
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  TimeScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler,
  zoomPlugin
)

const props = withDefaults(
  defineProps<{
    title: string
    unit: string
    points: Array<{ x: number, y: number | null }>
    comparisonPoints?: Array<{ x: number, y: number | null }>
    compareConsumption?: boolean
    /** Positive = green (charging), negative = red (discharging); pass flipped chart values. */
    colorCodeChargeDirection?: boolean
    showZeroBaseline?: boolean
    /** Dashed horizontal line at y = 0 (use with `showZeroBaseline`). */
    dottedZeroLine?: boolean
    unavailableMessage?: string | null
    lineColor?: string
    fillColor?: string
    /** Fixed time axis (ms); keeps “24 hours” / “3 days” aligned with the server window. */
    xMin?: number
    xMax?: number
  }>(),
  {
    lineColor: METRIC_COLORS.solar.line,
    fillColor: METRIC_COLORS.solar.fill
  }
)

const chartRef = ref<{ chart?: Chart } | null>(null)

/** Touch devices: tooltip on tap only so vertical scroll does not scrub the chart. */
const isCoarsePointer = ref(window.matchMedia('(pointer: coarse)').matches)

onMounted(() => {
  const mq = window.matchMedia('(pointer: coarse)')
  mq.addEventListener('change', (e) => {
    isCoarsePointer.value = e.matches
  })
})

const chartEventsCoarse: ChartOptions<'line'>['events'] = ['click', 'mouseout']
const chartEventsFine: ChartOptions<'line'>['events'] = ['mousemove', 'mouseout', 'click']

const chartEvents = computed(() =>
  isCoarsePointer.value ? chartEventsCoarse : chartEventsFine
)

const ZERO_LINE_DATASET_LABEL = '__zero__'

function zeroLineTimeSpan(): { xMin: number, xMax: number } | null {
  if (props.xMin !== undefined && props.xMax !== undefined) {
    return { xMin: props.xMin, xMax: props.xMax }
  }
  const xs = props.points.map(p => p.x)
  if (!xs.length) {
    return null
  }
  return { xMin: Math.min(...xs), xMax: Math.max(...xs) }
}

function withZeroReferenceLine(data: ChartData<'line'>): ChartData<'line'> {
  if (!props.dottedZeroLine) {
    return data
  }
  const span = zeroLineTimeSpan()
  if (!span) {
    return data
  }

  return {
    datasets: [
      ...data.datasets,
      {
        label: ZERO_LINE_DATASET_LABEL,
        data: [
          { x: span.xMin, y: 0 },
          { x: span.xMax, y: 0 }
        ],
        borderColor: METRIC_COLORS.chartMuted,
        borderWidth: 1.5,
        borderDash: [6, 4],
        pointRadius: 0,
        pointHitRadius: 0,
        fill: false,
        tension: 0,
        order: -1
      }
    ]
  }
}

function segmentColorsFromPoints(
  points: Array<{ x: number, y: number | null }>,
  colorForPoint: (point: { x: number, y: number | null }) => string
) {
  const segments = points.map(point => ({
    ...point,
    color: colorForPoint(point)
  }))

  return {
    datasets: [
      {
        label: props.title,
        data: segments.map(p => ({ x: p.x, y: p.y })),
        segment: {
          borderColor: (ctx: ScriptableLineSegmentContext) =>
            segments[ctx.p1DataIndex]?.color ?? METRIC_COLORS.chartMuted
        },
        borderWidth: 2,
        pointRadius: 0,
        tension: 0.2,
        spanGaps: false
      }
    ]
  }
}

const chartData = computed<ChartData<'line'>>(() => {
  let data: ChartData<'line'>

  if (props.colorCodeChargeDirection) {
    data = segmentColorsFromPoints(props.points, (point) => {
      if (point.y === null) {
        return METRIC_COLORS.chartMuted
      }
      if (point.y > 0) {
        return METRIC_COLORS.consumptionBelowSolar
      }
      if (point.y < 0) {
        return METRIC_COLORS.consumptionAboveSolar
      }
      return METRIC_COLORS.chartMuted
    })
  } else if (props.compareConsumption && props.comparisonPoints?.length) {
    const solarByTime = new Map(props.comparisonPoints.map(p => [p.x, p.y]))

    data = segmentColorsFromPoints(props.points, (point) => {
      const solar = solarByTime.get(point.x)
      if (point.y !== null && solar !== null && solar !== undefined) {
        return point.y <= solar
          ? METRIC_COLORS.consumptionBelowSolar
          : METRIC_COLORS.consumptionAboveSolar
      }
      return METRIC_COLORS.chartMuted
    })
  } else {
    data = {
      datasets: [
        {
          label: props.title,
          data: props.points,
          borderColor: props.lineColor,
          backgroundColor: props.fillColor,
          fill: false,
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.2,
          spanGaps: false
        }
      ]
    }
  }

  return withZeroReferenceLine(data)
})

const chartOptions = computed<ChartOptions<'line'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  events: chartEvents.value,
  interaction: {
    mode: 'nearest',
    intersect: false
  },
  plugins: {
    legend: { display: false },
    tooltip: {
      filter: item => item.dataset.label !== ZERO_LINE_DATASET_LABEL,
      callbacks: {
        label: (ctx) => {
          const y = ctx.parsed.y
          return y === null ? 'No data' : `${Math.round(y)} ${props.unit}`
        }
      }
    },
    zoom: {
      pan: {
        enabled: !isCoarsePointer.value,
        mode: 'x',
        modifierKey: undefined
      },
      zoom: {
        wheel: { enabled: true },
        pinch: { enabled: !isCoarsePointer.value },
        mode: 'x'
      }
    }
  },
  scales: {
    x: {
      type: 'time',
      ...(props.xMin !== undefined ? { min: props.xMin } : {}),
      ...(props.xMax !== undefined ? { max: props.xMax } : {}),
      ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 6 },
      grid: { display: false }
    },
    y: {
      beginAtZero: props.showZeroBaseline,
      ticks: {
        callback: value => `${value} ${props.unit}`
      }
    }
  }
}))

function resetZoom() {
  chartRef.value?.chart?.resetZoom()
}
</script>

<template>
  <UCard
    class="h-full"
    :ui="{
      root: `${dashboardSurfaceBorder} h-full min-h-0`,
      body: 'flex min-h-0 flex-1 flex-col'
    }"
  >
    <div class="flex items-center justify-between gap-2 mb-3">
      <h3 class="font-medium">
        {{ title }}
      </h3>
      <UButton
        v-if="!isCoarsePointer"
        size="xs"
        color="neutral"
        variant="ghost"
        label="Reset zoom"
        @click="resetZoom"
      />
    </div>

    <p
      v-if="unavailableMessage"
      class="text-sm text-muted mb-3"
    >
      {{ unavailableMessage }}
    </p>

    <div class="h-52 min-h-52 shrink-0 touch-pan-y sm:h-60 md:h-64">
      <Line
        v-if="points.length"
        ref="chartRef"
        :data="chartData"
        :options="chartOptions"
      />
      <p
        v-else
        class="text-sm text-muted h-full flex items-center justify-center"
      >
        No data for this period
      </p>
    </div>
  </UCard>
</template>
