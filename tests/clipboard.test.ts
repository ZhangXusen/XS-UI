import { beforeEach, describe, expect, it, vi } from "vitest"
import { ElMessage } from "element-plus"
import { useCopy } from "../packages/utils/hooks/useCopy"

vi.mock("element-plus", () => ({
  ElMessage: { success: vi.fn(), error: vi.fn() }
}))

describe("useCopy", () => {
  beforeEach(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: undefined
    })
    Object.defineProperty(document, "execCommand", {
      configurable: true,
      value: vi.fn(() => true)
    })
  })

  it("优先使用 Clipboard API，成功后反馈", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText }
    })
    expect(await useCopy("图标代码")).toBe(true)
    expect(writeText).toHaveBeenCalledWith("图标代码")
    expect(document.execCommand).not.toHaveBeenCalled()
    expect(ElMessage.success).toHaveBeenCalledOnce()
  })

  it("权限拒绝时使用兼容方案，并清理节点、恢复焦点", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error("denied")) }
    })
    const trigger = document.createElement("button")
    document.body.appendChild(trigger)
    trigger.focus()
    try {
      expect(await useCopy("fallback")).toBe(true)
      expect(document.execCommand).toHaveBeenCalledWith("copy")
      expect(document.querySelector("textarea")).toBeNull()
      expect(document.activeElement).toBe(trigger)
    } finally {
      trigger.remove()
    }
  })

  it("复制返回失败时不能误报成功", async () => {
    vi.mocked(document.execCommand).mockReturnValue(false)
    expect(await useCopy("text")).toBe(false)
    expect(ElMessage.success).not.toHaveBeenCalled()
    expect(ElMessage.error).toHaveBeenCalledOnce()
  })

  it("兼容方案抛错后仍清理节点并返回失败", async () => {
    vi.mocked(document.execCommand).mockImplementation(() => {
      throw new Error("unsupported")
    })
    expect(await useCopy("text")).toBe(false)
    expect(document.querySelector("textarea")).toBeNull()
    expect(ElMessage.error).toHaveBeenCalledOnce()
  })
})
