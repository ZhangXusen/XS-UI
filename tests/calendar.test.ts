import { describe, expect, it } from "vitest"
import { mount } from "@vue/test-utils"
import Calendar from "../packages/business-components/Calendar/src/index.vue"

describe("Calendar", () => {
  it("多个实例独立渲染，更新事件保留浏览月份，卸载清除日历", async () => {
    const first = mount(Calendar, { attachTo: document.body })
    const second = mount(Calendar, { attachTo: document.body })
    expect(first.findAll(".fc-header-toolbar")).toHaveLength(1)
    expect(second.findAll(".fc-header-toolbar")).toHaveLength(1)
    const currentTitle = first.find(".fc-toolbar-title").text()
    await first.find(".fc-next-button").trigger("click")
    const nextTitle = first.find(".fc-toolbar-title").text()
    expect(nextTitle).not.toBe(currentTitle)
    expect(second.find(".fc-toolbar-title").text()).toBe(currentTitle)
    const date = first
      .find(".fc-daygrid-day:not(.fc-day-other)")
      .attributes("data-date")!
    await first.setProps({ events: [{ title: "新增日程", start: date }] })
    expect(first.find(".fc-toolbar-title").text()).toBe(nextTitle)
    expect(first.findAll(".fc-header-toolbar")).toHaveLength(1)
    expect(first.find(".fc-event").text()).toContain("新增日程")
    await first.find(".fc-event").trigger("click")
    expect(first.emitted("eventClick")?.[0][0]).toMatchObject({
      event: { title: "新增日程" }
    })
    expect(second.findAll(".fc-event")).toHaveLength(0)
    const el = first.element
    first.unmount()
    expect(el.querySelector(".fc-view-harness")).toBeNull()
  })

  it("后续选项同步到已有实例，中文周视图默认从周一开始", async () => {
    const wrapper = mount(Calendar)
    expect(wrapper.find(".fc-col-header-cell").text()).toContain("周一")
    await wrapper.setProps({
      buttonText: { today: "回到今天" },
      initialView: "dayGridWeek"
    })
    expect(wrapper.find(".fc-today-button").text()).toBe("回到今天")
    expect(wrapper.find(".fc-dayGridWeek-view").exists()).toBe(true)
    expect(wrapper.findAll(".fc-header-toolbar")).toHaveLength(1)
  })
})
