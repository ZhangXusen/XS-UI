<template>
  <el-menu :default-active="defaultActive" :router="router">
    <template v-for="(item, i) in data" :key="i">
      <!-- 父菜单 -->
      <el-menu-item
        v-if="!item[children] || !item[children].length"
        :index="item[index]"
      >
        <xs-icon :name="item[icon]" />
        <span>{{ item[name] }}</span>
      </el-menu-item>
      <!-- 子菜单 -->
      <el-sub-menu
        v-if="item[children] && item[children].length"
        :index="item[index]"
      >
        <!-- 父导航的标题 -->
        <template #title>
          <xs-icon :name="item[icon]" />
          <span>{{ item[name] }}</span>
        </template>
        <!-- 导航栏的内容 -->
        <el-menu-item
          v-for="(item1, i1) in item[children]"
          :key="i1"
          :index="item1[index]"
        >
          <xs-icon :name="item1[icon]" />
          <span>{{ item1[name] }}</span>
        </el-menu-item>
      </el-sub-menu>
    </template>
  </el-menu>
</template>

<script lang="ts" setup>
import { PropType } from "vue"
import { ElMenu, ElMenuItem, ElSubMenu } from "element-plus"
import XsIcon from "../internal/Icon.vue"

const props = defineProps({
  data: {
    type: Array as unknown as PropType<any[]>,
    required: true
  },
  defaultActive: {
    type: String,
    default: ""
  },
  router: {
    type: Boolean,
    default: false
  },
  //键名
  name: {
    type: String,
    default: "name"
  },
  index: {
    type: String,
    default: "index"
  },
  icon: {
    type: String,
    default: "icon"
  },
  children: {
    type: String,
    default: "children"
  }
})
</script>

<style></style>
