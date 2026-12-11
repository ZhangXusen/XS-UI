import { App } from "vue"
import Menus from "./index.vue"
import infiniteMenu from "./menu"

export default {
  install(app: App) {
    app.component("xs-menus", Menus)
    app.component("xs-infinite-menu", infiniteMenu)
  }
}
export { default as XsInfiniteMenu } from "./menu"
export { default as XsMenu } from "./index.vue"
export * from "./types"
