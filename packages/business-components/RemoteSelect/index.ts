import type { App } from "vue"
import Component from "./index.vue"

export { default as XsRemoteSelect } from "./index.vue"
export * from "./useXsRemoteOptions"

export default {
  install(app: App) {
    app.component("xs-remote-select", Component)
  }
}
