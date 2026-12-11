import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { flushPromises, mount } from "@vue/test-utils"
import ElementPlus, { ElPagination, ElTable, ElTableColumn } from "element-plus"
import Table from "../packages/business-components/Table/index.vue"
import type {
  TableOptions,
  TableRow
} from "../packages/business-components/Table/types"

const columns: TableOptions[] = [
  { label: "姓名", prop: "name", editable: true },
  { label: "地址", prop: "address", editable: true }
]
const rows = [{ name: "原始姓名", address: "原始地址" }]
const mountedTables: { unmount: () => void }[] = []
const mountTable = (props = {}) => {
  const wrapper = mount(Table, {
    attachTo: document.body,
    props: { options: columns, data: rows, ...props },
    global: { plugins: [ElementPlus] }
  })
  mountedTables.push(wrapper)
  return wrapper
}

describe("Table", () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: [
        "setTimeout",
        "clearTimeout",
        "requestAnimationFrame",
        "cancelAnimationFrame"
      ]
    })
  })
  afterEach(async () => {
    // 排空布局任务后卸载，再取消卸载期间产生的任务，避免越过 jsdom 生命周期。
    await flushPromises()
    await vi.runOnlyPendingTimersAsync()
    for (const wrapper of mountedTables.splice(0)) wrapper.unmount()
    await flushPromises()
    vi.clearAllTimers()
    vi.useRealTimers()
  })
  it("空数据展示空状态，加载和分页由各自属性控制", async () => {
    const wrapper = mountTable({ data: [], pagination: true })
    expect(wrapper.find(".el-loading-mask").exists()).toBe(false)
    expect(wrapper.find(".el-table__empty-block").exists()).toBe(true)
    expect(wrapper.findComponent(ElPagination).exists()).toBe(true)
    await wrapper.setProps({ loading: true })
    expect(wrapper.find(".el-loading-mask").exists()).toBe(true)
  })

  it("没有操作配置时不渲染额外空白列，点击普通行不抛错", () => {
    const wrapper = mountTable()
    expect(wrapper.findAllComponents(ElTableColumn)).toHaveLength(2)
    expect(() =>
      wrapper.findComponent(ElTable).vm.$emit("row-click", rows[0], undefined)
    ).not.toThrow()
  })

  it("取消还原原值，确认保留编辑，始终不修改父组件数据", async () => {
    const wrapper = mountTable()
    await flushPromises()
    await wrapper
      .get('.el-table__body [aria-label="编辑姓名"]')
      .trigger("click")
    await wrapper.get(".el-table input").setValue("未确认姓名")
    await wrapper
      .get('.el-table__body [aria-label="取消编辑"]')
      .trigger("click")
    expect(wrapper.text()).toContain("原始姓名")
    expect(wrapper.text()).not.toContain("未确认姓名")
    expect(wrapper.emitted("close")).toHaveLength(1)

    await wrapper
      .get('.el-table__body [aria-label="编辑姓名"]')
      .trigger("click")
    await wrapper.get(".el-table input").setValue("确认姓名")
    await wrapper
      .get('.el-table__body [aria-label="确认编辑"]')
      .trigger("click")
    expect(wrapper.text()).toContain("确认姓名")
    expect(
      (wrapper.emitted("check")![0][0] as { row: TableRow }).row.name
    ).toBe("确认姓名")
    expect(rows[0].name).toBe("原始姓名")
  })

  it("切换编辑单元格时回滚未确认的内容", async () => {
    const wrapper = mountTable()
    await flushPromises()
    await wrapper
      .get('.el-table__body [aria-label="编辑姓名"]')
      .trigger("click")
    await wrapper.get(".el-table input").setValue("未提交")
    await wrapper
      .get('.el-table__body [aria-label="编辑地址"]')
      .trigger("click")
    expect(wrapper.text()).toContain("原始姓名")
    expect(wrapper.text()).not.toContain("未提交")
    expect(wrapper.get(".el-table input").element.value).toBe("原始地址")
  })

  it("接收新数据时退出旧的编辑状态", async () => {
    const wrapper = mountTable()
    await flushPromises()
    await wrapper
      .get('.el-table__body [aria-label="编辑姓名"]')
      .trigger("click")
    await wrapper.setProps({ data: [{ name: "新数据", address: "新地址" }] })
    expect(wrapper.find(".el-table input").exists()).toBe(false)
    expect(wrapper.text()).toContain("新数据")
  })

  it("分页同时提供 v-model 更新和兼容的 change 事件", () => {
    const wrapper = mountTable({ pagination: true, total: 100 })
    const pagination = wrapper.findComponent(ElPagination)
    pagination.vm.$emit("size-change", 20)
    pagination.vm.$emit("current-change", 2)
    expect(wrapper.emitted("update:pageSize")).toEqual([[20]])
    expect(wrapper.emitted("size-change")).toEqual([[20]])
    expect(wrapper.emitted("update:currentPage")).toEqual([[2]])
    expect(wrapper.emitted("current-change")).toEqual([[2]])
  })
})
