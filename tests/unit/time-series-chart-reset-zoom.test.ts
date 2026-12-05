import { mountSuspended } from '@nuxt/test-utils/runtime'
import { defineComponent, h } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const resetZoom = vi.fn()

vi.mock('vue-chartjs', () => ({
  Line: defineComponent({
    name: 'LineChartStub',
    setup(_, { expose }) {
      expose({ chart: { resetZoom } })
      return () => h('div', { 'data-testid': 'line-chart' })
    }
  })
}))

vi.unmock('~/components/TimeSeriesChart.client.vue')

function stubMatchMedia(coarsePointer: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('pointer: coarse') ? coarsePointer : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn()
  }))
}

async function mountChart(coarsePointer: boolean) {
  stubMatchMedia(coarsePointer)
  const TimeSeriesChart = (await import('~/components/TimeSeriesChart.client.vue')).default
  return mountSuspended(TimeSeriesChart, {
    props: {
      title: 'Solar Generation',
      unit: 'W',
      points: [{ x: 1_700_000_000_000, y: 500 }]
    }
  })
}

describe('TimeSeriesChart reset zoom', () => {
  beforeEach(() => {
    resetZoom.mockClear()
    stubMatchMedia(false)
  })

  it('shows Reset zoom on fine pointer (desktop)', async () => {
    const wrapper = await mountChart(false)
    expect(wrapper.text()).toContain('Reset zoom')
    wrapper.unmount()
  })

  it('hides Reset zoom on coarse pointer (mobile)', async () => {
    const wrapper = await mountChart(true)
    expect(wrapper.text()).not.toContain('Reset zoom')
    wrapper.unmount()
  })

  it('calls chart.resetZoom when Reset zoom is clicked', async () => {
    const wrapper = await mountChart(false)
    await wrapper.get('button').trigger('click')
    expect(resetZoom).toHaveBeenCalledOnce()
    wrapper.unmount()
  })
})
