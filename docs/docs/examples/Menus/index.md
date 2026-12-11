# Menus 导航菜单

支持两级菜单与递归菜单，可映射业务数据的字段名。点击菜单查看当前选中项，展开子菜单查看多级导航。

## 自定义字段

<ClientOnly>
<div class="xs-demo vp-raw">
  <xs-menus :data="data1" default-active="1" name="a" index="b" icon="c" children="d" @select="selectMenu" />
  <p role="status">{{ feedback }}</p>
</div>
</ClientOnly>

## 无限层级

<ClientOnly>
<div class="xs-demo vp-raw">
  <xs-infinite-menu :data="data2" default-active="overview" @select="selectMenu" />
  <p role="status">{{ feedback }}</p>
</div>
</ClientOnly>

<script setup>
import { ref } from "vue"
const feedback = ref("当前选中：1")
const selectMenu = index => { feedback.value = `当前选中：${index}` }
const data1 = [
  { a: "导航1", b: "1", c: "Document" },
  { a: "导航2", b: "2", c: "Setting" },
  { a: "导航3", b: "3", c: "FolderOpened", d: [
    { a: "导航3-1", b: "3-1", c: "Document" }
  ] }
]
const data2 = [
  { name: "项目总览", index: "overview", icon: "House" },
  { name: "项目管理", index: "projects", icon: "FolderOpened", children: [
    { name: "组件库", index: "components", icon: "Collection", children: [
      { name: "组件文档", index: "docs", icon: "Document" },
      { name: "发布记录", index: "releases", icon: "Clock" }
    ] }
  ] }
]
</script>

## 代码示例

```vue
<script setup lang="ts">
import { XsMenu, XsInfiniteMenu } from "elements-plus-plus"

const data = [
  { name: "项目总览", index: "overview", icon: "House" },
  {
    name: "项目管理",
    index: "projects",
    icon: "FolderOpened",
    children: [{ name: "组件文档", index: "docs", icon: "Document" }]
  }
]
</script>

<template>
  <XsMenu :data="data" default-active="overview" />
  <XsInfiniteMenu :data="data" default-active="overview" />
</template>
```

## 属性与事件

| 名称                           | 说明                                    | 默认值   |
| ------------------------------ | --------------------------------------- | -------- |
| data                           | 菜单数据，index 必须是唯一字符串        | 必填     |
| defaultActive                  | 当前选中项索引                          | 空字符串 |
| router                         | 使用 Element Plus 路由模式              | false    |
| name / index / icon / children | 两级菜单对应的字段名                    | 同名字段 |
| select                         | 选择菜单，透传 Element Plus select 事件 | —        |

`XsMenu` 对应全局名称 `xs-menus`，`XsInfiniteMenu` 对应 `xs-infinite-menu`。递归菜单使用标准字段；图标在全局安装与按需导入时均可使用。
