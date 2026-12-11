# TimePicker 时间选择

## 效果

<div class="xs-demo vp-raw">
    <xs-timePicker
    :startOptions="startOptions"
    :endOptions="startOptions"
  ></xs-timePicker>
</div>

<script setup >
const startOptions = {
  size: "large",
};
</script>

## 代码示例

```js
<TimePicker
    :startOptions="startOptions"
    :endOptions="startOptions"
  ></TimePicker>

<script setup >
const startOptions = {
  size: "large",
};
</script>
```
