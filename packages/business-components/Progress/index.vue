<template>
  <el-progress :percentage="displayPercentage" v-bind="$attrs" />
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue"

const props = withDefaults(
  defineProps<{
    percentage?: number
    /** 保留旧版 Animation 属性。 */
    Animation?: boolean
    time?: number
  }>(),
  { percentage: 0, Animation: false, time: 3000 }
)

const normalize = (value: number) =>
  Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0
const displayPercentage = ref(props.Animation ? 0 : normalize(props.percentage))
let frame: number | undefined

const stopAnimation = () => {
  if (frame !== undefined) cancelAnimationFrame(frame)
  frame = undefined
}

const updatePercentage = () => {
  stopAnimation()
  const target = normalize(props.percentage)
  const reducedMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)"
  )?.matches
  if (
    !props.Animation ||
    reducedMotion ||
    !Number.isFinite(props.time) ||
    props.time <= 0
  ) {
    displayPercentage.value = target
    return
  }

  const from = displayPercentage.value
  if (from === target) return
  const startedAt = performance.now()
  const animate = (now: number) => {
    // 同一帧内的 rAF 时间戳可能略早于 performance.now()。
    const progress = Math.min(Math.max((now - startedAt) / props.time, 0), 1)
    displayPercentage.value = Number(
      (from + (target - from) * progress).toFixed(2)
    )
    if (progress < 1) frame = requestAnimationFrame(animate)
    else frame = undefined
  }
  frame = requestAnimationFrame(animate)
}

onMounted(() => {
  updatePercentage()
  watch(() => [props.percentage, props.Animation, props.time], updatePercentage)
})
onBeforeUnmount(stopAnimation)
</script>
