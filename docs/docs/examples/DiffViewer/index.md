# DiffViewer 数据差异

比较两份 JSON 数据，显示新增、删除和修改。适合用在配置预览、表单修改确认和历史版本对比中。

<ClientOnly>
<div class="xs-demo vp-raw">
  <xs-diff-viewer :before="before" :after="after" :options="options" :labels="labels" />
</div>
</ClientOnly>

<script setup>
const before = { title: "站点设置", published: false, contact: "000-0001", updatedAt: "10:00", tags: [{ id: 1, name: "开发" }, { id: 2, name: "预览" }] }
const after = { title: "组件站设置", visible: true, contact: "000-0002", updatedAt: "11:00", tags: [{ id: 2, name: "预览" }, { id: 1, name: "工程" }] }
const options = { ignore: ["/updatedAt"], mask: ["/contact"], arrayKeys: { "/tags": "id" } }
const labels = { "/title": "名称", "/published": "发布状态", "/visible": "公开可见", "/contact": "联系号码", "/tags/n:1/name": "标签 1 的名称" }
</script>

切换「新增」「删除」「修改」查看对应条目。标签数组调换了顺序，只有实际修改的标签名称会被列出。

## 按需引入

```vue
<script setup lang="ts">
import { XsDiffViewer } from "elements-plus-plus/DiffViewer"
import "element-plus/dist/index.css"
import "elements-plus-plus/DiffViewer/style.css"

const before = { enabled: false, contact: "旧值" }
const after = { enabled: true, contact: "新值" }
</script>

<template>
  <XsDiffViewer
    :before="before"
    :after="after"
    :options="{ mask: ['/contact'] }"
  />
</template>
```

## 属性与工具

- `before` / `after`：JSON 值，仅支持无循环的数据；将 Date 等对象转换成字符串或其他 JSON 值后传入。
- `options.ignore` / `options.mask`：接收 JSON Pointer 路径。忽略的路径及其子项不显示；遮罩的路径只报告是否变化，不返回原值。若不希望暴露是否有变更，请用 `ignore`。
- `options.arrayKeys`：将数组的路径映射到记录的唯一字段。数字 ID `1` 和字符串 ID `"1"` 的路径段分别为 `n:1` 和 `s:1`。缺少 ID 或 ID 重复时，整个数组回退为按索引比较。需要遮罩整个数组时直接指定数组路径。
- `labels`：按路径设置可读的字段名。路径中的 `~` 和 `/` 分别写作 `~0` 和 `~1`，空路径表示根。
- `formatValue(value, entry)`：格式化可见值，仅返回文本。遮罩值不会传给此函数。
- `diffRecords(before, after, options)`：可独立导入的纯函数，返回按路径排列的变更列表；也可以把结果交给你自己的界面渲染。
