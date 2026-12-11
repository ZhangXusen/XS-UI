<template>
  <div ref="container" class="xs-calendar"></div>
</template>

<script lang="ts" setup>
import "@fullcalendar/core/vdom"
import { Calendar } from "@fullcalendar/core"
import type { CalendarOptions } from "@fullcalendar/core"
import zhCn from "@fullcalendar/core/locales/zh-cn"
import daygridPlugin from "@fullcalendar/daygrid"
import interaction from "@fullcalendar/interaction"
import { onBeforeUnmount, onMounted, ref, watch } from "vue"
import type { PropType } from "vue"
import type { EventItem } from "./types"

const emits = defineEmits(["dateClick", "eventClick"])
const props = defineProps({
  local: { type: String, default: "zh-cn" },
  initialView: { type: String, default: "dayGridMonth" },
  buttonText: {
    type: Object,
    default: () => ({
      today: "今天",
      month: "月",
      week: "周",
      day: "日",
      prevYear: "上一年",
      nextYear: "下一年",
      prev: "上一月",
      next: "下一月"
    })
  },
  headerToolbar: {
    type: Object,
    default: () => ({ start: "title", center: "", end: "prev today next" })
  },
  footerToolbar: { type: Object, default: () => ({}) },
  events: { type: Array as PropType<EventItem[]>, default: () => [] },
  displayEventEnd: { type: Boolean, default: true },
  eventContent: { type: Function }
})

const container = ref<HTMLElement>()
let calendar: Calendar | undefined
const options = (): CalendarOptions => ({
  locale: props.local,
  buttonText: props.buttonText,
  headerToolbar: props.headerToolbar,
  footerToolbar: props.footerToolbar,
  displayEventEnd: props.displayEventEnd,
  eventContent: props.eventContent as CalendarOptions["eventContent"]
})

onMounted(() => {
  if (!container.value) return
  calendar = new Calendar(container.value, {
    plugins: [daygridPlugin, interaction],
    locales: [zhCn],
    initialView: props.initialView,
    height: "auto",
    ...options(),
    events: (_info, success) => success(props.events),
    dateClick: (info) => emits("dateClick", info),
    eventClick: (info) => emits("eventClick", info)
  })
  calendar.render()
})

// Updating data must preserve the visible month and the existing event handlers.
watch(
  () => props.events,
  () => calendar?.refetchEvents(),
  { deep: true }
)
watch(options, (value) => calendar?.resetOptions(value, true), { deep: true })
watch(
  () => props.initialView,
  (value) => calendar?.changeView(value)
)
onBeforeUnmount(() => {
  calendar?.destroy()
  calendar = undefined
})
</script>

<style lang="scss" scoped>
.xs-calendar {
  min-width: 0;
  color: var(--el-text-color-primary);
  font-size: 14px;
  --fc-border-color: var(--el-border-color-light, #e4e7ed);
  --fc-page-bg-color: var(--el-bg-color, #fff);
  --fc-neutral-bg-color: var(--el-fill-color-light, #f5f7fa);
  --fc-neutral-text-color: var(--el-text-color-secondary, #909399);
  --fc-today-bg-color: var(--el-color-primary-light-9, #ecf5ff);
  --fc-button-text-color: var(--el-bg-color, #fff);
  --fc-event-text-color: var(--el-bg-color, #fff);
  --fc-button-bg-color: var(--el-color-primary, #409eff);
  --fc-button-border-color: var(--el-color-primary, #409eff);
  --fc-button-hover-bg-color: var(--el-color-primary-dark-2, #337ecc);
  --fc-button-hover-border-color: var(--el-color-primary-dark-2, #337ecc);
  --fc-button-active-bg-color: var(--el-color-primary-dark-2, #337ecc);
  --fc-button-active-border-color: var(--el-color-primary-dark-2, #337ecc);
  --fc-event-bg-color: var(--el-color-primary, #409eff);
  --fc-event-border-color: var(--el-color-primary, #409eff);

  :deep(.fc-toolbar) {
    flex-wrap: wrap;
    gap: 12px;
  }
  :deep(.fc-toolbar-title) {
    margin: 0;
    font-size: 20px;
    line-height: 1.4;
  }
  :deep(.fc-button) {
    font-size: 13px;
  }
  :deep(.fc-daygrid-day-number),
  :deep(.fc-col-header-cell-cushion) {
    color: inherit;
    text-decoration: none;
  }
  :deep(.fc-daygrid-day-frame) {
    min-height: 64px;
  }
  :deep(.fc-daygrid-event) {
    white-space: normal;
    overflow-wrap: anywhere;
  }
  :deep(.fc-day-other .fc-daygrid-day-top) {
    opacity: 0.6;
  }
}
@media (max-width: 480px) {
  .xs-calendar {
    font-size: 12px;
    :deep(.fc-toolbar-title) {
      font-size: 18px;
    }
    :deep(.fc-daygrid-day-frame) {
      min-height: 56px;
    }
    :deep(.fc-daygrid-day-number) {
      padding: 4px 2px;
    }
    :deep(.fc-col-header-cell-cushion) {
      padding: 4px 0;
    }
  }
}
</style>
