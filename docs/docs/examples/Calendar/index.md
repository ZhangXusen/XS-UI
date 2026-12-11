# Calendar 日历

基于 FullCalendar 展示月视图与日程，支持日期点击和事件点击。示例使用当前月份，点击空白日期可以添加一条本地日程。

<ClientOnly>
<div class="xs-demo vp-raw">
  <xs-calendar :events="events" @date-click="addEvent" @event-click="selectEvent" />
  <p role="status">{{ feedback }}</p>
</div>
</ClientOnly>

<script setup>
import { ref } from "vue"
const now = new Date()
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
const events = ref([{ title: "开始使用 XS-UI", start: today }])
const feedback = ref("点击日期添加日程，点击日程查看反馈。")
const addEvent = (info) => {
  events.value = [...events.value, { title: "新的日程", start: info.dateStr }]
  feedback.value = `已添加日程：${info.dateStr}`
}
const selectEvent = (info) => { feedback.value = `已选择：${info.event.title}` }
</script>

## 代码示例

```vue
<script setup lang="ts">
import { ref } from "vue"
import { XsCalendar } from "elements-plus-plus"

const events = ref([{ title: "项目讨论", start: "2026-12-11" }])
</script>

<template>
  <XsCalendar :events="events" />
</template>
```

## 常用属性与事件

| 名称          | 说明                                         | 默认值                       |
| ------------- | -------------------------------------------- | ---------------------------- |
| events        | 日程数组，包含 title、start 等字段，end 可选 | []                           |
| local         | 日历语言                                     | zh-cn                        |
| initialView   | 初始视图                                     | dayGridMonth                 |
| buttonText    | 工具栏按钮文字                               | 内置中文文案                 |
| headerToolbar | 顶部工具栏布局                               | 标题与上一月 / 今天 / 下一月 |
| dateClick     | 点击日期，返回 FullCalendar 日期信息         | —                            |
| eventClick    | 点击事件，返回 FullCalendar 事件信息         | —                            |
