<!--
 * new page
 * @author: ZhangXusen
 * @since: 2022-08-09
 * index.vue
-->
<template>
  <el-table
    v-loading="isLoading"
    :data="tableData"
    :element-loading-background="elementLoadingBackground"
    :element-loading-spinner="elementLoadingIcon"
    :element-loading-svg="elementLoadingSvg"
    :element-loading-svg-view-box="elementLoadingSvgViewBox"
    :element-loading-text="elementLoadingText"
    v-bind="$attrs"
    @row-click="rowClick"
  >
    <template v-for="(item, index) in tableOptions" :key="index">
      <!-- 传入自定义slot -->
      <el-table-column
        v-if="item.prop && !item.action"
        :align="item.align"
        :label="item.label"
        :prop="item.prop"
        :width="item.width"
      >
        <template #default="scope">
          <!-- 可编辑行内容 -->
          <template v-if="scope.row.rowEdit">
            <el-input v-model="scope.row[item.prop]"></el-input>
          </template>
          <!-- 默认行内容 -->
          <template v-else>
            <!-- 点击编辑后状态，确保只能同时一个编辑一个 -->
            <template v-if="scope.$index + scope.column.id === currentEdit">
              <div style="display: flex">
                <el-input v-model="scope.row[item.prop]"></el-input>
                <!-- 用户自定义编辑状态的√,×部分 -->
                <slot
                  v-if="$slots.editCell"
                  :scope="scope"
                  :confirm="() => check(scope)"
                  :cancel="() => close(scope)"
                  name="editCell"
                ></slot>
                <!-- 默认√×内容 -->
                <div v-else class="icons">
                  <button
                    type="button"
                    class="cell-action check"
                    aria-label="确认编辑"
                    @click.stop="check(scope)"
                  >
                    <Check />
                  </button>
                  <button
                    type="button"
                    class="cell-action close"
                    aria-label="取消编辑"
                    @click.stop="close(scope)"
                  >
                    <Close />
                  </button>
                </div>
              </div>
            </template>
            <!-- 正常显示状态 -->
            <template v-else>
              <slot v-if="item.slot" :name="item.slot" :scope="scope"></slot>
              <span v-else>{{ scope.row[item.prop] }}</span>
              <button
                v-if="item.editable"
                type="button"
                class="cell-action"
                :aria-label="'编辑' + item.label"
                @click.stop="clickEdit(scope)"
              >
                <component :is="editIconComponent" />
              </button>
            </template>
          </template>
        </template>
      </el-table-column>
    </template>
    <el-table-column
      v-if="actionOptions"
      column-key="xs-table-action"
      :align="actionOptions?.align"
      :label="actionOptions?.label"
      :width="actionOptions?.width"
    >
      <template #default="scope">
        <slot v-if="scope.row.rowEdit" :scope="scope" name="editRow"></slot>
        <slot v-else :scope="scope" name="action"></slot>
      </template>
    </el-table-column>
  </el-table>
  <div
    v-if="pagination && !isLoading"
    :style="{ justifyContent: justifyContent }"
    class="xs-table-pagination"
  >
    <el-pagination
      :current-page="currentPage"
      :page-size="pageSize"
      :page-sizes="pageSizes"
      :total="total"
      :pager-count="5"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    ></el-pagination>
  </div>
</template>

<script lang="ts" setup>
import { cloneDeep } from "lodash"
import { computed, ref, watch } from "vue"
import type { PropType } from "vue"
import * as Icons from "@element-plus/icons-vue"
import { Check, Close, Edit } from "@element-plus/icons-vue"
import type { TableOptions, TableRow } from "./types"

interface CellScope {
  row: TableRow
  $index: number
  column: { id: string; property: string; columnKey?: string }
}

const props = defineProps({
  options: {
    type: Array as PropType<TableOptions[]>,
    required: true
  },
  data: {
    type: Array as PropType<TableRow[]>,
    required: true
  },
  loading: {
    type: Boolean,
    default: false
  },
  //加载过程配置
  elementLoadingText: {
    type: String
  },
  elementLoadingIcon: {
    type: String
  },
  elementLoadingBackground: {
    type: String
  },
  elementLoadingSvg: {
    type: String
  },
  //加载svg的配置
  elementLoadingSvgViewBox: {
    type: String
  },
  //可编辑单元格图标
  editIcon: {
    type: String,
    default: "edit"
  },
  //是否可以编辑行
  isEditRow: {
    type: Boolean,
    default: false
  },
  //编辑行按钮标识
  editRowIndex: {
    type: String,
    default: ""
  },
  currentPage: {
    type: Number,
    default: 1
  },
  pageSizes: {
    type: Array as PropType<number[]>,
    default: () => {
      return [10, 20, 30, 40]
    }
  },
  pageSize: {
    type: Number,
    default: 10
  },
  total: {
    type: Number,
    default: 0
  },
  //是否显示分页
  pagination: {
    type: Boolean,
    default: false
  },
  // 显示分页的对齐方式
  paginationAlign: {
    type: String as PropType<"left" | "center" | "right">,
    default: "left"
  }
})

const tableOptions = computed(() =>
  props.options.filter((item) => !item.action)
)
const actionOptions = computed(() =>
  props.options.find((item) => item.action === true)
)

