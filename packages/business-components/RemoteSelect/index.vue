<script setup lang="ts">
import { computed, shallowRef, watch } from "vue"
import { ElOption, ElSelect } from "element-plus"
import { useXsRemoteOptions } from "./useXsRemoteOptions"
import type {
  XsFetchRemoteOptions,
  XsRemoteOption,
  XsRemoteValue,
  XsResolveRemoteOptions
} from "./useXsRemoteOptions"

const props = withDefaults(
  defineProps<{
    modelValue?: XsRemoteValue | XsRemoteValue[] | null
    fetchOptions: XsFetchRemoteOptions
    resolveOptions?: XsResolveRemoteOptions
    multiple?: boolean
    disabled?: boolean
    clearable?: boolean
    pageSize?: number
    debounce?: number
    placeholder?: string
    ariaLabel?: string
  }>(),
  {
    clearable: true,
    pageSize: 20,
    debounce: 250,
    placeholder: "输入关键词搜索",
    ariaLabel: "搜索并选择选项"
  }
)

const emit = defineEmits<{
  (
    event: "update:modelValue",
    value: XsRemoteValue | XsRemoteValue[] | null
  ): void
  (event: "resolve-error", error: unknown): void
}>()

const { options, keyword, loading, hasMore, error, search, loadMore, retry } =
  useXsRemoteOptions((query) => props.fetchOptions(query), {
    get pageSize() {
      return props.pageSize
    },
    get debounce() {
      return props.debounce
    }
  })
const selected = computed(() => {
  const value = props.modelValue
  return Array.isArray(value) ? value : value == null ? [] : [value]
})
const cached = shallowRef(new Map<XsRemoteValue, XsRemoteOption>())
const resolvingFailed = shallowRef(false)
const resolutionAttempt = shallowRef(0)
const currentOptions = computed(() => {
  const list = new Map(options.value.map((item) => [item.value, item]))
  for (const value of selected.value) {
    if (!list.has(value)) {
      list.set(
        value,
        cached.value.get(value) ?? { value, label: String(value) }
      )
    }
  }
  return [...list.values()]
})

watch(
  [selected, options, () => props.resolveOptions, resolutionAttempt],
  ([values, results, resolve], _previous, onCleanup) => {
    const known = new Map(results.map((item) => [item.value, item]))
    const next = new Map<XsRemoteValue, XsRemoteOption>()
    for (const value of values) {
      const option = known.get(value) ?? cached.value.get(value)
      if (option) next.set(value, option)
    }
    cached.value = next
    const missing = [...new Set(values.filter((value) => !next.has(value)))]
    resolvingFailed.value = false
    if (!resolve || missing.length === 0) return
    const controller = new AbortController()
    onCleanup(() => controller.abort())
    void (async () => {
      try {
        const received = await resolve(missing, controller.signal)
        if (controller.signal.aborted) return
        const hydrated = new Map(cached.value)
        for (const option of received) {
          if (missing.includes(option.value)) hydrated.set(option.value, option)
        }
        cached.value = hydrated
      } catch (cause) {
        if (!controller.signal.aborted) {
          resolvingFailed.value = true
          emit("resolve-error", cause)
        }
      }
    })()
  },
  { immediate: true }
)

function update(value: unknown) {
  const values = Array.isArray(value) ? value : [value]
  const selectedOptions = new Map(cached.value)
  for (const option of options.value) {
    if (values.includes(option.value)) selectedOptions.set(option.value, option)
  }
  cached.value = selectedOptions
  if (props.multiple) {
    emit("update:modelValue", Array.isArray(value) ? value : [])
  } else {
    // Element Plus versions prior to value-on-clear return an empty string.
    emit(
      "update:modelValue",
      typeof value === "number" || (typeof value === "string" && value !== "")
        ? value
        : null
    )
  }
}

const feedback = shallowRef<HTMLElement>()
const popperOptions = {
  modifiers: [
    {
      name: "offset",
      options: {
        // Keep the controls clear when the dropdown flips above its input.
        offset: ({ placement }: { placement: string }) => [
          0,
          placement.startsWith("top") && feedback.value
            ? feedback.value.offsetHeight + 16
            : 8
        ]
      }
    }
  ]
}

let opened = false
let searched = false
function onFilter(value: string) {
  // Element Plus resets its input on close. Keep paged results when reopened.
  if (!opened && !value) return
  searched = true
  search(value)
}
function onVisible(visible: boolean) {
  opened = visible
  if (visible && !searched) {
    searched = true
    search("", true)
  }
}
</script>

<template>
  <div class="xs-remote-select">
    <div
      v-if="keyword || loading || error || hasMore || resolvingFailed"
      ref="feedback"
      class="xs-remote-select__feedback"
    >
      <span v-if="keyword">筛选：{{ keyword }}</span>
      <button
        v-if="keyword"
        type="button"
        :disabled="disabled"
        @click="search('', true)"
      >
        清空筛选
      </button>
      <span v-if="loading" role="status">正在加载选项…</span>
      <template v-else-if="error">
        <span role="status">选项加载失败</span>
        <button type="button" :disabled="disabled" @click="retry">
          重试搜索
        </button>
      </template>
      <button
        v-else-if="hasMore"
        type="button"
        :disabled="disabled"
        @click="loadMore"
      >
        加载更多
      </button>
      <button
        v-if="resolvingFailed"
        type="button"
        :disabled="disabled"
        @click="resolutionAttempt++"
      >
        重试加载已选项
      </button>
    </div>
    <ElSelect
      :model-value="modelValue ?? (multiple ? [] : undefined)"
      :multiple="multiple"
      :disabled="disabled"
      :clearable="clearable"
      :placeholder="placeholder"
      :aria-label="ariaLabel"
      :loading="loading && !currentOptions.length"
      :filter-method="onFilter"
      :popper-options="popperOptions"
      filterable
      loading-text="正在加载选项…"
      no-data-text="没有匹配选项"
      @visible-change="onVisible"
      @update:model-value="update"
    >
      <ElOption
        v-for="option in currentOptions"
        :key="option.value"
        :value="option.value"
        :label="option.label"
        :disabled="option.disabled"
      >
        <slot name="option" :option="option">{{ option.label }}</slot>
      </ElOption>
    </ElSelect>
  </div>
</template>

<style scoped>
.xs-remote-select {
  display: grid;
  min-width: 0;
  gap: 8px;
}
.xs-remote-select :deep(.el-select) {
  width: 100%;
}
.xs-remote-select__feedback {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  color: var(--el-text-color-secondary);
  font-size: 13px;
  overflow-wrap: anywhere;
}
.xs-remote-select__feedback button {
  padding: 4px 8px;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  color: var(--el-color-primary);
}
.xs-remote-select__feedback button:disabled {
  color: var(--el-text-color-disabled);
}
</style>
