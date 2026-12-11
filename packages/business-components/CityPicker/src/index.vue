<template>
  <el-popover
    v-model:visible="visible"
    :width="500"
    placement="bottom-start"
    trigger="click"
  >
    <template #reference>
      <div class="result">
        <div>{{ result }}</div>
        <div>
          <el-icon-arrowup :class="{ rotate: visible }"></el-icon-arrowup>
        </div>
      </div>
    </template>
    <div class="container">
      <el-row>
        <el-col :span="8">
          <el-radio-group v-model="radioVal">
            <el-radio-button label="按城市" />
            <el-radio-button label="按省份" />
          </el-radio-group>
        </el-col>
        <el-col :offset="2" :span="14">
          <el-select
            v-model="selectVal"
            :filter-method="filterMethod"
            filterable
            placeholder="请输入城市"
            @change="changeSelect"
          >
            <el-option
              v-for="item in options"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-col>
      </el-row>
      <template v-if="radioVal === '按城市'">
        <el-row>
          <div class="city">
            <div
              v-for="(value, key, index) in cities"
              :key="index"
              class="city-item"
              @click="clickAlp(key)"
            >
              {{ key }}
            </div>
            <!-- a标签href实现点击跳转 -->
            <!-- <a
						:href="`#+${key}`"
						class="city-item"
						v-for="(value, key, index) in cities"
						:key="index"
						@click="clickAlp(key)"
					>
						{{ key }}
					</a> -->
            <!-- <div
						v-for="(item, index) in Object.keys(cities)"
						class="city-item"
						:key="index"
						@click="clickAlp(item)"
					>
						{{ item }}
					</div> -->
          </div>
        </el-row>
        <el-scrollbar max-height="300px">
          <template v-for="(value, key) in cities" :key="key">
            <el-row :id="key" style="margin-bottom: 10px">
              <el-col :span="2">{{ key }}:</el-col>
              <el-col :span="22" class="cities">
                <div
                  v-for="item in value"
                  :key="item.id"
                  @click="clickItem(item)"
                >
                  <div>{{ item!.name }}</div>
                </div>
              </el-col>
            </el-row>
          </template>
        </el-scrollbar>
      </template>
      <template v-else>
        <div class="province">
          <div
            v-for="(value, key, index) in provinces"
            :key="index"
            class="province-item"
            @click="clickAlp(value[0].id)"
          >
            {{ key }}
          </div>
          <el-scrollbar max-height="300px">
            <template
              v-for="(item, index) in Object.values(provinces)"
              :key="index"
            >
              <template v-for="(item1, index1) in item" :key="index1">
                <el-row :id="item1.id" style="margin-bottom: 10px">
                  <el-col :span="4">{{ item1.name }}:</el-col>
                  <el-col :span="20" class="cities">
                    <div
                      v-for="(item2, index2) in item1.data"
                      :key="index2"
                      @click="clickProvince(item2)"
                    >
                      <div>{{ item2 }}</div>
                    </div>
                  </el-col>
                </el-row>
              </template>
            </template>
          </el-scrollbar>
        </div>
      </template>
    </div>
  </el-popover>
</template>

<script lang="ts" setup>
import { onMounted, ref } from "vue"
import city from "../lib/cities.js"
import province from "../lib/province.json"
import type { City, Province } from "./types"

const emits = defineEmits(["chooseCity", "chooseProvince"])
//选择结果
const result = ref<string>("请选择")
const visible = ref<boolean>(false)

const radioVal = ref<string>("按城市")
const selectVal = ref<string>("")
const cities = ref<Record<string, City[]>>(city.cities)
const provinces = ref<Record<string, Province[]>>(
  Object.fromEntries(
    Object.entries(province).map(([letter, items]) => [
      letter,
      items.map((item) => ({
        ...item,
        id: "id" in item ? item.id : `${letter}-${item.name}`
      }))
    ])
  )
)
//所有Cities的备份
const allCity = ref<City[]>([])
//搜索下拉框
const options = ref<City[]>([])
onMounted(() => {
  let values = Object.values(cities.value).flat(2)
  options.value = values
  allCity.value = values
})

//搜索框过滤方法
const filterMethod = (val: string) => {
  let values = Object.values(cities.value).flat(2)
  if (val === "") {
    options.value = values
  } else {
    if (radioVal.value === "按城市") {
      options.value = values.filter((item) => {
        return item.name.includes(val) || item.spell.includes(val)
      })
    } else {
      options.value = values.filter((item) => {
        return item.name.includes(val)
      })
    }
  }
}
//下拉框选择
const changeSelect = (id: number) => {
  const city = allCity.value.find((item) => item.id === id)
  if (!city) return
  result.value = city.name
  visible.value = false
  if (radioVal.value === "按城市") {
    emits("chooseCity", city)
  } else {
    emits("chooseProvince", city.name)
  }
}
//点击每个城市
const clickItem = (item: City) => {
  result.value = item.name
  visible.value = false
  emits("chooseCity", item)
}
const clickProvince = (item: string) => {
  result.value = item
  visible.value = false
  emits("chooseProvince", item)
}
const clickAlp = (alpha: string | number) => {
  let el = document.getElementById(String(alpha))
  if (el) el.scrollIntoView() //滚动到当前id元素的位置
}
</script>

<style lang="scss" scoped>
.result {
  display: flex;
  align-items: center;
  width: fit-content;
  cursor: pointer;

  svg {
    position: relative;
    top: 2px;
    margin-left: 4px;
    transition: all 0.25s linear;
  }

  .rotate {
    transform: rotate(180deg);
  }
}

svg {
  position: relative;
  top: 2px;
  width: 1em;
  height: 1em;
  margin-left: 4px;
  transition: all 0.25s linear;
}

.container {
  padding: 6px;

  .city,
  .province {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    margin-bottom: 10px;

    &-item {
      padding: 3px 6px;
      margin-top: 5px;
      margin-right: 4px;
      margin-bottom: 6px;
      cursor: pointer;
      border: 1px solid #eee;
    }
  }

  .cities {
    display: flex;
    flex-wrap: wrap;
    align-items: center;

    & > div {
      margin-right: 6px;
      margin-bottom: 6px;
      cursor: pointer;
    }
  }
}
</style>
