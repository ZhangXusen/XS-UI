import { describe, expect, it, vi } from "vitest"
import { effectScope } from "vue"
import { flushPromises, mount } from "@vue/test-utils"
import { useXsUploadQueue } from "../packages/business-components/UploadQueue"
import type { XsUploadContext } from "../packages/business-components/UploadQueue"
import UploadQueue from "../packages/business-components/UploadQueue/index.vue"

const file = (name: string) => new File(["test"], name)

describe("上传队列", () => {
  it("限制并发，取消后等待旧请求结束并忽略其进度和结果", async () => {
    const jobs: {
      name: string
      context: XsUploadContext
      finish: (result: string) => void
    }[] = []
    const scope = effectScope()
    try {
      const queue = scope.run(() =>
        useXsUploadQueue<string>(
          (f, context) =>
            new Promise((finish) =>
              jobs.push({ name: f.name, context, finish })
            ),
          { concurrency: 1 }
        )
      )!
      const [a, b] = queue.add([file("a"), file("b")])
      await flushPromises()
      expect(jobs.map((job) => job.name)).toEqual(["a"])
      jobs[0].context.onProgress(65)
      jobs[0].context.onProgress(20)
      expect(queue.items.value[0].progress).toBe(65)
      queue.cancel(a)
      expect(jobs[0].context.signal.aborted).toBe(true)
      expect(queue.items.value[0].status).toBe("canceled")
      queue.retry(a)
      jobs[0].context.onProgress(80)
      expect(queue.items.value[0].progress).toBe(0)
      expect(jobs).toHaveLength(1)
      jobs[0].finish("过期")
      await flushPromises()
      expect(jobs.map((job) => job.name)).toEqual(["a", "a"])
      expect(queue.items.value[0].result).toBeUndefined()
      jobs[1].finish("重试成功")
      await flushPromises()
      expect(queue.items.value[0].result).toBe("重试成功")
      queue.remove(b)
      expect(jobs[2].context.signal.aborted).toBe(true)
      expect(queue.items.value).toHaveLength(1)
    } finally {
      scope.stop()
    }
  })

  it("手动启动只启动已加入的文件，并且可单独重试失败项", async () => {
    const upload = vi
      .fn()
      .mockRejectedValueOnce(new Error("上传中断"))
      .mockResolvedValue("ok")
    const scope = effectScope()
    try {
      const queue = scope.run(() =>
        useXsUploadQueue(upload, { autoStart: false })
      )!
      const [a] = queue.add([file("a")])
      expect(upload).not.toHaveBeenCalled()
      queue.start()
      await flushPromises()
      expect(queue.items.value[0].error?.message).toBe("上传中断")
      queue.add([file("b")])
      queue.retry(a)
      await flushPromises()
      expect(queue.items.value.map((item) => item.status)).toEqual([
        "success",
        "queued"
      ])
    } finally {
      scope.stop()
    }
  })

  it("文件大小和数量校验通过 reject 反馈，不提交非法文件", async () => {
    const upload = vi.fn().mockResolvedValue("ok")
    const wrapper = mount(UploadQueue, {
      props: { upload, maxFiles: 1, maxSize: 4 }
    })
    const large = new File(["too large"], "large.txt")
    const first = file("first.txt")
    const extra = file("extra.txt")
    wrapper.vm.add([large, first, extra])
    await flushPromises()
    expect(wrapper.emitted("reject")).toEqual([
      [large, "too-large"],
      [extra, "limit"]
    ])
    expect(upload).toHaveBeenCalledTimes(1)
    expect(wrapper.text()).toContain("上传成功")
  })
})
