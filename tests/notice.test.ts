import { describe, expect, it, vi } from "vitest"
import { flushPromises, mount } from "@vue/test-utils"
import Notification from "../packages/business-components/Notification/index.vue"
import NoticeList from "../packages/business-components/NoticeList/index.vue"
import NoticeListPlugin from "../packages/business-components/NoticeList"

describe("Notification", () => {
  it("独立导入时显示图标与角标，按钮能够打开并关闭插槽面板", async () => {
    const wrapper = mount(Notification, {
      attachTo: document.body,
      props: { icon: "chat-round", value: 55, max: "50" },
      attrs: { hideAfter: 0 },
      slots: { default: "<p>测试通知内容</p>" }
    })
    expect(wrapper.find("button[type=button]").attributes("aria-label")).toBe(
      "查看通知"
    )
    expect(wrapper.find("svg").exists()).toBe(true)
    expect(wrapper.find(".el-badge__content").text()).toBe("50+")
    await wrapper.find("button").trigger("click")
    await flushPromises()
    expect(
      document.querySelector(".xs-notification-popper")?.textContent
    ).toContain("测试通知内容")
    await vi.waitFor(() =>
      expect(wrapper.find("button").attributes("aria-expanded")).toBe("true")
    )
    await wrapper.find("button").trigger("click")
    await flushPromises()
    await vi.waitFor(() =>
      expect(wrapper.find("button").attributes("aria-expanded")).toBe("false")
    )
    await wrapper.setProps({ value: 0 })
    expect(wrapper.find(".el-badge__content").isVisible()).toBe(false)
    await wrapper.setProps({ isDot: true })
    expect(wrapper.find(".el-badge__content").isVisible()).toBe(true)
  })
})

describe("NoticeList", () => {
  const list = [
    {
      title: "通知",
      content: [{ title: "通知标题", tag: "待处理", tagType: "" as const }]
    },
    { title: "待办", content: [{ title: "第二分类" }] },
    { title: "已读", content: [] }
  ]
  const actions = [{ text: "全部已读", icon: "arrow-right" }]
  it("切换分类后点击消息和操作返回原始数据与索引", async () => {
    const wrapper = mount(NoticeList, {
      props: { list, actions },
      global: { stubs: { transition: false } }
    })
    expect(wrapper.find(".xs-notice-list__actions svg").exists()).toBe(true)
    await wrapper.findAll('[role="tab"]')[1].trigger("click")
    await wrapper
      .findAll('[role="tabpanel"]')[1]
      .find("button")
      .trigger("click")
    expect(wrapper.emitted("clickItem")?.[0]).toEqual([
      { item: list[1].content[0], index: 0 }
    ])
    expect(wrapper.findAll(".xs-notice-list__actions")).toHaveLength(1)
    await wrapper.find(".xs-notice-list__actions button").trigger("click")
    expect(wrapper.emitted("clickAction")?.[0]).toEqual([
      { action: actions[0], index: 0 }
    ])
    await wrapper.findAll('[role="tab"]')[2].trigger("click")
    expect(wrapper.findAll('[role="tabpanel"]')[2].text()).toBe("暂无通知")
  })
  it("空列表显示空状态，不生成空操作栏", () => {
    const wrapper = mount(NoticeList, { props: { list: [] } })
    expect(wrapper.find('[role="status"]').text()).toBe("暂无通知")
    expect(wrapper.find(".xs-notice-list__actions").exists()).toBe(false)
  })
  it("插件支持标准短横线名称与旧版组件名称", () => {
    const wrapper = mount(
      {
        template:
          '<div><xs-notice-list :list="[]" /><xs-noticeList :list="[]" /></div>'
      },
      {
        global: { plugins: [NoticeListPlugin] }
      }
    )
    expect(wrapper.findAllComponents(NoticeList)).toHaveLength(2)
    expect(wrapper.findAll('[role="status"]')).toHaveLength(2)
  })
})
