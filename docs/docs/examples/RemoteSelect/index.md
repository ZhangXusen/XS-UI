# RemoteSelect 远程选择

由调用方提供搜索函数。支持输入防抖、分页追加、单选和多选；编辑时可用 ID 回填标签。

<ClientOnly>
<div class="xs-demo vp-raw">
  <el-button size="small" @click="failNext = true">模拟下一次搜索失败</el-button>
  <div style="margin-top: 12px">
    <xs-remote-select v-model="value" multiple :fetch-options="load" :resolve-options="resolve" :page-size="4" aria-label="选择标记" />
  </div>
  <p>当前选中 ID：{{ value.join('、') || '未选择' }}</p>
</div>
</ClientOnly>

<script setup>
import { ref } from "vue"
const value = ref([9])
const failNext = ref(false)
const all = ["红色", "橙色", "黄色", "绿色", "青色", "蓝色", "紫色", "灰色", "深蓝色", "金色", "水绿色", "浅蓝色"].map((label, index) => ({ value: index + 1, label }))
const load = async ({ keyword, page, pageSize, signal }) => {
  const fail = failNext.value
  failNext.value = false
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort)
      resolve()
    }, 280)
    const abort = () => { clearTimeout(timer); reject(signal.reason) }
    signal.addEventListener("abort", abort, { once: true })
  })
  if (fail) throw new Error("模拟搜索失败")
  const matched = all.filter((item) => item.label.includes(keyword))
  return { items: matched.slice((page - 1) * pageSize, page * pageSize), hasMore: page * pageSize < matched.length }
}
const resolve = async (ids) => all.filter((item) => ids.includes(item.value))
</script>

可以搜索「蓝色」，也可以在搜索为空时点击「加载更多」。示例初始仅传入 ID `9`，标签通过回填函数取得。

## 按需引入

```vue
<script setup lang="ts">
import { ref } from "vue"
import { XsRemoteSelect } from "elements-plus-plus/RemoteSelect"
import type { XsFetchRemoteOptions } from "elements-plus-plus/RemoteSelect"
import "element-plus/dist/index.css"
import "elements-plus-plus/RemoteSelect/style.css"

const value = ref<number | string | null>(null)
const load: XsFetchRemoteOptions = async ({
  keyword,
  page,
  pageSize,
  signal
}) => {
  const params = new URLSearchParams({
    keyword,
    page: String(page),
    pageSize: String(pageSize)
  })
  const response = await fetch(`/api/options?${params}`, { signal })
  if (!response.ok) throw new Error("选项加载失败")
  return response.json() // { items: [{ value, label }], hasMore: true }
}
</script>

<template>
  <XsRemoteSelect v-model="value" :fetch-options="load" aria-label="选择标记" />
</template>
```

## 属性与接口

| 名称                                                   | 用途                                                                                         |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| `v-model` / `multiple`                                 | 单选为 `string \| number \| null`，多选为值数组。值必须唯一，空字符串保留给清空操作。        |
| `fetchOptions`                                         | 接收 `{ keyword, page, pageSize, signal }`，返回 `{ items, hasMore? }`；页码从 1 开始。      |
| `resolveOptions`                                       | 接收未回显的已选 ID 和 `AbortSignal`，返回对应选项。失败时允许重试，并触发 `resolve-error`。 |
| `pageSize` / `debounce`                                | 默认分别为 `20` 条和 `250` 毫秒。                                                            |
| `disabled` / `clearable` / `placeholder` / `ariaLabel` | 控制禁用、清空、占位和可访问名称。                                                           |
| `#option`                                              | 接收 `{ option }`，自定义下拉项内容。                                                        |

搜索失败会保留已选值；续页失败会保留已加载的数据。已选项始终可见，分页追加时按 `value` 去重。即使服务端忽略取消，旧搜索结果也不会覆盖新结果。

`useXsRemoteOptions(fetchOptions, { pageSize, debounce })` 可脱离组件使用。它提供响应式的 `options`、`keyword`、`loading`、`hasMore`、`error`，以及 `search`、`loadMore`、`retry`、`cancel`。建议在组件 `setup` 中创建，卸载时自动取消；在其他地方使用时自行调用 `cancel()`。
