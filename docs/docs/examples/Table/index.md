# Table 配置表格

通过配置列生成表格，支持单元格编辑、插槽和分页。loading 显式控制请求状态；数据为空时展示空状态。

<ClientOnly>
  <div class="xs-demo vp-raw">
  <xs-table
    v-model:current-page="currentPage"
    v-model:page-size="pageSize"
    :options="columns"
    :data="rows"
    :loading="loading"
    :total="rows.length"
    pagination
    @check="save"
  />
  <el-button @click="loading = !loading">切换加载状态</el-button>
  <p v-if="saved">最近保存：{{ saved }}</p>
  </div>
</ClientOnly>

<script setup>
import { ref } from "vue"
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const saved = ref("")
const rows = ref([
  { id: 1, name: "XS-UI", description: "配置表格与表单" },
  { id: 2, name: "ChooseIcon", description: "搜索、选择与复制图标" }
])
const columns = [
  { label: "组件", prop: "name", editable: true },
  { label: "说明", prop: "description", editable: true }
]
const save = ({ row }) => {
  saved.value = row.name
  rows.value = rows.value.map((item) =>
    item.id === row.id ? { ...item, name: row.name, description: row.description } : item
  )
}
</script>

## 代码示例

```vue
<script setup lang="ts">
import { ref } from "vue"
import { XsTable } from "@element-plus-plus/business-components"
import type {
  TableOptions,
  TableRow
} from "@element-plus-plus/business-components"

const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const rows = ref([{ id: 1, name: "XS-UI", description: "业务组件" }])
const columns: TableOptions[] = [
  { label: "组件", prop: "name", editable: true },
  { label: "说明", prop: "description", slot: "description" }
]

const save = ({ row }: { row: TableRow }) => {
  // 这里可请求保存接口，成功后按稳定 id 同步父组件数据。
  rows.value = rows.value.map((item) =>
    item.id === row.id ? { ...item, name: String(row.name) } : item
  )
}
</script>

<template>
  <XsTable
    v-model:current-page="currentPage"
    v-model:page-size="pageSize"
    :options="columns"
    :data="rows"
    :loading="loading"
    :total="rows.length"
    pagination
    @check="save"
  >
    <template #description="{ scope }">
      <el-tag>{{ scope.row.description }}</el-tag>
    </template>
  </XsTable>
</template>
```

## 常用属性

| 属性                                  | 说明                                | 默认值           |
| ------------------------------------- | ----------------------------------- | ---------------- |
| options                               | 列配置，类型为 TableOptions[]       | 必填             |
| data                                  | 行数据，组件编辑其内部副本          | 必填             |
| loading                               | 是否显示加载遮罩                    | false            |
| currentPage / v-model:current-page    | 当前页码                            | 1                |
| pageSize / v-model:page-size          | 每页条数                            | 10               |
| total                                 | 数据总数                            | 0                |
| pageSizes                             | 每页条数选项                        | [10, 20, 30, 40] |
| pagination                            | 是否显示分页                        | false            |
| paginationAlign                       | 分页对齐方式：left / center / right | left             |
| editIcon                              | 编辑按钮图标名称，例如 Edit 或 edit | edit             |
| isEditRow                             | 启用原有行编辑交互                  | false            |
| editRowIndex / v-model:edit-row-index | 行编辑按钮标识，清空时退出编辑      | ""               |

其他属性透传至 Element Plus Table。原有加载文案、背景、spinner、svg 和 svg-view-box 属性继续可用。

## 列配置

| 字段     | 说明                               |
| -------- | ---------------------------------- |
| label    | 表头名称                           |
| prop     | 行数据字段；操作列可以省略         |
| width    | 列宽，string 或 number             |
| align    | left / center / right              |
| slot     | 自定义单元格插槽名                 |
| editable | 是否启用单元格编辑                 |
| action   | 是否为操作列；不配置时不显示额外列 |

## 事件与插槽

- check(scope)：确认单元格编辑，scope.row 为编辑后的内部副本，父组件负责保存。
- close(scope)：取消编辑，先恢复原值，再通知父组件。
- size-change(value) / current-change(value)：分页变化；同时发出对应的 v-model 更新事件。
- editCell 插槽接收 { scope, confirm, cancel }，自定义按钮可以调用这两个函数。
- action / editRow 插槽接收 { scope }，用于原有行操作区域。

```vue
<template #editCell="{ confirm, cancel }">
  <el-button size="small" @click.stop="cancel()">取消</el-button>
  <el-button size="small" type="primary" @click.stop="confirm()">
    确定
  </el-button>
</template>
```

分页只通知参数变化，不自动切片或请求接口。加载状态需要调用方在请求前后更新。更新 data 会重新同步内部副本并退出编辑。
