import { App } from "vue"
import Notification from "./index.vue"

export default {
  install(app: App) {
    app.component("xs-notification", Notification)
  }
}
export { default as XsNotification } from "./index.vue"
