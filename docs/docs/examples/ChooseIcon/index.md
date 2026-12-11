# ChooseIcon 图标选择

按名称搜索 Element Plus 图标，支持 Tab 聚焦、Enter / 空格选择。复制成功后关闭弹窗；失败时保留弹窗并提示重试。

<ClientOnly>
  <div class="xs-demo vp-raw">
  <xs-chooseIcon v-model:visible="visible" @select="handleSelect" />
  <p v-if="selected">已选择：{{ selected }}</p>
  </div>
</ClientOnly>

<script setup>
import { ref } from "vue"
const visible = ref(false)
const selected = ref("")
const handleSelect = (name) => { selected.value = name }
</script>

## 代码示例

```vue
<script setup lang="ts">
import { ref } from "vue"
import { XsChooseIcon } from "@element-plus-plus/business-components"

const visible = ref(false)
const handleSelect = (name: string, code: string) => {
  console.log(name, code)
}
</script>

<template>
  <XsChooseIcon
    v-model:visible="visible"
    title="选择图标"
    @select="handleSelect"
  />
</template>
```

## 属性

| 属性                      | 说明         | 类型    | 默认值   |
| ------------------------- | ------------ | ------- | -------- |
| visible / v-model:visible | 弹窗是否显示 | boolean | false    |
| title                     | 弹窗标题     | string  | 选择图标 |

## 事件

| 事件           | 说明               | 参数                       |
| -------------- | ------------------ | -------------------------- |
| update:visible | 用户打开或关闭弹窗 | visible: boolean           |
| select         | 图标代码复制成功   | name: string, code: string |

复制格式示例：`<el-icon-arrow-down />`。全局安装业务组件库会注册这些图标别名；仅导入选择器时，图标网格可独立显示，粘贴的代码仍需在目标应用注册对应别名。
