<script setup lang="ts">
import { computed, ref } from "vue"
import { withBase } from "vitepress"
import { components } from "./catalog"

const props = defineProps<{ featured?: boolean }>()
const keyword = ref("")
const category = ref("全部")
const categories = ["全部", "选择输入", "数据展示", "导航反馈"]
const filtered = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  return components.filter(
    (item) =>
      (!props.featured || item.featured) &&
      (category.value === "全部" || item.category === category.value) &&
      `${item.name} ${item.title} ${item.description}`
        .toLowerCase()
        .includes(query)
  )
})
</script>

<template>
  <div class="xs-catalog">
    <div v-if="!featured" class="catalog-controls">
      <input
        v-model="keyword"
        type="search"
        placeholder="搜索组件名称或用途…"
        aria-label="搜索组件"
      />
      <div class="catalog-filters" role="group" aria-label="组件分类">
        <button
          v-for="item in categories"
          :key="item"
          type="button"
          :aria-pressed="category === item"
          @click="category = item"
        >
          {{ item }}
        </button>
      </div>
      <p class="catalog-count" role="status">{{ filtered.length }} 个组件</p>
    </div>
    <div class="catalog-list">
      <a
        v-for="item in filtered"
        :key="item.name"
        :href="withBase(`/examples/${item.name}/`)"
        class="catalog-link"
      >
        <div>
          <span class="catalog-name">{{ item.name }}</span>
          <span class="catalog-title">{{ item.title }}</span>
          <p>{{ item.description }}</p>
        </div>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          aria-hidden="true"
        >
          <path d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
      </a>
    </div>
    <p v-if="!filtered.length" class="catalog-empty" role="status">
      没有匹配的组件，试试其他名称或分类。
    </p>
  </div>
</template>

<style scoped>
.catalog-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px;
  margin: 28px 0 8px;
}
.catalog-controls input {
  width: 100%;
  height: 44px;
  padding: 0 14px;
  color: var(--vp-c-text-1);
  font: inherit;
  font-size: 14px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
}
.catalog-controls input::placeholder {
  color: var(--vp-c-text-3);
}
.catalog-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.catalog-filters button {
  padding: 6px 12px;
  color: var(--vp-c-text-2);
  font-size: 13px;
  border-radius: 5px;
  cursor: pointer;
}
.catalog-filters button:hover {
  background: var(--vp-c-bg-soft);
}
.catalog-filters button[aria-pressed="true"] {
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}
.catalog-count {
  margin: 0 0 0 auto;
  color: var(--vp-c-text-3);
  font-size: 12px;
}
.catalog-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  column-gap: 40px;
}
.catalog-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
  padding: 28px 0;
  color: var(--vp-c-text-1);
  text-decoration: none;
  border-bottom: 1px solid var(--vp-c-divider);
}
.catalog-name {
  display: block;
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -0.3px;
}
.catalog-title {
  display: block;
  margin-top: 5px;
  color: var(--vp-c-text-2);
  font-size: 13px;
}
.catalog-link p {
  margin: 8px 0 0;
  color: var(--vp-c-text-3);
  font-size: 13px;
  line-height: 1.8;
}
.catalog-link svg {
  flex: 0 0 auto;
  color: var(--vp-c-text-3);
  transition: transform 0.18s, color 0.18s;
}
.catalog-link:hover .catalog-name,
.catalog-link:hover svg {
  color: var(--vp-c-brand-1);
}
.catalog-link:hover svg {
  transform: translateX(4px);
}
.catalog-empty {
  padding: 48px 0;
  color: var(--vp-c-text-2);
  text-align: center;
}
:global(.VPDoc) .catalog-list {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
@media (max-width: 767px) {
  .catalog-list,
  :global(.VPDoc) .catalog-list {
    grid-template-columns: 1fr;
  }
  .catalog-link {
    padding: 22px 0;
  }
  .catalog-count {
    margin-left: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .catalog-link svg {
    transition: none;
  }
}
</style>
