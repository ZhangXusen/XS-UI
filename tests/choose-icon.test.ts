import { beforeEach, describe, expect, it, vi } from "vitest"
import { flushPromises, mount } from "@vue/test-utils"
import ChooseIcon from "../packages/business-components/ChooseIcon/src/index.vue"
import { useCopy } from "@element-plus-plus/utils"

vi.mock("@element-plus-plus/utils", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@element-plus-plus/utils")>()),
  useCopy: vi.fn()
}))

const mountPicker = (visible = true) =>
  mount(ChooseIcon, {
    props: { visible },
    global: {
      stubs: {
        ElButton: { template: "<button><slot /></button>" },
        ElDialog: {
          props: ["modelValue", "title"],
          emits: ["update:modelValue"],
          template:
            '<section v-if="modelValue" role="dialog"><button class="dialog-close" @click="$emit(\'update:modelValue\', false)">关闭</button><slot /></section>'
        },
        ElInput: {
          props: ["modelValue"],
          emits: ["update:modelValue"],
          template:
            '<input :value="modelValue" @input="$emit(\'update:modelValue\', $event.target.value)" />'
        },
        ElScrollbar: { template: "<div><slot /></div>" },
        ElEmpty: {
          props: ["description"],
          template: "<p>{{ description }}</p>"
        }
      }
    }
  })

describe("ChooseIcon", () => {
  beforeEach(() => vi.mocked(useCopy).mockResolvedValue(true))

  it("搜索忽略大小写和两端空格，并显示空状态", async () => {
    const wrapper = mountPicker()
    await wrapper.get("input").setValue("  aRRowDown  ")
    expect(
      wrapper
        .findAll(".icon-option")
        .every((item) => item.text().toLowerCase().includes("arrowdown"))
    ).toBe(true)
    expect(wrapper.findAll(".icon-option").length).toBeGreaterThan(0)
    expect(wrapper.get(".icon-option svg").exists()).toBe(true)
    await wrapper.get("input").setValue("not-an-icon-123")
    expect(wrapper.findAll(".icon-option")).toHaveLength(0)
    expect(wrapper.text()).toContain("没有找到匹配的图标")
  })

  it("点击时立即复制正确代码，成功后发出选择并关闭", async () => {
    const wrapper = mountPicker()
    await wrapper.get("input").setValue("ArrowDown")
    await wrapper.get(".icon-option").trigger("click")
    await flushPromises()
    expect(useCopy).toHaveBeenCalledWith("<el-icon-arrow-down />")
    expect(wrapper.emitted("select")).toEqual([
      ["ArrowDown", "<el-icon-arrow-down />"]
    ])
    expect(wrapper.emitted("update:visible")).toEqual([[false]])
    expect(wrapper.get(".icon-option").attributes("type")).toBe("button")
  })

  it("复制失败保留弹窗，允许重试", async () => {
    vi.mocked(useCopy).mockResolvedValue(false)
    const wrapper = mountPicker()
    await wrapper.get(".icon-option").trigger("click")
    await flushPromises()
    expect(wrapper.emitted("update:visible")).toBeUndefined()
    expect(wrapper.emitted("select")).toBeUndefined()
    expect(wrapper.get(".icon-option").attributes("disabled")).toBeUndefined()
  })

  it("父组件同步 visible 时不重复发事件，重新打开清空搜索", async () => {
    const wrapper = mountPicker(false)
    await wrapper.setProps({ visible: true })
    expect(wrapper.emitted("update:visible")).toBeUndefined()
    await wrapper.get("input").setValue("ArrowDown")
    await wrapper.setProps({ visible: false })
    await wrapper.setProps({ visible: true })
    expect(wrapper.get("input").element.value).toBe("")
    await wrapper.get(".dialog-close").trigger("click")
    expect(wrapper.emitted("update:visible")).toEqual([[false]])
  })
})
