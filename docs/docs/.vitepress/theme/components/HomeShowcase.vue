<script setup lang="ts">
import { computed, ref } from "vue"
import { withBase } from "vitepress"
import { toLine } from "@element-plus-plus/utils"

const tabs = [
  {
    label: "配置表格",
    name: "Table",
    code: '<XsTable :options="columns" :data="rows" />'
  },
  {
    label: "图标选择",
    name: "ChooseIcon",
    code: '<XsChooseIcon v-model:visible="visible" @select="select" />'
  },
  {
    label: "动态进度",
    name: "Progress",
    code: '<XsProgress :percentage="percentage" Animation />'
  }
]
const active = ref(0)
const keyword = ref("")
const rows = ref([
  {
    id: 1,
    name: "Table",
    description: "表格数据与列配置",
    feature: "点击名称旁的图标编辑"
  },
  {
    id: 2,
    name: "ChooseIcon",
    description: "图标搜索与选择",
    feature: "搜索 · 选择 · 复制"
  },
  {
    id: 3,
    name: "Progress",
    description: "动态进度反馈",
    feature: "动态更新 · 平滑过渡"
  }
])
const filteredRows = computed(() =>
  rows.value.filter((item) =>
    `${item.name} ${item.description}`
      .toLowerCase()
      .includes(keyword.value.trim().toLowerCase())
  )
)
const columns = [
  { prop: "name", label: "组件名称", width: 190, editable: true },
  { prop: "description", label: "使用场景" },
  { prop: "feature", label: "交互能力", slot: "feature" }
]
const save = ({ row }: { row: { id: number; name: string } }) => {
  rows.value = rows.value.map((item) =>
    item.id === row.id ? { ...item, name: row.name } : item
  )
}
const visible = ref(false)
const selected = ref("MagicStick")
const selectIcon = (name: string) => {
  selected.value = name
}
const percentage = ref(65)
const tabKeydown = (event: KeyboardEvent, index: number) => {
  let next = index
  if (event.key === "ArrowRight") next = (index + 1) % tabs.length
  else if (event.key === "ArrowLeft")
    next = (index - 1 + tabs.length) % tabs.length
  else if (event.key === "Home") next = 0
  else if (event.key === "End") next = tabs.length - 1
  else return
  event.preventDefault()
  active.value = next
  ;(event.currentTarget as HTMLElement).parentElement
    ?.querySelector<HTMLButtonElement>(`#demo-tab-${next}`)
    ?.focus()
}
</script>

