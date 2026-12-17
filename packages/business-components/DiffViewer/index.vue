<script setup lang="ts">
import { computed, ref } from "vue"
import { diffRecords } from "./diffRecords"
import type {
  XsDiffEntry,
  XsDiffKind,
  XsDiffOptions,
  XsDiffValue
} from "./diffRecords"

const props = defineProps<{
  before: XsDiffValue
  after: XsDiffValue
  options?: XsDiffOptions
  labels?: Record<string, string>
  formatValue?: (value: XsDiffValue, entry: XsDiffEntry) => string
}>()

const names: Record<XsDiffKind, string> = {
  added: "新增",
  removed: "删除",
  changed: "修改"
}
const changes = computed(() =>
  diffRecords(props.before, props.after, props.options)
)
const filters = computed(() => {
  const counts = { added: 0, removed: 0, changed: 0 }
  for (const entry of changes.value) counts[entry.kind]++
  return (["added", "removed", "changed"] as const).map((kind) => ({
    kind,
    label: names[kind],
    count: counts[kind]
  }))
})
const filter = ref<XsDiffKind | "all">("all")
const visible = computed(() =>
  filter.value === "all"
    ? changes.value
    : changes.value.filter((entry) => entry.kind === filter.value)
)

function renderValue(entry: XsDiffEntry, side: "before" | "after") {
  if (
    (side === "before" && entry.kind === "added") ||
    (side === "after" && entry.kind === "removed")
  )
    return "—"
  if (entry.masked) return "已隐藏"
  const value = entry[side]!
  if (props.formatValue) return props.formatValue(value, entry)
  return typeof value === "string" ? value || '""' : JSON.stringify(value)
}
</script>

<template>
  <section class="xs-diff-viewer" aria-label="数据差异">
    <div
      v-if="changes.length"
      class="xs-diff-viewer__filters"
      role="group"
      aria-label="筛选变更类型"
    >
      <button
        type="button"
        :aria-pressed="filter === 'all'"
        @click="filter = 'all'"
      >
        全部 {{ changes.length }}
      </button>
      <button
        v-for="item in filters"
        :key="item.kind"
        type="button"
        :aria-pressed="filter === item.kind"
        @click="filter = item.kind"
      >
        {{ item.label }} {{ item.count }}
      </button>
    </div>
    <p v-if="!visible.length" role="status">
      {{ changes.length ? "没有此类变更" : "没有发现变更" }}
    </p>
    <ul v-else class="xs-diff-viewer__list">
      <li
        v-for="entry in visible"
        :key="JSON.stringify([entry.path, entry.kind])"
        class="xs-diff-viewer__row"
      >
        <div class="xs-diff-viewer__heading">
          <strong>{{ labels?.[entry.path] ?? (entry.path || "根值") }}</strong>
          <span class="xs-diff-viewer__badge" :data-kind="entry.kind">
            {{ names[entry.kind] }}
          </span>
        </div>
        <dl class="xs-diff-viewer__values">
          <div>
            <dt>变更前</dt>
            <dd>{{ renderValue(entry, "before") }}</dd>
          </div>
          <div>
            <dt>变更后</dt>
            <dd>{{ renderValue(entry, "after") }}</dd>
          </div>
        </dl>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.xs-diff-viewer {
  color: var(--el-text-color-primary);
  font-size: 14px;
}
.xs-diff-viewer__filters,
.xs-diff-viewer__heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.xs-diff-viewer__filters button {
  padding: 5px 10px;
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  color: var(--el-text-color-primary);
}
.xs-diff-viewer__filters button[aria-pressed="true"] {
  border-color: var(--el-color-primary);
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}
.xs-diff-viewer__list {
  display: grid;
  gap: 8px;
  padding: 0;
  margin: 12px 0 0;
  list-style: none;
}
.xs-diff-viewer__row {
  min-width: 0;
  padding: 12px;
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  overflow-wrap: anywhere;
}
.xs-diff-viewer__badge {
  padding: 1px 6px;
  border-radius: 4px;
  color: var(--el-text-color-primary);
  background: var(--el-color-primary-light-8);
}
.xs-diff-viewer__badge[data-kind="added"] {
  background: var(--el-color-success-light-8);
}
.xs-diff-viewer__badge[data-kind="removed"] {
  background: var(--el-color-danger-light-8);
}
.xs-diff-viewer__values {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 180px), 1fr));
  gap: 8px;
  margin: 8px 0 0;
}
.xs-diff-viewer__values > div {
  min-width: 0;
  padding: 6px 8px;
  background: var(--el-fill-color-light);
  border-radius: 4px;
}
.xs-diff-viewer__values dt {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}
.xs-diff-viewer__values dd {
  margin: 2px 0 0;
  white-space: pre-wrap;
}
</style>
