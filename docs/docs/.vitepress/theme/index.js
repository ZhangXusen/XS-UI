import ElementPlus from "element-plus"
import zhCn from "element-plus/es/locale/lang/zh-cn"
import "element-plus/dist/index.css"
import "element-plus/theme-chalk/dark/css-vars.css"
import DefaultTheme from "vitepress/theme"
import DocsHome from "./components/DocsHome.vue"
import ComponentCatalog from "./components/ComponentCatalog.vue"
import { AntDesignContainer } from "@vitepress-demo-preview/component"
import "@vitepress-demo-preview/component/dist/style.css"
import "./global.css"

export default {
  ...DefaultTheme,
  async enhanceApp({ app }) {
    app.use(ElementPlus, { locale: zhCn })
    app.component("DocsHome", DocsHome)
    app.component("ComponentCatalog", ComponentCatalog)
    app.component("demo-preview", AntDesignContainer)
    if (!import.meta.env.SSR) {
      const zxUI = await import("@element-plus-plus/business-components")
      app.use(zxUI.default)
    }
  }
}
