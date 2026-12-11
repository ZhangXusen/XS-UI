# NoticeList 通知列表

按分类展示通知内容，支持标题、说明、时间、标签与底部操作。通过事件将消息跳转或已读操作交给业务处理。

<ClientOnly>
<div class="xs-demo vp-raw">
  <xs-noticeList :list="list" :actions="actions" @clickItem="selectItem" @clickAction="selectAction" />
  <p role="status">{{ feedback }}</p>
</div>
</ClientOnly>

<script setup>
import { ref } from "vue"
const feedback = ref("点击一条消息或底部操作，查看事件反馈。")
const list = [
  { title: "通知", content: [
    { title: "组件文档已更新", desc: "查看图标选择与动态进度的使用方式。", time: "刚刚", tag: "文档", tagType: "info" },
    { title: "表格配置已保存", desc: "你的列配置可以继续复用。", time: "5 分钟前" }
  ] },
  { title: "待办", content: [{ title: "完善业务页面", desc: "选择所需组件并接入页面。", tag: "待处理", tagType: "warning" }] },
  { title: "已读", content: [] }
]
const actions = [{ text: "全部已读", icon: "Check" }, { text: "查看全部", icon: "ArrowRight" }]
const selectItem = ({ item }) => { feedback.value = `已选择：${item.title}` }
const selectAction = ({ action }) => { feedback.value = `已触发：${action.text}` }
</script>

## 代码示例

```vue
<script setup lang="ts">
import { XsNoticeList } from "elements-plus-plus"
import type { ListOptions, ActionOptions } from "elements-plus-plus"

const list: ListOptions[] = [
  {
    title: "通知",
    content: [
      { title: "组件文档已更新", desc: "查看新的组件示例。", time: "刚刚" }
    ]
  }
]
const actions: ActionOptions[] = [{ text: "全部已读", icon: "Check" }]
</script>

<template>
  <XsNoticeList :list="list" :actions="actions" />
</template>
```

## 属性与事件

| 名称        | 说明                                      |
| ----------- | ----------------------------------------- |
| list        | 分类列表，每项包含 title 与 content       |
| actions     | 底部操作，包含 text 与可选的图标名称 icon |
| clickItem   | 点击消息后返回 { item, index }            |
| clickAction | 点击操作后返回 { action, index }          |

图标支持 Element Plus 的 PascalCase 名称、短横线名称和旧版小写名称，按需导入时也能显示。组件只展示数据与触发事件，不自动维护已读状态；空分类显示“暂无通知”。底部操作固定在列表下方，支持键盘操作。
