<p align="center">
  <img src="./docs/docs/public/xs-ui-logo.svg" width="104" height="104" alt="XS-UI Logo" />
</p>

<h1 align="center">XS-UI</h1>

<p align="center">基于 Vue 3、TypeScript 与 Element Plus 的业务组件库</p>
<p align="center">把常见的表格、表单与选择交互封装起来，让业务开发少一些重复。</p>

<p align="center">
  <a href="https://www.npmjs.com/package/elements-plus-plus"><img src="https://img.shields.io/npm/v/elements-plus-plus?style=flat-square&amp;logo=npm&amp;label=npm" alt="npm 版本" /></a>
  <a href="https://cn.vuejs.org/"><img src="https://img.shields.io/badge/Vue-3-42b883?style=flat-square&amp;logo=vuedotjs&amp;logoColor=white" alt="Vue 3" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-3178c6?style=flat-square&amp;logo=typescript&amp;logoColor=white" alt="TypeScript" /></a>
  <a href="https://element-plus.org/zh-CN/"><img src="https://img.shields.io/badge/Element_Plus-409eff?style=flat-square" alt="Element Plus" /></a>
  <a href="https://github.com/ZhangXusen/XS-UI/stargazers"><img src="https://img.shields.io/github/stars/ZhangXusen/XS-UI?style=flat-square&amp;logo=github" alt="GitHub Stars" /></a>
</p>

<p align="center">
  <a href="https://zhangxusen.github.io/XS-UI/"><strong>📖 在线文档</strong></a> ·
  <a href="#-快速开始">🚀 快速开始</a> ·
  <a href="#-组件一览">🧩 组件一览</a> ·
  <a href="https://github.com/ZhangXusen/XS-UI/issues">🐛 问题反馈</a>
</p>

<p align="center">
  <img src="./docs/docs/public/readme-preview.svg" width="960" alt="XS-UI 组件能力示意：配置表格、搜索图标与动态进度" />
</p>

> 项目名称为 **XS-UI**，npm 包名为 **elements-plus-plus**。本文能力对应待发布的 1.1.0，npm 当前版本为 1.0.6；体验这些改进请先使用仓库源码。版本变化与接入调整见 [更新记录](./CHANGELOG.md)。

## ✨ 为什么使用 XS-UI

- **面向业务**：配置表格列和表单字段，复用编辑、校验、弹窗及分页交互。
- **保留扩展空间**：通过插槽、事件与属性透传接入业务逻辑，继续使用 Element Plus 的基础能力。
- **图标更好找**：支持名称搜索、键盘选择、复制代码和选择回调。
- **状态可同步**：表格显式控制加载状态，分页支持双向绑定，进度支持动态更新。
- **开发与文档分离**：基础组件、业务组件、工具函数、预览应用和文档各自维护。

## 🧩 组件一览

### 业务组件

| 组件                                                       | 用途                           | 组件                                                           | 用途                 |
| ---------------------------------------------------------- | ------------------------------ | -------------------------------------------------------------- | -------------------- |
| [📋 Table](./packages/business-components/Table)           | 配置列、单元格编辑、插槽与分页 | [📝 Form](./packages/business-components/Form)                 | 配置字段与表单校验   |
| [🪟 ModalForm](./packages/business-components/ModalForm)   | 弹窗表单                       | [🎨 ChooseIcon](./packages/business-components/ChooseIcon)     | 搜索、选择并复制图标 |
| [🗺️ ChooseArea](./packages/business-components/ChooseArea) | 省市区联动                     | [📍 CityPicker](./packages/business-components/CityPicker)     | 城市选择             |
| [🕒 TimePicker](./packages/business-components/TimePicker) | 开始与结束时间选择             | [📅 Calendar](./packages/business-components/Calendar)         | 日历展示与事件       |
| [📈 Progress](./packages/business-components/Progress)     | 支持动画的进度展示             | [↗️ Trend](./packages/business-components/Trend)               | 趋势指示             |
| [🧭 Menus](./packages/business-components/Menus)           | 配置导航菜单                   | [🔔 Notification](./packages/business-components/Notification) | 通知入口             |
| [📬 NoticeList](./packages/business-components/NoticeList) | 通知列表                       |                                                                |                      |

新增的高级组件：

| 组件 | 独立能力 | 配套导出 |
| --- | --- | --- |
| [RemoteSelect](./packages/business-components/RemoteSelect) | 防抖搜索、分页、单选与多选、ID 回显 | `useXsRemoteOptions` |
| [DiffViewer](./packages/business-components/DiffViewer) | 嵌套数据对比、键控数组、变更筛选、敏感值遮罩 | `diffRecords` |
| [UploadQueue](./packages/business-components/UploadQueue) | 并发、进度、取消、单文件重试 | `useXsUploadQueue` |

### 基础组件

源码还提供 Button、Input、Select、Switch、Icon、Collapse、Dropdown、Message、Tooltip 及 Form；Tree 正在开发。入口见 [base-components](./packages/base-components)。基础组件与业务组件的实现和依赖不同，接入前请查看对应源码与预览。

## 🚀 快速开始

