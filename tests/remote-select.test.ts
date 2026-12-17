import { describe, expect, it, vi } from "vitest"
import { effectScope } from "vue"
import { flushPromises, mount } from "@vue/test-utils"
import { useXsRemoteOptions } from "../packages/business-components/RemoteSelect"
import type {
  XsRemotePage,
  XsRemoteQuery
} from "../packages/business-components/RemoteSelect"
import RemoteSelect from "../packages/business-components/RemoteSelect/index.vue"

describe("远程选项", () => {
  it("查询切换时立即取消旧请求，防抖期间晚到的结果不会生效", async () => {
    vi.useFakeTimers()
    const scope = effectScope()
    try {
      const requests: {
        query: XsRemoteQuery
        finish: (page: XsRemotePage) => void
      }[] = []
      const remote = scope.run(() =>
        useXsRemoteOptions(
          (query) => new Promise((finish) => requests.push({ query, finish }))
        )
      )!
      remote.search("旧", true)
      remote.search("中间")
      remote.search(" 新 ")
      expect(requests[0].query.signal.aborted).toBe(true)
      requests[0].finish({ items: [{ value: 1, label: "过期" }] })
      await Promise.resolve()
      expect(remote.options.value).toEqual([])
      await vi.advanceTimersByTimeAsync(250)
      expect(requests.map(({ query }) => query.keyword)).toEqual(["旧", "新"])
      expect(requests[1].query.page).toBe(1)
      scope.stop()
      expect(requests[1].query.signal.aborted).toBe(true)
    } finally {
      scope.stop()
      vi.useRealTimers()
    }
  })

  it("下一页失败时保留已有选项，重试同一页并按值去重", async () => {
    const load = vi
      .fn()
      .mockResolvedValueOnce({
        items: [{ value: 1, label: "A" }],
        hasMore: true
      })
      .mockRejectedValueOnce(new Error("连接中断"))
      .mockResolvedValueOnce({
        items: [
          { value: 1, label: "A 新" },
          { value: 2, label: "B" }
        ]
      })
    const scope = effectScope()
    try {
      const remote = scope.run(() => useXsRemoteOptions(load))!
      remote.search("A", true)
      await flushPromises()
      await remote.loadMore()
      expect(remote.error.value?.message).toBe("连接中断")
      expect(remote.options.value.map((option) => option.label)).toEqual(["A"])
      await remote.retry()
      expect(load.mock.calls.map(([query]) => query.page)).toEqual([1, 2, 2])
      expect(remote.options.value.map((option) => option.label)).toEqual([
        "A 新",
        "B"
      ])
    } finally {
      scope.stop()
    }
  })

  it("组件能回显初始 ID 并清空选择", async () => {
    const resolve = vi
      .fn()
      .mockResolvedValue([{ value: 42, label: "初始标签" }])
    const wrapper = mount(RemoteSelect, {
      attachTo: document.body,
      props: {
        modelValue: 42,
        fetchOptions: async () => ({ items: [] }),
        resolveOptions: resolve
      }
    })
    await flushPromises()
    expect(resolve).toHaveBeenCalledWith([42], expect.any(AbortSignal))
    expect(wrapper.text()).toContain("初始标签")
    await wrapper
      .findComponent({ name: "ElSelect" })
      .vm.$emit("update:modelValue", "")
    expect(wrapper.emitted("update:modelValue")).toEqual([[null]])
  })
})
