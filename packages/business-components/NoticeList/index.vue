<template>
  <div class="xs-notice-list">
    <el-tabs v-if="list.length" stretch>
      <el-tab-pane
        v-for="(group, groupIndex) in list"
        :key="groupIndex"
        :name="String(groupIndex)"
        :label="group.title"
      >
        <el-scrollbar max-height="300px">
          <div v-if="group.content.length" class="xs-notice-list__items">
            <button
              v-for="(item, index) in group.content"
              :key="index"
              class="xs-notice-list__item"
              type="button"
              @click="clickItem(item, index)"
            >
              <el-avatar
                v-if="item.avatar"
                :size="36"
                :src="item.avatar"
                class="xs-notice-list__avatar"
              />
              <span class="xs-notice-list__content">
                <span class="xs-notice-list__title">
                  <span>{{ item.title }}</span>
                  <el-tag
                    v-if="item.tag"
                    :type="item.tagType || undefined"
                    size="small"
                  >
                    {{ item.tag }}
                  </el-tag>
                </span>
                <span v-if="item.desc" class="xs-notice-list__description">
                  {{ item.desc }}
                </span>
                <span v-if="item.time" class="xs-notice-list__time">
                  {{ item.time }}
                </span>
              </span>
            </button>
          </div>
          <div v-else class="xs-notice-list__empty" role="status">暂无通知</div>
        </el-scrollbar>
      </el-tab-pane>
    </el-tabs>
    <div v-else class="xs-notice-list__empty" role="status">暂无通知</div>
    <div v-if="actions.length" class="xs-notice-list__actions">
      <button
        v-for="(action, index) in actions"
        :key="index"
        type="button"
        @click="clickAction(action, index)"
      >
        <xs-icon :name="action.icon" />
        <span>{{ action.text }}</span>
      </button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { PropType } from "vue"
import { ElTabs, ElTabPane, ElScrollbar, ElAvatar, ElTag } from "element-plus"
import type { ActionOptions, ListItem, ListOptions } from "./types"
import XsIcon from "../internal/Icon.vue"

defineProps({
  list: { type: Array as PropType<ListOptions[]>, required: true },
  actions: { type: Array as PropType<ActionOptions[]>, default: () => [] }
})
const emits = defineEmits(["clickItem", "clickAction"])
const clickItem = (item: ListItem, index: number) =>
  emits("clickItem", { item, index })
const clickAction = (action: ActionOptions, index: number) =>
  emits("clickAction", { action, index })
</script>

<style lang="scss" scoped>
.xs-notice-list {
  min-width: 0;
  color: var(--el-text-color-primary);
  font-size: 14px;
  :deep(.el-tabs__header) {
    margin: 0;
  }
  :deep(.el-tabs__item) {
    padding: 0 12px;
  }
  :deep(.el-scrollbar__view) {
    min-width: 0;
  }
  button {
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
    &:hover {
      background: var(--el-fill-color-light);
    }
    &:focus-visible {
      outline: 2px solid var(--el-color-primary);
      outline-offset: -2px;
    }
  }
  &__item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    width: 100%;
    padding: 16px 12px;
    text-align: left;
    & + & {
      border-top: 1px solid var(--el-border-color-lighter);
    }
  }
  &__avatar {
    flex-shrink: 0;
  }
  &__content {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  &__title {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 6px 8px;
    line-height: 1.6;
    .el-tag {
      flex-shrink: 0;
    }
  }
  &__description,
  &__time {
    display: block;
    margin-top: 5px;
    color: var(--el-text-color-secondary);
    font-size: 12px;
    line-height: 1.6;
  }
  &__empty {
    padding: 32px 12px;
    text-align: center;
    color: var(--el-text-color-secondary);
  }
  &__actions {
    display: flex;
    border-top: 1px solid var(--el-border-color-light);
    button {
      display: flex;
      flex: 1;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 6px;
      min-width: 0;
      min-height: 44px;
      padding: 10px 6px;
      overflow-wrap: anywhere;
      & + button {
        border-left: 1px solid var(--el-border-color-light);
      }
    }
  }
}
</style>
