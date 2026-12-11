import { defineComponent, h, useAttrs } from "vue"
import type { PropType, VNode } from "vue"
import type { MenuItem } from "./types"
import * as Icons from "@element-plus/icons-vue"
import { ElMenu, ElMenuItem, ElSubMenu } from "element-plus"

export default defineComponent({
  inheritAttrs: false,
  props: {
    data: { type: Array as PropType<MenuItem[]>, required: true },
    defaultActive: { type: String, default: "" },
    router: { type: Boolean, default: false }
  },
  setup(props) {
    const attrs = useAttrs()
    const title = (item: MenuItem) => {
      const Icon = item.icon
        ? Icons[item.icon as keyof typeof Icons]
        : undefined
      return [Icon ? h(Icon) : null, h("span", item.name)]
    }
    const renderMenu = (items: MenuItem[]): VNode[] =>
      items.map((item) => {
        const options = { index: item.index, key: item.index }
        return item.children?.length
          ? h(ElSubMenu, options, {
              title: () => title(item),
              default: () => renderMenu(item.children!)
            })
          : h(ElMenuItem, options, { default: () => title(item) })
      })
    return () =>
      h(
        ElMenu,
        { defaultActive: props.defaultActive, router: props.router, ...attrs },
        { default: () => renderMenu(props.data) }
      )
  }
})
