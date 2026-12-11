import { afterEach, describe, expect, it, vi } from "vitest"
import { mount } from "@vue/test-utils"
import { nextTick } from "vue"
import Progress from "../packages/business-components/Progress/index.vue"

const mountProgress = (props = {}) =>
  mount(Progress, {
    props,
    global: {
      stubs: {
        ElProgress: {
          props: ["percentage"],
          template: "<output>{{ percentage }}</output>"
        }
      }
    }
  })

describe("Progress", () => {
  afterEach(() => vi.useRealTimers())

  it("响应后续百分比更新，约束范围并保留小数", async () => {
    const wrapper = mountProgress({ percentage: 23.5 })
    expect(wrapper.text()).toBe("23.5")
    await wrapper.setProps({ percentage: 120 })
    expect(wrapper.text()).toBe("100")
    await wrapper.setProps({ percentage: -1 })
    expect(wrapper.text()).toBe("0")
    await wrapper.setProps({ percentage: Number.NaN })
    expect(wrapper.text()).toBe("0")
  })

  it("支持进度上升、下降和动画中途更新", async () => {
    vi.useFakeTimers()
    const wrapper = mountProgress({
      percentage: 80,
      Animation: true,
      time: 1000
    })
    expect(wrapper.text()).toBe("0")
    await vi.advanceTimersByTimeAsync(500)
    expect(Number(wrapper.text())).toBeGreaterThan(0)
    expect(Number(wrapper.text())).toBeLessThan(80)
    await wrapper.setProps({ percentage: 10 })
    await vi.advanceTimersByTimeAsync(1100)
    expect(wrapper.text()).toBe("10")
  })

  it("零时长立即完成，卸载后取消动画", async () => {
    vi.useFakeTimers()
    const wrapper = mountProgress({ percentage: 80, Animation: true, time: 0 })
    await nextTick()
    expect(wrapper.text()).toBe("80")
    await wrapper.setProps({ percentage: 20, time: 3000 })
    expect(vi.getTimerCount()).toBeGreaterThan(0)
    wrapper.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it("尊重减少动画的系统偏好", async () => {
    vi.mocked(window.matchMedia).mockReturnValueOnce({
      matches: true
    } as MediaQueryList)
    const wrapper = mountProgress({ percentage: 60, Animation: true })
    await nextTick()
    expect(wrapper.text()).toBe("60")
  })

  it("首帧时间戳早于动画起点时，不能显示负进度", async () => {
    let callback: FrameRequestCallback
    vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation((next) => {
      callback = next
      return 1
    })
    const wrapper = mountProgress({
      percentage: 65,
      Animation: true,
      time: 800
    })
    callback!(performance.now() - 16)
    await nextTick()
    expect(wrapper.text()).toBe("0")
  })
})
