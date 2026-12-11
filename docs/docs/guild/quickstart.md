# 快速开始

## 注册已发布版本

```ts
import { createApp } from "vue"
import ElementPlus from "element-plus"
import XSUI from "elements-plus-plus"
import "element-plus/dist/index.css"
import "elements-plus-plus/style.css"
import App from "./App.vue"

createApp(App).use(ElementPlus).use(XSUI).mount("#app")
```

## 在 workspace 中导入源码组件

预览应用已注册 Element Plus，可以直接导入所需业务组件：

```vue
<script setup lang="ts">
import { ref } from "vue"
import {
  XsChooseIcon,
  XsProgress
} from "@element-plus-plus/business-components"

const visible = ref(false)
const percentage = ref(60)
const select = (name: string, code: string) => {
  console.log(name, code)
}
</script>

<template>
  <XsChooseIcon v-model:visible="visible" @select="select" />
  <XsProgress :percentage="percentage" Animation :time="800" />
</template>
```

若需要全局注册业务组件及历史图标别名，可使用源码插件：

```ts
import XSUI from "@element-plus-plus/business-components"
app.use(XSUI)
```

全局安装会注册所有 Element Plus 图标；对产物体积有要求时，应在应用中只导入所需组件和图标。
