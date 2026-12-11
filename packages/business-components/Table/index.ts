import { App } from "vue"
import Table from "./index.vue"

export default {
  install(app: App) {
    app.component("xs-table", Table)
  }
}
export { default as XsTable } from "./index.vue"
export * from "./types"
