<template>
  <el-popover
    :width="300"
    placement="bottom"
    popper-class="xs-notification-popper"
    trigger="click"
    role="dialog"
  >
    <template #reference>
      <button class="xs-notification" type="button" :aria-label="label">
        <el-badge
          :is-dot="isDot"
          :max="Number(max)"
          :value="value"
          :hidden="!isDot && (value === 0 || value === '0' || value === '')"
        >
          <xs-icon :name="icon" fallback="Bell" />
        </el-badge>
      </button>
    </template>
    <slot />
  </el-popover>
</template>

<script lang="ts" setup>
import { ElBadge, ElPopover } from "element-plus"
import XsIcon from "../internal/Icon.vue"

export interface props {
  icon?: string
  value?: number | string
  max?: number | string
  isDot?: boolean
  label?: string
}

withDefaults(defineProps<props>(), {
  icon: "Bell",
  value: 0,
  max: 100,
  isDot: false,
  label: "查看通知"
})
</script>

<style lang="scss" scoped>
.xs-notification {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--el-text-color-primary);
  font: inherit;
  cursor: pointer;
  &:hover,
  &[aria-expanded="true"] {
    background: var(--el-fill-color-light);
  }
  :deep(.el-badge) {
    display: inline-flex;
  }
  :deep(.el-icon) {
    font-size: 22px;
  }
}
</style>

<style>
.xs-notification-popper.el-popover.el-popper {
  max-width: calc(100vw - 24px);
  padding: 12px;
  box-sizing: border-box;
}
</style>
