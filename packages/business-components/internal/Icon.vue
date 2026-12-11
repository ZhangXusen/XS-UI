<template>
  <el-icon v-if="component" aria-hidden="true">
    <component :is="component" />
  </el-icon>
</template>

<script setup lang="ts">
import { computed } from "vue"
import { ElIcon } from "element-plus"
import * as Icons from "@element-plus/icons-vue"

const props = defineProps<{ name?: string; fallback?: string }>()
// Accept PascalCase, kebab-case and the lowercase aliases used by older demos.
const normalize = (name: string) =>
  name
    .replace(/^el-icon-/, "")
    .replace(/-/g, "")
    .toLowerCase()
const icons = new Map(
  Object.entries(Icons).map(([name, icon]) => [normalize(name), icon])
)
const component = computed(
  () =>
    icons.get(normalize(props.name || "")) ||
    icons.get(normalize(props.fallback || ""))
)
</script>
