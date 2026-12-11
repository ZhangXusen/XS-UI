import { App } from "vue"
import CityPicker from "./src/index.vue"
// 让这个组件可以通过use的形式使用
export default {
  install(app: App) {
    app.component("xs-cityPicker", CityPicker)
  }
}
export { default as XsCityPicker } from "./src/index.vue"
export * from "./src/types"