<template>
  <div class="home-showcase">
    <div class="showcase-tabs" role="tablist" aria-label="组件交互演示">
      <button
        v-for="(tab, index) in tabs"
        :id="`demo-tab-${index}`"
        :key="tab.name"
        type="button"
        role="tab"
        :aria-selected="active === index"
        :tabindex="active === index ? 0 : -1"
        aria-controls="demo-panel"
        @click="active = index"
        @keydown="tabKeydown($event, index)"
      >
        {{ tab.label }}
      </button>
      <span class="showcase-caption" aria-hidden="true">
        XS-UI / {{ tabs[active].name }}
      </span>
    </div>
    <div
      id="demo-panel"
      role="tabpanel"
      :aria-labelledby="`demo-tab-${active}`"
      tabindex="0"
      class="showcase-body"
    >
      <Transition name="showcase" mode="out-in">
        <div
          v-if="active === 0"
          key="table"
          class="showcase-pane table-example"
        >
          <div class="table-toolbar">
            <span>
              组件清单
              <small>可编辑示例</small>
            </span>
            <input
              v-model="keyword"
              type="search"
              aria-label="筛选示例表格"
              placeholder="搜索组件…"
            />
          </div>
          <xs-table
            :options="columns"
            :data="filteredRows"
            :loading="false"
            @check="save"
          >
            <template #feature="{ scope }">
              <span class="feature-label">{{ scope.row.feature }}</span>
            </template>
          </xs-table>
          <p class="preview-hint">
            点击编辑图标修改名称，确认保存或取消恢复原值。
          </p>
        </div>
        <div
          v-else-if="active === 1"
          key="icons"
          class="showcase-pane icon-example"
        >
          <div class="selected-icon" aria-hidden="true">
            <component :is="`el-icon-${toLine(selected)}`" />
          </div>
          <div class="icon-details">
            <span class="example-kicker">CHOOSE ICON</span>
            <h3>{{ selected }}</h3>
            <p>按名称找到图标，选择后复制组件代码。</p>
            <xs-chooseIcon v-model:visible="visible" @select="selectIcon" />
            <code>&lt;el-icon-{{ toLine(selected) }} /&gt;</code>
          </div>
        </div>
        <div v-else key="progress" class="showcase-pane progress-example">
          <xs-progress
            :percentage="percentage"
            type="circle"
            :width="140"
            :stroke-width="9"
            color="var(--el-color-primary)"
            Animation
            :time="500"
          />
          <div class="progress-controls">
            <span class="example-kicker">DYNAMIC PROGRESS</span>
            <h3>进度随你而动。</h3>
            <p>拖动滑块，体验数值更新与过渡。</p>
            <label for="preview-progress">
              目标进度
              <output>{{ percentage }}%</output>
            </label>
            <input
              id="preview-progress"
              v-model.number="percentage"
              type="range"
              min="0"
              max="100"
              step="5"
            />
            <button
              type="button"
              @click="percentage = percentage === 100 ? 25 : 100"
            >
              {{ percentage === 100 ? "重设进度" : "设为完成" }}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </Transition>
    </div>
    <div class="showcase-footer">
      <code>{{ tabs[active].code }}</code>
      <a :href="withBase(`/examples/${tabs[active].name}/`)">
        查看文档
        <span aria-hidden="true">↗</span>
      </a>
    </div>
  </div>
</template>

