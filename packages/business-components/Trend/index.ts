import { App } from "vue"
import Trend from "./index.vue"

export default {
  install(app: App) {
    app.component("xs-trend", Trend)
  }
}
export { default as XSTrend } from "./index.vue"
