import { computed, onScopeDispose, shallowRef } from "vue"

export type XsRemoteValue = string | number

export interface XsRemoteOption {
  value: XsRemoteValue
  label: string
  disabled?: boolean
}

export interface XsRemoteQuery {
  keyword: string
  page: number
  pageSize: number
  signal: AbortSignal
}

export interface XsRemotePage<T = XsRemoteOption> {
  items: readonly T[]
  hasMore?: boolean
}

export type XsFetchRemoteOptions<T = XsRemoteOption> = (
  query: XsRemoteQuery
) => Promise<XsRemotePage<T>>

export type XsResolveRemoteOptions = (
  values: readonly XsRemoteValue[],
  signal: AbortSignal
) => Promise<readonly XsRemoteOption[]>

export function useXsRemoteOptions<T extends XsRemoteOption>(
  fetchOptions: XsFetchRemoteOptions<T>,
  settings: { pageSize?: number; debounce?: number } = {}
) {
  const options = shallowRef<readonly T[]>([])
  const keyword = shallowRef("")
  const loading = shallowRef(false)
  const hasMore = shallowRef(false)
  const error = shallowRef<Error>()
  let timer: ReturnType<typeof setTimeout> | undefined
  let active: AbortController | undefined
  let page = 0

  function cancel() {
    clearTimeout(timer)
    const previous = active
    active = undefined
    previous?.abort()
    loading.value = false
  }

  async function load(nextPage: number) {
    const request = new AbortController()
    active = request
    loading.value = true
    error.value = undefined
    try {
      const result = await fetchOptions({
        keyword: keyword.value,
        page: nextPage,
        pageSize: Number.isFinite(settings.pageSize)
          ? Math.max(1, Math.floor(settings.pageSize!))
          : 20,
        signal: request.signal
      })
      if (active !== request) return
      const unique = new Map<XsRemoteValue, T>()
      for (const item of nextPage === 1 ? [] : options.value) {
        unique.set(item.value, item)
      }
      for (const item of result.items) unique.set(item.value, item)
      options.value = [...unique.values()]
      hasMore.value = result.hasMore === true
      page = nextPage
    } catch (cause) {
      if (active === request) {
        error.value = cause instanceof Error ? cause : new Error("选项加载失败")
      }
    } finally {
      if (active === request) {
        active = undefined
        loading.value = false
      }
    }
  }

  function search(value: string, immediate = false) {
    cancel()
    keyword.value = value.trim()
    page = 0
    options.value = []
    hasMore.value = false
    error.value = undefined
    loading.value = true
    const delay = Number.isFinite(settings.debounce) ? settings.debounce! : 250
    if (immediate || delay <= 0) void load(1)
    else timer = setTimeout(() => void load(1), delay)
  }

  function loadMore() {
    if (!loading.value && hasMore.value) return load(page + 1)
  }

  function retry() {
    if (!loading.value && error.value) return load(page + 1)
  }

  onScopeDispose(cancel, true)

  return {
    options: computed(() => options.value),
    keyword: computed(() => keyword.value),
    loading: computed(() => loading.value),
    hasMore: computed(() => hasMore.value),
    error: computed(() => error.value),
    search,
    loadMore,
    retry,
    cancel
  }
}
