import { describe, expect, it } from "vitest"
import { mount } from "@vue/test-utils"
import Menu from "../packages/business-components/Menus/menu"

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
})
