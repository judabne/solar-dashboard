<script setup lang="ts">
import deerRunSprite from '~/assets/images/christmas/deer-run-sprite.webp'
import santaGif from '~/assets/images/christmas/santaclaus.gif'
import { isClient } from '~/utils/clientOnly'

/** Derek Liu — https://dribbble.com/shots/23940543-Deer-run-cycle (green removed) */
const deerRunFrames = 24
const deerRunFrameWidthPx = 70
const deerRunFrameHeightPx = 73

/** Ugo Kawaii — https://ugokawaii.com/ (Santa Claus GIF) */
const santaDisplayPx = 80

const deerEl = ref<HTMLElement | null>(null)
const santaEl = ref<HTMLElement | null>(null)
let deerWaitTimer: ReturnType<typeof setTimeout> | undefined
let deerSweepAnimation: Animation | undefined
let santaWaitTimer: ReturnType<typeof setTimeout> | undefined
let santaStayTimer: ReturnType<typeof setTimeout> | undefined
let santaAnimation: Animation | undefined

function randomDeerWaitMs() {
  return 10_000 + Math.random() * 10_000
}

function randomDeerSweepMs() {
  return (10_000 + Math.random() * 4_000) * 0.6
}

function cancelDeerSweep() {
  if (deerWaitTimer !== undefined) {
    clearTimeout(deerWaitTimer)
    deerWaitTimer = undefined
  }
  deerSweepAnimation?.cancel()
  deerSweepAnimation = undefined
}

function randomSantaWaitMs() {
  return 12_000 + Math.random() * 14_000
}

function randomSantaStayMs() {
  return 2_000 + Math.random() * 1_000
}

function randomSantaSlideMs() {
  return 700 + Math.random() * 400
}

function cancelSantaAppearance() {
  if (santaWaitTimer !== undefined) {
    clearTimeout(santaWaitTimer)
    santaWaitTimer = undefined
  }
  if (santaStayTimer !== undefined) {
    clearTimeout(santaStayTimer)
    santaStayTimer = undefined
  }
  santaAnimation?.cancel()
  santaAnimation = undefined
}

function santaSleep(ms: number) {
  return new Promise<void>((resolve) => {
    santaStayTimer = setTimeout(() => {
      santaStayTimer = undefined
      resolve()
    }, ms)
  })
}

async function runSantaAppearance() {
  const el = santaEl.value
  if (!el || !isClient()) {
    return
  }

  const fromRight = Math.random() >= 0.5
  const width = el.offsetWidth || santaDisplayPx
  const sceneWidth = el.offsetParent instanceof HTMLElement
    ? el.offsetParent.clientWidth
    : window.innerWidth
  const viewport = sceneWidth
  const visibleFraction = 0.85

  let startLeft: number
  let restLeft: number
  let exitLeft: number
  let facingTransform: string

  if (fromRight) {
    facingTransform = 'scaleX(1)'
    startLeft = viewport
    restLeft = viewport - width * visibleFraction
    exitLeft = viewport + width * 0.05
  } else {
    facingTransform = 'scaleX(-1)'
    startLeft = -width
    restLeft = -width * (1 - visibleFraction)
    exitLeft = -width - width * 0.05
  }

  el.style.opacity = '1'
  el.style.transform = facingTransform
  el.style.left = `${startLeft}px`

  santaAnimation = el.animate(
    [
      { left: `${startLeft}px` },
      { left: `${restLeft}px` }
    ],
    {
      duration: randomSantaSlideMs(),
      easing: 'ease-out',
      fill: 'forwards'
    }
  )

  try {
    await santaAnimation.finished
  } catch {
    return
  }

  await santaSleep(randomSantaStayMs())

  if (!santaEl.value) {
    return
  }

  santaAnimation = el.animate(
    [
      { left: `${restLeft}px` },
      { left: `${exitLeft}px` }
    ],
    {
      duration: randomSantaSlideMs(),
      easing: 'ease-in',
      fill: 'forwards'
    }
  )

  try {
    await santaAnimation.finished
  } catch {
    return
  }

  el.style.opacity = '0'
  santaWaitTimer = setTimeout(runSantaAppearance, randomSantaWaitMs())
}

async function runDeerSweep() {
  const el = deerEl.value
  if (!el || !isClient()) {
    return
  }

  const toRight = Math.random() >= 0.5
  const width = deerRunFrameWidthPx
  const start = toRight ? -width : window.innerWidth
  const end = toRight ? window.innerWidth : -width

  el.style.opacity = '1'
  el.style.transform = toRight ? 'scaleX(1)' : 'scaleX(-1)'
  el.style.left = `${start}px`

  deerSweepAnimation = el.animate(
    [
      { left: `${start}px` },
      { left: `${end}px` }
    ],
    {
      duration: randomDeerSweepMs(),
      easing: 'linear',
      fill: 'forwards'
    }
  )

  try {
    await deerSweepAnimation.finished
  } catch {
    return
  }

  el.style.opacity = '0'
  deerWaitTimer = setTimeout(runDeerSweep, randomDeerWaitMs())
}

