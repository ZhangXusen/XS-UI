import { describe, expect, it, vi } from "vitest"
import { mount } from "@vue/test-utils"
import { diffRecords } from "../packages/business-components/DiffViewer"
import Viewer from "../packages/business-components/DiffViewer/index.vue"

describe("数据差异", () => {
  it("键控数组重排不产生噪声，键转义并区分数字与字符串 ID", () => {
    const left = {
      items: [
        { id: 1, count: 1 },
        { id: "1", count: 2 },
        { id: "a/b~c", count: 3 }
      ]
    }
    const right = {
      items: [
        { id: "a/b~c", count: 4 },
        { id: "1", count: 2 },
        { id: 1, count: 1 }
      ]
    }
    expect(diffRecords(left, right, { arrayKeys: { "/items": "id" } })).toEqual(
      [
        {
          path: "/items/s:a~1b~0c/count",
          kind: "changed",
          before: 3,
          after: 4,
          masked: false
        }
      ]
    )
  })

  it("新增对象和对象变更为标量时，遮罩数据不进入返回值", () => {
    const options = { mask: ["/contact/secret"], ignore: ["/updatedAt"] }
    const result = diffRecords(
      { contact: { secret: "full-secret" }, updatedAt: 1 },
      { contact: null, updatedAt: 2 },
      options
    )
    expect(result).toEqual([
      { path: "/contact/secret", kind: "removed", masked: true },
      { path: "/contact", kind: "added", after: null, masked: false }
    ])
    expect(
      diffRecords({}, { contact: { secret: "new-secret" } }, options)
    ).toEqual([{ path: "/contact/secret", kind: "added", masked: true }])
  })

  it("界面可按类型筛选，且格式化回调不接收遮罩值", async () => {
    const formatValue = vi.fn(String)
    const wrapper = mount(Viewer, {
      props: {
        before: { old: true, secret: "原始密文" },
        after: { new: true, secret: "新密文" },
        options: { mask: ["/secret"] },
        formatValue
      }
    })
    expect(wrapper.text()).toContain("已隐藏")
    expect(wrapper.text()).not.toContain("原始密文")
    expect(formatValue.mock.calls.map(([value]) => value)).toEqual([true, true])
    await wrapper
      .findAll("button")
      .find((button) => button.text() === "新增 1")!
      .trigger("click")
    expect(wrapper.findAll("li")).toHaveLength(1)
    expect(wrapper.find("li").text()).toContain("/new")
  })
})
