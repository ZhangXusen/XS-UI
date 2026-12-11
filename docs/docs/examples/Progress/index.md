# Progress 动态进度

支持后续更新、递增和递减；动画结束时到达目标值，卸载后停止动画。系统启用“减少动态效果”时直接显示目标值。

<ClientOnly>
<div class="xs-demo vp-raw">
<xs-progress :percentage="percentage" Animation :time="800" />
<el-button @click="percentage = percentage === 65 ? 25 : 65">切换进度</el-button>
</div>
</ClientOnly>

<script setup>
import { ref } from "vue"
const percentage = ref(65)
</script>

## 代码示例

```vue
<script setup lang="ts">
import { ref } from "vue"
import { XsProgress } from "@element-plus-plus/business-components"
const percentage = ref(65)
</script>

<template>
  <XsProgress :percentage="percentage" Animation :time="800" />
  <button @click="percentage = 25">更新进度</button>
</template>
```

## 属性

| 属性       | 说明                                                        | 类型    | 默认值 |
| ---------- | ----------------------------------------------------------- | ------- | ------ |
| percentage | 目标进度，约束为 0–100，支持小数                            | number  | 0      |
| Animation  | 是否启用动画，保留原有属性名称                              | boolean | false  |
| time       | 从当前值到目标值的动画时长，单位毫秒；小于等于 0 时立即完成 | number  | 3000   |

其他属性透传给 Element Plus Progress，例如 `type`、`status`、`stroke-width` 和 `text-inside`。