onMounted(() => {
  if (!isClient()) {
    return
  }

  const santa = santaEl.value
  if (santa) {
    santa.style.opacity = '0'
  }
  santaWaitTimer = setTimeout(
    runSantaAppearance,
    2_000 + Math.random() * 4_000
  )

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return
  }

  const deer = deerEl.value
  if (deer) {
    deer.style.opacity = '0'
  }
  deerWaitTimer = setTimeout(runDeerSweep, randomDeerWaitMs())
})

onUnmounted(() => {
  cancelDeerSweep()
  cancelSantaAppearance()
})

const flakes = [
  { x: 5, delay: 0, duration: 7, size: 14, drift: 18 },
  { x: 12, delay: 1.4, duration: 8.5, size: 11, drift: -22 },
  { x: 19, delay: 0.6, duration: 6.5, size: 16, drift: 14 },
  { x: 26, delay: 2.2, duration: 9, size: 12, drift: -16 },
  { x: 33, delay: 0.3, duration: 7.5, size: 15, drift: 20 },
  { x: 40, delay: 1.8, duration: 8, size: 11, drift: -12 },
  { x: 47, delay: 3.1, duration: 6.8, size: 14, drift: 24 },
  { x: 54, delay: 0.9, duration: 9.5, size: 12, drift: -18 },
  { x: 61, delay: 2.6, duration: 7.2, size: 16, drift: 10 },
  { x: 68, delay: 1.1, duration: 8.8, size: 11, drift: -14 },
  { x: 75, delay: 4.0, duration: 7.8, size: 13, drift: 16 },
  { x: 82, delay: 5.2, duration: 8.2, size: 12, drift: -20 },
  { x: 89, delay: 4.5, duration: 6.2, size: 15, drift: 22 },
  { x: 96, delay: 5.8, duration: 9.2, size: 11, drift: -10 },
  { x: 8, delay: 6.4, duration: 7.4, size: 14, drift: 12 },
  { x: 22, delay: 3.8, duration: 8.6, size: 13, drift: -24 },
  { x: 36, delay: 7.0, duration: 6.9, size: 16, drift: 8 },
  { x: 50, delay: 6.1, duration: 7.6, size: 12, drift: -16 },
  { x: 64, delay: 7.5, duration: 8.4, size: 14, drift: 14 },
  { x: 78, delay: 2.0, duration: 7.1, size: 11, drift: -18 },
  { x: 92, delay: 6.8, duration: 9.0, size: 13, drift: 10 }
] as const

const trees = [
  { left: '12%', scale: 0.82 },
  { left: '38%', scale: 1.05 },
  { left: '57%', scale: 0.9 },
  { left: '89%', scale: 0.74 }
] as const
</script>

<template>
  <div
    class="snow-scene"
    aria-hidden="true"
  >
    <div class="snow-scene__flakes">
      <span
        v-for="(flake, index) in flakes"
        :key="index"
        class="snow-scene__flake"
        :style="{
          'left': `${flake.x}%`,
          'animationDelay': `${flake.delay}s`,
          'animationDuration': `${flake.duration}s`,
          'width': `${flake.size}px`,
          'height': `${flake.size}px`,
          '--flake-drift': `${flake.drift}px`
        }"
      >
        <svg
          viewBox="0 0 24 24"
          class="size-full"
          fill="none"
          aria-hidden="true"
        >
          <g
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
          >
            <line
              x1="12"
              y1="2"
              x2="12"
              y2="22"
            />
            <line
              x1="4"
              y1="7"
              x2="20"
              y2="17"
            />
            <line
              x1="20"
              y1="7"
              x2="4"
              y2="17"
            />
            <line
              x1="12"
              y1="6"
              x2="9"
              y2="9"
            />
            <line
              x1="12"
              y1="6"
              x2="15"
              y2="9"
            />
            <line
              x1="12"
              y1="18"
              x2="9"
              y2="15"
            />
            <line
              x1="12"
              y1="18"
              x2="15"
              y2="15"
            />
          </g>
        </svg>
      </span>
    </div>

    <div
      class="snow-scene__trees"
      aria-hidden="true"
    >
      <svg
        v-for="(tree, index) in trees"
        :key="index"
        class="snow-scene__tree"
        viewBox="0 0 36 52"
        :style="{
          left: tree.left,
          transform: `translateX(-50%) scale(${tree.scale})`
        }"
      >
        <rect
          x="15"
          y="40"
          width="6"
          height="10"
          rx="1"
          class="snow-scene__tree-trunk"
        />
        <path
          d="M18 5 L27 20 H9 Z"
          class="snow-scene__tree-foliage"
        />
        <path
          d="M18 14 L30 30 H6 Z"
          class="snow-scene__tree-foliage"
        />
        <path
          d="M18 23 L32 40 H4 Z"
          class="snow-scene__tree-foliage"
        />
        <path
          d="M11 18 L18 11 L25 18 Z"
          class="snow-scene__tree-snow"
        />
        <path
          d="M9 28 L18 20 L27 28 Z"
          class="snow-scene__tree-snow"
        />
        <circle
          cx="18"
          cy="5"
          r="2.2"
          class="snow-scene__tree-star"
        />
      </svg>
    </div>

    <div
      ref="deerEl"
      class="snow-scene__deer"
      :style="{
        'width': `${deerRunFrameWidthPx}px`,
        'height': `${deerRunFrameHeightPx}px`,
        'backgroundImage': `url(${deerRunSprite})`,
        '--deer-run-frames': deerRunFrames,
        '--deer-run-offset': `${-deerRunFrames * deerRunFrameWidthPx}px`
      }"
    />

    <img
      ref="santaEl"
      class="snow-scene__santa"
      :src="santaGif"
      alt=""
      :width="santaDisplayPx"
      :height="santaDisplayPx"
      decoding="async"
      draggable="false"
    >

    <svg
      class="snow-scene__ground"
      viewBox="0 0 100 32"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 14 Q12 6 25 10 T50 8 T75 11 T100 7 L100 32 L0 32 Z"
        class="snow-scene__ground-fill"
      />
    </svg>
  </div>