<style scoped>
.home-showcase {
  overflow: hidden;
  background: var(--xs-surface);
  border: 1px solid var(--vp-c-border);
  border-radius: 10px;
  box-shadow: var(--xs-shadow);
}
.showcase-tabs {
  display: flex;
  align-items: stretch;
  padding: 0 24px;
  border-bottom: 1px solid var(--vp-c-divider);
}
.showcase-tabs button {
  position: relative;
  min-height: 54px;
  padding: 0 18px;
  color: var(--vp-c-text-2);
  font-size: 13px;
  cursor: pointer;
  transition: color 0.18s;
}
.showcase-tabs button:first-child {
  margin-left: -18px;
}
.showcase-tabs button:hover,
.showcase-tabs button[aria-selected="true"] {
  color: var(--vp-c-brand-1);
}
.showcase-tabs button[aria-selected="true"]::after {
  position: absolute;
  right: 18px;
  bottom: -1px;
  left: 18px;
  height: 2px;
  content: "";
  background: var(--vp-c-brand-3);
}
.showcase-caption {
  align-self: center;
  margin-left: auto;
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
}
.showcase-body {
  padding: 24px 28px;
}
.showcase-pane {
  min-height: 275px;
}
.table-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
  font-size: 14px;
  font-weight: 600;
}
.table-toolbar small {
  margin-left: 10px;
  color: var(--vp-c-text-3);
  font-size: 11px;
  font-weight: 400;
}
.table-toolbar input {
  width: 180px;
  height: 32px;
  padding: 0 10px;
  color: var(--vp-c-text-1);
  font-size: 12px;
  font-weight: 400;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
  border-radius: 5px;
}
.table-toolbar input::placeholder {
  color: var(--vp-c-text-3);
}
.table-example :deep(.el-table) {
  --el-table-bg-color: var(--xs-surface);
  --el-table-tr-bg-color: var(--xs-surface);
  --el-table-header-bg-color: var(--vp-c-bg-alt);
  --el-table-header-text-color: var(--vp-c-text-2);
  font-size: 13px;
}
.table-example :deep(.el-table__cell) {
  padding: 14px 0;
}
.feature-label {
  color: var(--vp-c-text-2);
  font-size: 12px;
}
.preview-hint {
  margin: 15px 0 0;
  color: var(--vp-c-text-3);
  font-size: 11px;
}
.showcase-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 16px 28px;
  background: var(--vp-c-bg-alt);
  border-top: 1px solid var(--vp-c-divider);
}
.showcase-footer code {
  min-width: 0;
  overflow: auto;
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  white-space: nowrap;
}
.showcase-footer a {
  flex-shrink: 0;
  color: var(--vp-c-brand-1);
  font-size: 11px;
  text-decoration: none;
}
.icon-example,
.progress-example {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 64px;
}
.selected-icon {
  display: grid;
  width: 140px;
  height: 140px;
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
  border: 1px solid var(--vp-c-divider);
  border-radius: 24px;
  place-items: center;
}
.selected-icon svg {
  width: 64px;
  height: 64px;
}
.example-kicker {
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  letter-spacing: 1px;
}
.icon-details h3,
.progress-controls h3 {
  margin: 8px 0;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.5px;
}
.icon-details p,
.progress-controls p {
  margin: 0 0 20px;
  color: var(--vp-c-text-2);
  font-size: 13px;
}
.icon-details code {
  display: block;
  margin-top: 14px;
  color: var(--vp-c-text-3);
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
}
.progress-controls {
  width: 300px;
  max-width: 100%;
}
.progress-controls label {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  color: var(--vp-c-text-2);
  font-size: 12px;
}
.progress-controls input {
  width: 100%;
  cursor: pointer;
  accent-color: var(--vp-c-brand-3);
}
.progress-controls button {
  margin-top: 14px;
  color: var(--vp-c-brand-1);
  font-size: 12px;
  cursor: pointer;
}
.progress-controls button span {
  padding-left: 14px;
}
.showcase-enter-active,
.showcase-leave-active {
  transition: opacity 0.12s, transform 0.12s;
}
.showcase-enter-from,
.showcase-leave-to {
  opacity: 0;
  transform: translateY(4px);
}
@media (max-width: 767px) {
  .showcase-tabs {
    padding: 0 16px;
  }
  .showcase-tabs button {
    min-height: 48px;
    padding: 0 14px;
    font-size: 12px;
  }
  .showcase-tabs button:first-child {
    margin-left: -14px;
  }
  .showcase-caption {
    display: none;
  }
  .showcase-body {
    padding: 18px 16px;
  }
  .showcase-pane {
    min-height: 300px;
  }
  .table-toolbar {
    align-items: stretch;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 12px;
  }
  .table-toolbar input {
    width: 100%;
  }
  .table-example :deep(.el-table__body-wrapper),
  .table-example :deep(.el-table__header-wrapper) {
    font-size: 12px;
  }
  .showcase-footer {
    flex-wrap: wrap;
    gap: 10px;
    padding: 14px 16px;
  }
  .showcase-footer code {
    width: 100%;
    font-size: 10px;
  }
  .icon-example,
  .progress-example {
    flex-direction: column;
    gap: 20px;
    padding: 8px 0;
    text-align: center;
  }
  .selected-icon {
    width: 80px;
    height: 80px;
    border-radius: 16px;
  }
  .selected-icon svg {
    width: 40px;
    height: 40px;
  }
  .icon-details h3,
  .progress-controls h3 {
    font-size: 20px;
  }
  .icon-details p,
  .progress-controls p {
    margin-bottom: 14px;
    font-size: 12px;
  }
  .progress-example :deep(.el-progress--circle) {
    transform: scale(0.8);
    margin: -14px 0;
  }
  .progress-controls {
    width: 240px;
  }
}
</style>
