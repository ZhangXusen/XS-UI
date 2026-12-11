import { afterEach, beforeEach, vi } from "vitest"
import { enableAutoUnmount } from "@vue/test-utils"

enableAutoUnmount(afterEach)

vi.stubGlobal(
  "ResizeObserver",
  class {
    observe = vi.fn()
    unobserve = vi.fn()
    disconnect = vi.fn()
  }
)

beforeEach(() =>
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((media: string) => ({
      matches: false,
      media,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn()
    }))
  })
)
