<script setup lang="ts">
import { computed, ref, watch } from "vue"
import { ElButton, ElProgress } from "element-plus"
import { useXsUploadQueue } from "./useXsUploadQueue"
import type {
  XsUploadAdapter,
  XsUploadItem,
  XsUploadStatus
} from "./useXsUploadQueue"

const props = withDefaults(
  defineProps<{
    upload: XsUploadAdapter
    concurrency?: number
    autoStart?: boolean
    multiple?: boolean
    accept?: string
    maxFiles?: number
    maxSize?: number
    disabled?: boolean
  }>(),
  { concurrency: 2, autoStart: true, multiple: true }
)

const emit = defineEmits<{
  (event: "change", items: readonly XsUploadItem[]): void
  (event: "reject", file: File, reason: "too-large" | "limit"): void
}>()

const queue = useXsUploadQueue((file, context) => props.upload(file, context), {
  get concurrency() {
    return props.concurrency
  },
  get autoStart() {
    return props.autoStart
  }
})
const { items, start, cancel, retry, remove } = queue
const input = ref<HTMLInputElement>()
const feedback = ref("")
const canStart = computed(
  () => !props.autoStart && items.value.some((item) => item.status === "queued")
)
const names: Record<XsUploadStatus, string> = {
  queued: "等待上传",
  uploading: "上传中",
  success: "上传成功",
  error: "上传失败",
  canceled: "已取消"
}

function add(files: Iterable<File>) {
  if (props.disabled) return []
  const accepted: File[] = []
  const errors: string[] = []
  for (const file of files) {
    if (props.maxSize != null && file.size > props.maxSize) {
      errors.push(`${file.name} 超过大小限制`)
      emit("reject", file, "too-large")
    } else if (
      props.maxFiles != null &&
      items.value.length + accepted.length >= props.maxFiles
    ) {
      errors.push(`${file.name} 超过队列文件数限制`)
      emit("reject", file, "limit")
    } else accepted.push(file)
  }
  feedback.value = errors.join("；")
  return queue.add(accepted)
}

function choose(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files) add(Array.from(target.files))
  target.value = ""
}

watch(items, (value) => emit("change", value))
defineExpose({ ...queue, add })
</script>

<template>
  <section class="xs-upload-queue" aria-label="文件上传队列">
    <div class="xs-upload-queue__toolbar">
      <input
        ref="input"
        type="file"
        :multiple="multiple"
        :accept="accept"
        :disabled="disabled"
        hidden
        @change="choose"
      />
      <ElButton
        native-type="button"
        type="primary"
        :disabled="disabled"
        @click="input?.click()"
      >
        添加文件
      </ElButton>
      <ElButton
        v-if="canStart"
        native-type="button"
        :disabled="disabled"
        @click="start"
      >
        开始上传
      </ElButton>
      <span v-if="!items.length && !feedback">暂无文件</span>
    </div>
    <p v-if="feedback" class="xs-upload-queue__error" role="status">
      {{ feedback }}
    </p>
    <ul v-if="items.length" class="xs-upload-queue__list">
      <li v-for="item in items" :key="item.id" class="xs-upload-queue__item">
        <div class="xs-upload-queue__heading">
          <strong>{{ item.file.name }}</strong>
          <span role="status">{{ names[item.status] }}</span>
        </div>
        <ElProgress
          v-if="item.status === 'uploading'"
          :percentage="item.progress"
          :aria-label="`${item.file.name} 上传进度`"
        />
        <p v-if="item.error" class="xs-upload-queue__error">
          {{ item.error.message }}
        </p>
        <div class="xs-upload-queue__actions">
          <button
            v-if="item.status === 'queued' || item.status === 'uploading'"
            type="button"
            :aria-label="`取消 ${item.file.name}`"
            :disabled="disabled"
            @click="cancel(item.id)"
          >
            取消
          </button>
          <button
            v-if="item.status === 'error' || item.status === 'canceled'"
            type="button"
            :aria-label="`重试 ${item.file.name}`"
            :disabled="disabled"
            @click="retry(item.id)"
          >
            重试
          </button>
          <button
            type="button"
            :aria-label="`移除 ${item.file.name}`"
            :disabled="disabled"
            @click="remove(item.id)"
          >
            移除
          </button>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.xs-upload-queue {
  color: var(--el-text-color-primary);
  font-size: 14px;
}
.xs-upload-queue__toolbar,
.xs-upload-queue__heading,
.xs-upload-queue__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.xs-upload-queue__toolbar :deep(.el-button + .el-button) {
  margin: 0;
}
.xs-upload-queue__toolbar span,
.xs-upload-queue__heading span {
  color: var(--el-text-color-secondary);
}
.xs-upload-queue__list {
  display: grid;
  gap: 8px;
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}
.xs-upload-queue__item {
  display: grid;
  min-width: 0;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid var(--el-border-color);
  border-radius: 8px;
  overflow-wrap: anywhere;
}
.xs-upload-queue__heading {
  justify-content: space-between;
}
.xs-upload-queue__actions button {
  padding: 4px 8px;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  color: var(--el-color-primary);
}
.xs-upload-queue__actions button:disabled {
  color: var(--el-text-color-disabled);
}
.xs-upload-queue__error {
  margin: 4px 0 0;
  color: var(--el-color-danger);
}
</style>
