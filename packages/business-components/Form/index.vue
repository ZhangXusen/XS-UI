<template>
  <el-form
    v-if="model"
    ref="form"
    class="xs-form"
    :model="model"
    :rules="rules"
    :validate-on-rule-change="false"
    v-bind="$attrs"
  >
    <template v-for="(item, index) in options" :key="index">
      <el-form-item
        v-if="!item.children || !item.children.length"
        :label="item.label"
        :prop="item.prop"
      >
        <component
          :is="`el-${item.type}`"
          v-if="item.type !== 'upload' && item.type !== 'editor'"
          v-model="model[item.prop]"
          v-bind="item.attrs"
        ></component>
        <el-upload
          v-if="item.type === 'upload'"
          :before-remove="beforeRemove"
          :before-upload="beforeUpload"
          :http-request="props.httpRequest"
          :on-change="onChange"
          :on-error="onError"
          :on-exceed="onExceed"
          :on-preview="onPreview"
          :on-progress="onProgress"
          :on-remove="onRemove"
          :on-success="onSuccess"
          v-bind="item.UploadAttrs"
        >
          <slot name="uploadArea"></slot>
          <template #tip><slot name="uploadTip"></slot></template>
        </el-upload>
        <div v-if="item.type === 'editor'" id="editor"></div>
      </el-form-item>
      <el-form-item
        v-if="item.children && item.children.length"
        :label="item.label"
        :prop="item.prop"
      >
        <component
          :is="`el-${item.type}`"
          v-model="model[item.prop]"
          v-bind="item.attrs"
        >
          <component
            :is="`el-${child.type}`"
            v-for="(child, i) in item.children"
            :key="i"
            :label="child.label"
            :value="child.value"
          ></component>
        </component>
      </el-form-item>
    </template>
    <el-form-item>
      <slot :form="form" :model="model" name="action"></slot>
    </el-form-item>
  </el-form>
</template>

<script lang="ts" setup>
import { nextTick, onMounted, PropType, ref } from "vue"
import { FormInstance, FormOptions } from "./types.js"
import cloneDeep from "lodash/cloneDeep"
import E from "wangeditor"

const form = ref<FormInstance | null>()
const edit = ref(null)
const emits = defineEmits([
  "on-preview",
  "on-remove",
  "on-success",
  "on-error",
  "on-progress",
  "on-change",
  "on-exceed",
  "before-upload",
  "before-remove"
])
const props = defineProps({
  options: {
    type: Array as PropType<FormOptions[]>,
    required: true
  },
  httpRequest: {
    type: Function
  }
})

const model = ref<any>(null)
const rules = ref<any>(null)
const initForm = () => {
  if (props.options && props.options.length) {
    let m: any = {}
    let r: any = {}
    props.options.map((item: FormOptions) => {
      m[item.prop!] = item.value //prop:value
      r[item.prop!] = item.rules as any
      if (item.type === "editor") {
        //初始化富文本
        nextTick(() => {
          if (document.getElementById("editor")) {
            const editor = new E("#editor")
            if (item.placeholder) {
              editor.config.placeholder = item.placeholder
            }
            editor.create()
            //初始富文本内容
            editor.txt.html(item.value)
            editor.config.onchange = (newHtml: string) => {
              // console.log(newHtml);
              model.value[item.prop!] = newHtml
            }
            edit.value = editor
          }
        })
      }
    })
    model.value = cloneDeep(m)
    rules.value = cloneDeep(r)
  }
}
onMounted(() => {
  initForm()
})

// 上传组件的所有方法
let onPreview = (file: File) => {
  emits("on-preview", file)
}
let onRemove = (file: File, fileList: FileList) => {
  emits("on-remove", { file, fileList })
}
let onSuccess = (response: any, file: File, fileList: FileList) => {
  // 上传图片成功 给表单上传项赋值
  let uploadItem = props.options.find((item) => item.type === "upload")!
  model.value[uploadItem.prop!] = { response, file, fileList }
  emits("on-success", { response, file, fileList })
}
let onError = (err: any, file: File, fileList: FileList) => {
  emits("on-error", { err, file, fileList })
}
let onProgress = (event: any, file: File, fileList: FileList) => {
  emits("on-progress", { event, file, fileList })
}
let onChange = (file: File, fileList: FileList) => {
  emits("on-change", { file, fileList })
}
let beforeUpload = (file: File) => {
  emits("before-upload", file)
}
let beforeRemove = (file: File, fileList: FileList) => {
  emits("before-remove", { file, fileList })
}
let onExceed = (files: File, fileList: FileList) => {
  emits("on-exceed", { files, fileList })
}

// 重置表单方法
const resetFields = () => {
  form.value!.resetFields() //重置ele表单
  //重置富文本表单
  if (props.options && props.options.length) {
    let editorItem = props.options.find((item) => item.type === "editor")
    edit.value.txt.html(editorItem.value)
  }
}

//el内置表单验证
const validate = () => {
  return form.value!.validate
}
//获取表单数据
const getFormData = () => {
  return model.value
}
//分发resetFields,可以在该组件ref实例中访问到
defineExpose({
  resetFields,
  validate,
  getFormData
})
</script>

<style lang="scss" scoped>
.xs-form {
  min-width: 0;
  :deep(.el-form-item__content) {
    min-width: 0;
  }
  :deep(.el-upload) {
    display: inline-flex;
  }
  :deep(.w-e-toolbar),
  :deep(.w-e-text-container),
  :deep(.w-e-menu-panel) {
    background-color: var(--el-bg-color) !important;
    border-color: var(--el-border-color) !important;
    color: var(--el-text-color-primary);
  }
  :deep(.w-e-text-container) {
    width: 100%;
  }
  :deep(.w-e-toolbar) {
    z-index: 2 !important;
  }
  :deep(.w-e-text-container) {
    z-index: 1 !important;
  }
  :deep(.w-e-toolbar .w-e-menu:hover) {
    background-color: var(--el-fill-color-light);
  }
  :deep(.w-e-toolbar .w-e-menu i) {
    color: var(--el-text-color-secondary);
  }
  :deep(.w-e-text p) {
    margin: 8px 0;
  }
}
@media (max-width: 480px) {
  .xs-form {
    :deep(.el-form-item) {
      display: block;
    }
    :deep(.el-form-item__label) {
      width: auto !important;
      height: auto;
      margin-bottom: 8px;
      justify-content: flex-start;
      line-height: 1.6;
    }
    :deep(.el-form-item__content) {
      margin-left: 0 !important;
    }
  }
}
.menu-icon-svg {
  svg {
    width: 1em;
    height: 1em;
    margin-right: 4px;
  }
}
</style>
