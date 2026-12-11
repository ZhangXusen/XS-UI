import { App } from "vue"
import NoticeList from "./index.vue"

export default {
  install(app: App) {
    app.component("xs-notice-list", NoticeList)
    app.component("xs-noticeList", NoticeList)
  }
}
export { default as XsNoticeList } from "./index.vue"

export * from "./types"
