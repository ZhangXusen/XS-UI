# Notification 通知入口

点击铃铛打开通知面板，支持分类切换、消息点击和底部操作；也可以使用 Tab 定位、Enter / 空格打开、Esc 关闭。

<ClientOnly>
<div class="xs-demo vp-raw">
  <div class="notification-examples">
    <xs-notification :value="unread" :max="50">
      <xs-notice-list :list="list" :actions="actions" @click-item="handleItem" @click-action="handleAction" />
    </xs-notification>
    <xs-notification :is-dot="unread > 0" icon="ChatRound" label="查看消息">
      <p>暂无新的聊天消息。</p>
    </xs-notification>
  </div>
  <p role="status">{{ feedback }}</p>
</div>
</ClientOnly>

<script setup>
import { ref } from "vue"
const unread = ref(55)
const feedback = ref("点击铃铛查看通知，点击消息或底部操作查看反馈。")
const list = [
  { title: "通知", content: [
    { title: "组件文档已更新", desc: "导航、日历与通知示例现在支持完整的交互。", time: "刚刚", tag: "更新", tagType: "success" },
    { title: "欢迎使用 XS-UI", desc: "从组件目录选择适合业务页面的组件。", time: "5 分钟前" }
  ] },
  { title: "待办", content: [
    { title: "完善业务页面", desc: "检查长标题和说明在窄屏中的显示效果。", tag: "待处理", tagType: "warning" }
  ] },
  { title: "已读", content: [] }
]
const actions = [{ text: "全部已读", icon: "check" }, { text: "查看全部", icon: "arrow-right" }]
const handleItem = ({ item }) => { feedback.value = `已选择：${item.title}` }
const handleAction = ({ action, index }) => {
  if (index === 0) unread.value = 0
  feedback.value = `已触发：${action.text}`
}
</script>

<style scoped>
.notification-examples { display: flex; gap: 24px; align-items: center; }
</style>

## 代码示例

```vue
<script setup lang="ts">
import { XsNotification, XsNoticeList } from "elements-plus-plus"

const list = [
  { title: "通知", content: [{ title: "组件文档已更新", time: "刚刚" }] }
]
const actions = [{ text: "全部已读", icon: "Check" }]
</script>

<template>
  <XsNotification :value="5" :max="50">
    <XsNoticeList :list="list" :actions="actions" />
  </XsNotification>
</template>
```

## 属性与插槽

| 名称    | 说明                                                         | 默认值   |
| ------- | ------------------------------------------------------------ | -------- |
| icon    | Element Plus 图标名称，支持 PascalCase、短横线和旧版小写名称 | Bell     |
| value   | 角标内容                                                     | 0        |
| max     | 角标显示的最大数字                                           | 100      |
| isDot   | 显示圆点角标                                                 | false    |
| label   | 通知按钮的无障碍名称                                         | 查看通知 |
| default | 弹出面板内容                                                 | —        |

支持透传 Element Plus Popover 的属性与事件。图标已内置，无需额外全局注册；面板在手机上不会超出视口。
