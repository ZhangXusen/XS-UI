# ChooseArea 区域选择

## 效果

<div class="xs-demo vp-raw">
  <xs-chooseArea  @change="changeArea"></xs-chooseArea>
</div>

<script setup>
const changeArea = (val) => {
	console.log(val);
};
</script>

## 代码示例

```js

<template>
	<choose-area @change="changeArea" />
</template>
<script setup lang="ts">
const changeArea = (val: any) => {
	console.log(val);
};
</script>

<style></style>

```
