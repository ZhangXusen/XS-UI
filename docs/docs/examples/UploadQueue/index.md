# UploadQueue 上传队列

由调用方提供上传函数，组件处理队列、进度、取消和单文件重试。支持手动开始、数量限制和大小限制。

<ClientOnly>
<div class="xs-demo vp-raw">
  <el-button size="small" @click="addSamples">加入两个示例文件</el-button>
  <div style="margin-top: 12px">
    <xs-upload-queue ref="queue" :upload="upload" :auto-start="false" :concurrency="1" :max-files="5" :max-size="1024 * 1024" />
  </div>
</div>
</ClientOnly>

<script setup>
import { ref } from "vue"
const queue = ref(null)
let batch = 0
const failOnce = new WeakSet()
function addSamples() {
  batch++
  const first = new File(["测试内容"], `示例-${batch}.txt`)
  const second = new File(["模拟第一次上传失败"], `可重试-${batch}.txt`)
  failOnce.add(second)
  queue.value?.add([first, second])
}
const upload = (file, { signal, onProgress }) => new Promise((resolve, reject) => {
  let progress = 0
  const stop = () => { clearInterval(timer); signal.removeEventListener("abort", abort) }
  const abort = () => { stop(); reject(signal.reason) }
  const timer = setInterval(() => {
    progress += 10
    if (progress === 50 && failOnce.delete(file)) {
      stop()
      reject(new Error("模拟连接中断，可重试此文件。"))
      return
    }
    onProgress(progress)
    if (progress === 100) { stop(); resolve({ name: file.name }) }
  }, 140)
  signal.addEventListener("abort", abort, { once: true })
})
</script>

添加示例文件后点击「开始上传」。第二个文件首次会失败，可单独重试。可以选择本地文件体验；这个示例不会发送文件内容。

## 按需引入

```vue
<script setup lang="ts">
import { XsUploadQueue } from "elements-plus-plus/UploadQueue"
import type { XsUploadAdapter } from "elements-plus-plus/UploadQueue"
import "element-plus/dist/index.css"
import "elements-plus-plus/UploadQueue/style.css"

const upload: XsUploadAdapter = async (file, { signal }) => {
  const data = new FormData()
  data.append("file", file)
  const response = await fetch("/api/uploads", {
    method: "POST",
    body: data,
    signal
  })
  if (!response.ok) throw new Error("上传失败，请重试")
  return response.json()
}
</script>

<template>
  <XsUploadQueue :upload="upload" :concurrency="2" :max-files="5" />
</template>
```

此示例中的 `fetch` 适配器只提供完成状态；需要实时进度时，从上传客户端的进度事件调用 `onProgress(0 到 100)`。

## 属性、事件与 Hook

| 名称                               | 用途                                                                          |
| ---------------------------------- | ----------------------------------------------------------------------------- |
| `upload`                           | `(file, { signal, onProgress }) => Promise`，由调用方完成实际传输并返回结果。 |
| `concurrency` / `autoStart`        | 默认并发 `2`、添加后自动启动；关闭自动启动后可手动开始。                      |
| `multiple` / `accept` / `disabled` | 控制文件选择和操作。`accept` 是选择器提示，文件类型由上传接口校验。           |
| `maxFiles` / `maxSize`             | 队列内总文件数和单文件大小限制，`maxSize` 按字节计。移除文件可释放数量名额。  |
| `change` / `reject`                | 队列状态更新时返回列表；文件超过数量或大小限制时返回文件与原因。              |

`useXsUploadQueue(upload, options)` 返回 `items`、`add`、`start`、`cancel`、`retry` 和 `remove`；组件实例也暴露同名接口。取消会立即更新界面，正在传输的文件在适配器结束后释放并发名额。适配器需要响应 `AbortSignal`；组件卸载时会自动取消尚未结束的请求。
