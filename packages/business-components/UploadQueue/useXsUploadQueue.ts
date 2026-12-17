import { computed, onScopeDispose, shallowRef } from "vue"

export type XsUploadStatus =
  | "queued"
  | "uploading"
  | "success"
  | "error"
  | "canceled"

export interface XsUploadContext {
  signal: AbortSignal
  /** Report a percentage from 0 to 100. */
  onProgress: (percent: number) => void
}

export type XsUploadAdapter<T = unknown> = (
  file: File,
  context: XsUploadContext
) => Promise<T>

export interface XsUploadItem<T = unknown> {
  readonly id: number
  readonly file: File
  readonly status: XsUploadStatus
  readonly progress: number
  readonly result?: T
  readonly error?: Error
}

export function useXsUploadQueue<T>(
  upload: XsUploadAdapter<T>,
  options: { concurrency?: number; autoStart?: boolean } = {}
) {
  const queue = shallowRef<readonly XsUploadItem<T>[]>([])
  const active = new Map<number, AbortController>()
  const ready = new Set<number>()
  let id = 0
  let disposed = false

  function update(itemId: number, patch: Partial<XsUploadItem<T>>) {
    queue.value = queue.value.map((item) =>
      item.id === itemId ? { ...item, ...patch } : item
    )
  }

  function pump() {
    const concurrency = options.concurrency ?? 2
    const limit = Number.isFinite(concurrency)
      ? Math.max(1, Math.floor(concurrency))
      : 2
    while (!disposed && active.size < limit) {
      const next = queue.value.find(
        (item) =>
          item.status === "queued" && ready.has(item.id) && !active.has(item.id)
      )
      if (!next) break
      ready.delete(next.id)
      const controller = new AbortController()
      active.set(next.id, controller)
      update(next.id, { status: "uploading" })
      void run(next, controller)
    }
  }

  async function run(item: XsUploadItem<T>, controller: AbortController) {
    const live = () =>
      !disposed &&
      !controller.signal.aborted &&
      active.get(item.id) === controller
    let progress = 0
    try {
      await Promise.resolve()
      if (!live()) return
      const result = await upload(item.file, {
        signal: controller.signal,
        onProgress(percent) {
          if (!live() || !Number.isFinite(percent)) return
          const next = Math.max(progress, Math.min(100, Math.round(percent)))
          if (next !== progress) {
            progress = next
            update(item.id, { progress })
          }
        }
      })
      if (live()) {
        active.delete(item.id)
        update(item.id, { status: "success", progress: 100, result })
      }
    } catch (cause) {
      if (live()) {
        active.delete(item.id)
        update(item.id, {
          status: "error",
          error: cause instanceof Error ? cause : new Error("上传失败")
        })
      }
    } finally {
      if (active.get(item.id) === controller) active.delete(item.id)
      pump()
    }
  }

  function add(files: Iterable<File>) {
    if (disposed) return []
    const items: XsUploadItem<T>[] = Array.from(files, (file) => ({
      id: ++id,
      file,
      status: "queued",
      progress: 0
    }))
    if (options.autoStart !== false) items.forEach((item) => ready.add(item.id))
    queue.value = [...queue.value, ...items]
    pump()
    return items.map((item) => item.id)
  }

  function start() {
    if (disposed) return
    for (const item of queue.value)
      if (item.status === "queued") ready.add(item.id)
    pump()
  }

  function cancel(itemId: number) {
    if (disposed) return
    const item = queue.value.find((item) => item.id === itemId)
    if (item?.status !== "queued" && item?.status !== "uploading") return
    ready.delete(itemId)
    active.get(itemId)?.abort()
    update(itemId, { status: "canceled" })
  }

  function retry(itemId: number) {
    if (disposed) return
    const item = queue.value.find((item) => item.id === itemId)
    if (item?.status !== "error" && item?.status !== "canceled") return
    ready.add(itemId)
    update(itemId, { status: "queued", progress: 0, error: undefined })
    pump()
  }

  function remove(itemId: number) {
    if (disposed) return
    ready.delete(itemId)
    active.get(itemId)?.abort()
    queue.value = queue.value.filter((item) => item.id !== itemId)
  }

  onScopeDispose(() => {
    disposed = true
    ready.clear()
    for (const controller of active.values()) controller.abort()
    active.clear()
  }, true)

  return {
    items: computed(() => queue.value),
    add,
    start,
    cancel,
    retry,
    remove
  }
}