### 使用 npm 已发布版本

在 Vue 3 项目中安装：

```bash
pnpm add elements-plus-plus element-plus
# 或 npm install elements-plus-plus element-plus
```

在应用入口注册 Element Plus 与 XS-UI，并引入样式：

```ts
import { createApp } from "vue"
import ElementPlus from "element-plus"
import XSUI from "elements-plus-plus"
import "element-plus/dist/index.css"
import "elements-plus-plus/style.css"
import App from "./App.vue"

createApp(App).use(ElementPlus).use(XSUI).mount("#app")
```

```vue
<script setup lang="ts">
import { ref } from "vue"

const visible = ref(false)
</script>

<template>
  <xs-chooseIcon v-model:visible="visible" title="选择图标" />
</template>
```

### 体验仓库中的改进版本

```bash
git clone https://github.com/ZhangXusen/XS-UI.git
cd XS-UI
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

预览应用默认运行于 http://localhost:8080。文档开发运行 `pnpm docs:dev`。

在 workspace 的预览应用中，可以直接导入最新源码：

```vue
<script setup lang="ts">
import { ref } from "vue"
import {
  XsChooseIcon,
  XsProgress,
  XsTable
} from "@element-plus-plus/business-components"
import type { TableOptions } from "@element-plus-plus/business-components"

const visible = ref(false)
const progress = ref(45)
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const rows = ref([{ name: "XS-UI", description: "让业务组件更易用" }])
const columns: TableOptions[] = [
  { label: "项目", prop: "name", editable: true },
  { label: "说明", prop: "description" }
]

const handleSelect = (name: string, code: string) => {
  console.log("选择的图标：", name, code)
}
</script>

<template>
  <XsChooseIcon v-model:visible="visible" @select="handleSelect" />
  <XsProgress :percentage="progress" Animation :time="800" />
  <XsTable
    v-model:current-page="currentPage"
    v-model:page-size="pageSize"
    :options="columns"
    :data="rows"
    :loading="loading"
    :total="rows.length"
    pagination
  />
</template>
```

`XsTable` 的分页事件用于通知父组件请求数据或切片；组件不会自动请求接口。单元格确认通过 `check` 事件返回编辑结果，取消会恢复原值。独立使用业务组件时仍需注册 Element Plus。

## 🛠️ 本地开发

环境：Node.js 22 LTS、pnpm 9.15.9（已在 `packageManager` 中固定）。

| 命令                    | 作用                        |
| ----------------------- | --------------------------- |
| `pnpm dev`              | 启动组件预览                |
| `pnpm build`            | 构建预览应用                |
| `pnpm preview`          | 预览构建产物                |
| `pnpm docs:dev`         | 启动 VitePress 文档         |
| `pnpm docs:build`       | 构建文档                    |
| `pnpm test`             | 运行组件回归测试            |
| `pnpm test:watch`       | 监听并运行测试              |
| `pnpm typecheck:lib`    | 检查业务组件类型            |
| `pnpm build:components` | 构建 npm 包、组件入口及声明 |

```text
XS-UI/
├── packages/
│   ├── base-components/       基础组件
│   ├── business-components/   Element Plus 业务封装
│   ├── style/                 基础组件样式
│   └── utils/                 工具函数与 hooks
├── play/                      Vite 预览应用
├── docs/                      VitePress 文档
├── tests/                     组件行为与工具函数测试
└── configs/                   工程配置
```

## 🤝 参与贡献

欢迎通过 [Issue](https://github.com/ZhangXusen/XS-UI/issues) 提交问题与建议，或通过 Pull Request 改进组件。

1. Fork 并新建分支，尽量让一次修改聚焦一个问题。
2. 修改组件时同步更新示例；行为修复请补充相应回归测试。
3. 提交前运行 `pnpm test`、`pnpm typecheck:lib`、`pnpm build` 和 `pnpm docs:build`。
4. 在 PR 中说明使用场景、改动和验证结果。

### 发布维护

根目录为私有开发 workspace，实际发布目录为构建生成的 `lib/`。

```bash
pnpm test
pnpm build:components
npm pack ./lib --dry-run
# 检查产物并完成 npm 登录后
npm publish ./lib --access public
```

发布前更新根目录版本与 `CHANGELOG.md`；构建会复制版本、组件入口、样式和类型声明，保留 `elements-plus-plus/Table` 等组件子路径。

## 💙 致谢

感谢 [Vue](https://github.com/vuejs/core)、[Element Plus](https://github.com/element-plus/element-plus)、[Vite](https://github.com/vitejs/vite)、[VitePress](https://github.com/vuejs/vitepress)、[FullCalendar](https://github.com/fullcalendar/fullcalendar) 与 [wangEditor](https://github.com/wangeditor-team/wangEditor) 提供基础能力。

README 的信息组织参考了 [Element Plus](https://github.com/element-plus/element-plus) 与 [Naive UI](https://github.com/tusen-ai/naive-ui) 的项目展示方式。

当前仓库根目录尚未提供统一的 LICENSE；各子包的 package.json 声明为 ISC，使用前请核对对应包及其依赖的许可。
