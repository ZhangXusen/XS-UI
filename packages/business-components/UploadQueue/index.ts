import type { App } from "vue"
import Component from "./index.vue"

export { default as XsUploadQueue } from "./index.vue"
export * from "./useXsUploadQueue"

export default {
  install(app: App) {
    app.component("xs-upload-queue", Component)
  }
}
