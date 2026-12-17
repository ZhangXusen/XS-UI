import type { App } from "vue"
import Component from "./index.vue"

export { default as XsDiffViewer } from "./index.vue"
export * from "./diffRecords"

export default {
  install(app: App) {
    app.component("xs-diff-viewer", Component)
  }
}