const isLoading = computed(() => props.loading)
const editIconComponent = computed(() => {
  const name = props.editIcon.toLowerCase().replace(/-/g, "")
  const key = Object.keys(Icons).find((key) => key.toLowerCase() === name)
  return key ? Icons[key as keyof typeof Icons] : Edit
})

//可编辑单元格逻辑处理
const emits = defineEmits([
  "check",
  "close",
  "update:editRowIndex",
  "update:currentPage",
  "update:pageSize",
  "size-change",
  "current-change"
])

const currentEdit = ref<string>("")
let editingCell: { row: TableRow; prop: string; value: unknown } | undefined

const restoreCell = () => {
  if (editingCell)
    editingCell.row[editingCell.prop] = cloneDeep(editingCell.value)
  editingCell = undefined
}

const clickEdit = (scope: CellScope) => {
  restoreCell()
  editingCell = {
    row: scope.row,
    prop: scope.column.property,
    value: cloneDeep(scope.row[scope.column.property])
  }
  currentEdit.value = scope.$index + scope.column.id //每一单元格唯一标识
}
//点√
const check = (scope: CellScope) => {
  currentEdit.value = ""
  editingCell = undefined
  emits("check", scope)
}
// 点×
const close = (scope: CellScope) => {
  restoreCell()
  currentEdit.value = ""
  emits("close", scope)
}

// const clickEditCell = () => {
// 	currentEdit.value = "";
// };

//可编辑列逻辑处理

const tableData = ref<TableRow[]>([])

const cloneEditRowIndex = ref<string>(props.editRowIndex) //拷贝标识符
watch(
  () => props.data,
  (newVal) => {
    editingCell = undefined
    currentEdit.value = ""
    tableData.value = cloneDeep(newVal).map((item) => ({
      ...item,
      rowEdit: false
    }))
  },
  { deep: true, immediate: true }
)
//监听父组件标识
watch(
  () => props.editRowIndex, //当前点击的是编辑还是取消
  (newVal) => {
    cloneEditRowIndex.value = newVal
    if (!newVal)
      tableData.value.forEach((row) => {
        row.rowEdit = false
      })
  }
)

//点击每一行的事件
const rowClick = (row: TableRow, col: CellScope["column"] | undefined) => {
  // console.log(row);
  // console.log(col);
  //判断点击的是否为操作项
  if (actionOptions.value && col?.columnKey === "xs-table-action") {
    //编辑行
    if (
      props.isEditRow &&
      props.editRowIndex &&
      cloneEditRowIndex.value === props.editRowIndex
    ) {
      restoreCell()
      currentEdit.value = ""
      //当前点击的按钮是做可编辑操作
      row.rowEdit = !row.rowEdit
      // 重置其他行的可编辑标识
      tableData.value.map((item) => {
        if (item !== row) item.rowEdit = false
      })
      //重置按钮标识
      if (!row.rowEdit) emits("update:editRowIndex", "")
    }
  }
}
//点击编辑图标
// const clickEdit = () => {};

//分页处理
//条数改变
const handleSizeChange = (val: number) => {
  emits("update:pageSize", val)
  emits("size-change", val)
}
//页数改变
const handleCurrentChange = (val: number) => {
  emits("update:currentPage", val)
  emits("current-change", val)
}

// 表格分页的排列方式
let justifyContent = computed(() => {
  if (props.paginationAlign === "left") return "flex-start"
  else if (props.paginationAlign === "right") return "flex-end"
  else return "center"
})
</script>

<style lang="scss" scoped>
svg {
  position: relative;
  top: 4px;
  margin-left: 6px;
}

.icons {
  display: flex;

  .check {
    color: var(--el-color-success);
    cursor: pointer;
  }

  .close {
    color: var(--el-color-danger);
    cursor: pointer;
  }
}

.cell-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  min-height: 28px;
  margin-left: 4px;
  padding: 4px;
  color: var(--el-color-primary);
  cursor: pointer;
  background: transparent;
  border: none;
  border-radius: 4px;

  &:focus-visible {
    outline: 2px solid var(--el-color-primary);
  }

  svg {
    position: static;
    width: 16px;
    height: 16px;
    margin: 0;
  }
}

.xs-table-pagination {
  display: flex;
  align-items: center;
  margin-top: 16px;
  min-width: 0;
  :deep(.el-pagination) {
    flex-wrap: wrap;
    justify-content: inherit;
    gap: 8px 0;
    max-width: 100%;
    white-space: normal;
  }
}
@media (max-width: 640px) {
  .xs-table-pagination {
    :deep(.el-pagination) {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      width: 100%;
      gap: 10px 0;
      --el-pagination-button-width: 24px;
      --el-pagination-font-size: 12px;
    }
    :deep(.el-pagination__total) {
      grid-column: 1;
    }
    :deep(.el-pagination__sizes) {
      grid-column: 2 / 4;
      justify-self: end;
      margin: 0;
    }
    :deep(.btn-prev) {
      grid-row: 2;
      grid-column: 1;
      margin: 0;
    }
    :deep(.el-pager) {
      grid-row: 2;
      grid-column: 2;
      justify-self: center;
    }
    :deep(.btn-next) {
      grid-row: 2;
      grid-column: 3;
      margin: 0;
    }
    :deep(.el-pagination__jump) {
      grid-column: 1 / 4;
      justify-self: end;
      margin: 0;
    }
  }
}
</style>
