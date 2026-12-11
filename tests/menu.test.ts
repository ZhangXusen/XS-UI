import { describe, expect, it, vi } from "vitest"
import { mount } from "@vue/test-utils"
import Menu from "../packages/business-components/Menus/menu"
import TwoLevelMenu from "../packages/business-components/Menus/index.vue"

const stubs = {
  ElMenu: { template: "<nav><slot /></nav>" },
  ElSubMenu: { template: "<section><slot name='title' /><slot /></section>" },
  ElMenuItem: { template: "<div><slot /></div>" }
}

describe("recursive menu", () => {
  it("renders nested items without mutating caller configuration", () => {
    const data = Object.freeze([
      Object.freeze({
        name: "文档",
        index: "docs",
        icon: "Document",
        children: Object.freeze([
          Object.freeze({ name: "安装", index: "install" })
        ])
      })
    ])
    const wrapper = mount(Menu, {
      props: { data: data as never },
      global: { stubs }
    })
    expect(wrapper.text()).toContain("文档")
    expect(wrapper.text()).toContain("安装")
    expect(data[0]).not.toHaveProperty("i")
  })

  it("keeps items usable when an icon is absent or unknown", () => {
    const wrapper = mount(Menu, {
      props: { data: [{ name: "列表", index: "list", icon: "MissingIcon" }] },
      global: { stubs }
    })
    expect(wrapper.text()).toBe("列表")
    expect(wrapper.find("svg").exists()).toBe(false)
  })

  it("自定义索引控制默认选中和选择事件，不依赖全局图标注册", async () => {
    const onSelect = vi.fn()
    const wrapper = mount(TwoLevelMenu, {
      attrs: { onSelect },
      props: {
        data: [
          { a: "首页", b: "home", c: "House" },
          { a: "设置", b: "settings", c: "setting" }
        ],
        name: "a",
        index: "b",
        icon: "c",
        children: "d",
        defaultActive: "home"
      }
    })
    expect(wrapper.find(".el-menu-item.is-active").text()).toBe("首页")
    expect(wrapper.findAll(".el-icon svg")).toHaveLength(2)
    await wrapper.findAll(".el-menu-item")[1].trigger("click")
    expect(wrapper.find(".el-menu-item.is-active").text()).toBe("设置")
    expect(onSelect.mock.calls[0][0]).toBe("settings")
  })
})