</template>

<style scoped>
.snow-scene {
  --snow-tree-foliage: #166534;
  --snow-tree-trunk: #78350f;
  --snow-ground-fill: #ffffff;
  --snow-sky: linear-gradient(
    180deg,
    var(--ui-bg) 0%,
    var(--ui-bg) 10%,
    color-mix(in srgb, var(--ui-bg) 58%, #7dd3fc) 38%,
    color-mix(in srgb, var(--ui-bg) 28%, #60a5fa) 100%
  );

  position: relative;
  width: 100vw;
  max-width: 100vw;
  min-height: 9rem;
  margin-right: calc(50% - 50vw);
  margin-left: calc(50% - 50vw);
  overflow: hidden;
  background-color: var(--ui-bg);
  background-image: var(--snow-sky);
  pointer-events: none;
  user-select: none;
}

:global(.dark) .snow-scene {
  --snow-ground-fill: #f1f5f9;
  --snow-sky: linear-gradient(
    180deg,
    color-mix(in srgb, var(--ui-bg) 100%, #1e3a8a) 0%,
    color-mix(in srgb, var(--ui-bg) 94%, #1e3a8a) 14%,
    color-mix(in srgb, var(--ui-bg) 86%, #1e3a8a) 32%,
    color-mix(in srgb, var(--ui-bg) 74%, #1e3a8a) 52%,
    color-mix(in srgb, var(--ui-bg) 62%, #2563eb) 100%
  );
}

.snow-scene__trees {
  position: absolute;
  z-index: 1;
  right: 0;
  bottom: 1.35rem;
  left: 0;
  height: 0;
  pointer-events: none;
}

.snow-scene__tree {
  position: absolute;
  bottom: 0;
  width: 2.75rem;
  height: auto;
  transform-origin: bottom center;
}

.snow-scene__tree-foliage {
  fill: var(--snow-tree-foliage);
}

.snow-scene__tree-trunk {
  fill: var(--snow-tree-trunk);
}

.snow-scene__tree-snow {
  fill: var(--snow-ground-fill);
  opacity: 0.92;
}

.snow-scene__tree-star {
  fill: #fbbf24;
}

.snow-scene__deer {
  position: absolute;
  z-index: 2;
  bottom: 1.1rem;
  left: 0;
  opacity: 0;
  background-repeat: no-repeat;
  background-position: 0 0;
  background-size: calc(var(--deer-run-frames) * 100%) 100%;
  transform-origin: bottom center;
  animation: deer-run-cycle 1.2s steps(24) infinite;
  will-change: left, transform;
}

@keyframes deer-run-cycle {
  from {
    background-position: 0 0;
  }

  to {
    background-position: var(--deer-run-offset) 0;
  }
}

.snow-scene__santa {
  position: absolute;
  z-index: 2;
  bottom: 0.85rem;
  left: 0;
  width: 5rem;
  height: 5rem;
  max-width: none;
  opacity: 0;
  object-fit: contain;
  transform-origin: bottom center;
  will-change: left, transform;
}

.snow-scene__ground {
  position: absolute;
  z-index: 1;
  right: 0;
  bottom: 0;
  left: 0;
  display: block;
  width: 100%;
  height: 2.75rem;
}

.snow-scene__ground-fill {
  fill: var(--snow-ground-fill);
}

.snow-scene__flakes {
  position: absolute;
  z-index: 3;
  inset: 0;
}

.snow-scene__flake {
  position: absolute;
  top: 0;
  color: var(--snow-ground-fill);
  opacity: 0;
  animation: snow-scene-fall linear infinite;
  will-change: top, transform, opacity;
}

@keyframes snow-scene-fall {
  0% {
    top: -12%;
    transform: translateX(0) rotate(0deg);
    opacity: 0;
  }

  20% {
    opacity: 0.15;
  }

  100% {
    top: 105%;
    transform: translateX(var(--flake-drift, 12px)) rotate(180deg);
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .snow-scene__flake {
    top: 40%;
    animation: none;
    opacity: 0.55;
  }

  :global(.dark) .snow-scene__flake {
    opacity: 0.65;
  }

  .snow-scene__deer {
    animation: none;
    background-position: 0 0;
  }
}
</style>
