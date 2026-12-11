<template>
  <div class="xs-choose-icon">
    <el-button type="primary" @click="dialogVisible = true">选择图标</el-button>
    <el-dialog v-model="dialogVisible" :title="title" class="xs-icon-dialog">
      <el-input
        v-model="keyword"
        aria-label="搜索图标"
        placeholder="输入图标名称，例如 Arrow、Search"
        clearable
      />
      <p class="icon-count" role="status">
        共 {{ filteredIcons.length }} 个图标
      </p>
      <el-scrollbar max-height="360px">
        <div v-if="filteredIcons.length" class="icon-grid">
          <button
            v-for="name in filteredIcons"
            :key="name"
            type="button"
            class="icon-option"
            :aria-label="'选择 ' + name + ' 图标并复制代码'"
            :disabled="copying"
            @click="selectIcon(name)"
          >
            <component :is="Icons[name]" aria-hidden="true" />
            <span>{{ name }}</span>
          </button>
        </div>
        <el-empty v-else description="没有找到匹配的图标，试试其他名称" />
      </el-scrollbar>
    </el-dialog>
  </div>
</template>

<script lang="ts" setup>
import * as Icons from "@element-plus/icons-vue"
import { computed, ref, watch } from "vue"
import { toLine, useCopy } from "@element-plus-plus/utils"

const props = withDefaults(
  defineProps<{
    title?: string
    visible?: boolean
  }>(),
  { title: "选择图标", visible: false }
)
const emit = defineEmits<{
  (event: "update:visible", visible: boolean): void
  (event: "select", name: string, code: string): void
}>()

const dialogVisible = computed({
  get: () => props.visible,
  set: (visible: boolean) => emit("update:visible", visible)
})
const keyword = ref("")
const copying = ref(false)
const iconNames = Object.keys(Icons) as (keyof typeof Icons)[]
const filteredIcons = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  return iconNames.filter((name) => name.toLowerCase().includes(query))
})

watch(
  () => props.visible,
  (visible) => {
    if (visible) keyword.value = ""
  }
)

const selectIcon = async (name: keyof typeof Icons) => {
  if (copying.value) return
  copying.value = true
  try {
    const code = "<el-icon-" + toLine(name) + " />"
    if (await useCopy(code)) {
      emit("select", name, code)
      dialogVisible.value = false
    }
  } finally {
    copying.value = false
  }
}
</script>

<style lang="scss" scoped>
.xs-choose-icon :deep(.xs-icon-dialog) {
  width: min(640px, calc(100vw - 32px));
}

.icon-count {
  margin: 12px 0;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 8px;
  padding: 2px;
}

.icon-option {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  justify-content: center;
  min-height: 88px;
  padding: 12px 6px;
  font: inherit;
  color: var(--el-text-color-regular);
  cursor: pointer;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--el-border-radius-base);
  transition: color 0.15s, background-color 0.15s;

  &:hover,
  &:focus-visible {
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
    border-color: var(--el-color-primary-light-5);
    outline: 2px solid var(--el-color-primary);
    outline-offset: -2px;
  }

  &:disabled {
    cursor: wait;
    opacity: 0.6;
  }

  svg {
    width: 24px;
    height: 24px;
  }

  span {
    width: 100%;
    overflow: hidden;
    font-size: 12px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

@media (prefers-reduced-motion: reduce) {
  .icon-option {
    transition: none;
  }
}
</style>
