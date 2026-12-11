import { describe, expect, it } from "vitest"
import { mount } from "@vue/test-utils"
import Switch from "../packages/base-components/Switch/src/Switch.vue"

describe("Switch", () => {
  it("同步原生状态、ARIA 与外部 modelValue", async () => {
    const wrapper = mount(Switch, {
      props: { modelValue: true, id: "notifications" },
      attrs: { "aria-label": "通知" }
    })
    const input = wrapper.get("input")
    expect(input.element.checked).toBe(true)
    expect(input.attributes("aria-checked")).toBe("true")
    expect(input.attributes("aria-label")).toBe("通知")
    expect(input.attributes("id")).toBe("notifications")
    await wrapper.setProps({ modelValue: false })
    expect(input.element.checked).toBe(false)
    expect(input.attributes("aria-checked")).toBe("false")
  })

  it("支持原生 change（空格键）与 Enter，每次只触发一次变更", async () => {
    const wrapper = mount(Switch, {
      props: { modelValue: "off", activeValue: "on", inactiveValue: "off" }
    })
    await wrapper.get("input").setValue(true)
    expect(wrapper.emitted("update:modelValue")).toEqual([["on"]])
    await wrapper.get("input").trigger("keydown.enter")
    expect(wrapper.emitted("update:modelValue")).toEqual([["on"], ["off"]])
    expect(wrapper.emitted("change")).toHaveLength(2)
  })

  it("禁用后禁止鼠标和键盘修改", async () => {
    const wrapper = mount(Switch, {
      props: { modelValue: false, disabled: true }
    })
    await wrapper.trigger("click")
    await wrapper.get("input").trigger("keydown.enter")
    expect(wrapper.emitted("update:modelValue")).toBeUndefined()
  })
})
