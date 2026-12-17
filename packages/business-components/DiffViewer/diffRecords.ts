export type XsDiffValue =
  | null
  | boolean
  | number
  | string
  | readonly XsDiffValue[]
  | { readonly [key: string]: XsDiffValue }
export type XsDiffKind = "added" | "removed" | "changed"

export interface XsDiffEntry {
  path: string
  kind: XsDiffKind
  before?: XsDiffValue
  after?: XsDiffValue
  masked: boolean
}

export interface XsDiffOptions {
  ignore?: readonly string[]
  mask?: readonly string[]
  /** JSON Pointer for an array -> stable ID field on each record. */
  arrayKeys?: Readonly<Record<string, string>>
}

const missing = Symbol("missing")
type Value = XsDiffValue | typeof missing
const owns = (obj: object, key: string) =>
  Object.prototype.hasOwnProperty.call(obj, key)
const pointer = (path: string, key: string) =>
  `${path}/${key.replace(/~/g, "~0").replace(/\//g, "~1")}`
const isRecord = (
  value: Value
): value is { readonly [key: string]: XsDiffValue } =>
  value !== null && typeof value === "object" && !Array.isArray(value)

function equal(left: Value, right: Value): boolean {
  if (Object.is(left, right)) return true
  if (Array.isArray(left) && Array.isArray(right)) {
    return (
      left.length === right.length &&
      left.every((item, index) => equal(item, right[index]))
    )
  }
  if (isRecord(left) && isRecord(right)) {
    const keys = Object.keys(left)
    return (
      keys.length === Object.keys(right).length &&
      keys.every((key) => owns(right, key) && equal(left[key], right[key]))
    )
  }
  return false
}

function keyed(items: readonly XsDiffValue[], field: string) {
  const entries = new Map<string, XsDiffValue>()
  for (const item of items) {
    if (!isRecord(item) || !owns(item, field)) return
    const id = item[field]
    if (typeof id !== "string" && typeof id !== "number") return
    const key = `${typeof id === "string" ? "s" : "n"}:${id}`
    if (entries.has(key)) return
    entries.set(key, item)
  }
  return entries
}

/** Compare JSON data. The empty pointer denotes the root. */
export function diffRecords(
  before: XsDiffValue,
  after: XsDiffValue,
  options: XsDiffOptions = {}
): XsDiffEntry[] {
  const ignored = new Set(options.ignore)
  const masked = new Set(options.mask)
  const entries: XsDiffEntry[] = []

  function emit(path: string, left: Value, right: Value, hidden = false) {
    entries.push({
      path,
      kind:
        left === missing ? "added" : right === missing ? "removed" : "changed",
      masked: hidden,
      ...(!hidden && left !== missing ? { before: left } : {}),
      ...(!hidden && right !== missing ? { after: right } : {})
    })
  }

  function walk(path: string, left: Value, right: Value) {
    if (ignored.has(path) || Object.is(left, right)) return
    if (masked.has(path)) {
      if (!equal(left, right)) emit(path, left, right, true)
      return
    }
    if (
      (isRecord(left) && (isRecord(right) || right === missing)) ||
      (left === missing && isRecord(right))
    ) {
      const a = isRecord(left) ? left : {}
      const b = isRecord(right) ? right : {}
      const keys = new Set([...Object.keys(a), ...Object.keys(b)])
      if (!keys.size && (left === missing || right === missing))
        emit(path, left, right)
      for (const key of keys)
        walk(
          pointer(path, key),
          owns(a, key) ? a[key] : missing,
          owns(b, key) ? b[key] : missing
        )
      return
    }
    if (
      (Array.isArray(left) && (Array.isArray(right) || right === missing)) ||
      (left === missing && Array.isArray(right))
    ) {
      const a: readonly XsDiffValue[] = Array.isArray(left) ? left : []
      const b: readonly XsDiffValue[] = Array.isArray(right) ? right : []
      const field =
        options.arrayKeys && owns(options.arrayKeys, path)
          ? options.arrayKeys[path]
          : undefined
      const byA = field ? keyed(a, field) : undefined
      const byB = field ? keyed(b, field) : undefined
      if (byA && byB) {
        for (const key of new Set([...byA.keys(), ...byB.keys()])) {
          walk(
            pointer(path, key),
            byA.get(key) ?? missing,
            byB.get(key) ?? missing
          )
        }
      } else {
        for (let i = 0; i < Math.max(a.length, b.length); i++) {
          walk(
            pointer(path, String(i)),
            i < a.length ? a[i] : missing,
            i < b.length ? b[i] : missing
          )
        }
      }
      if (!a.length && !b.length && (left === missing || right === missing))
        emit(path, left, right)
      return
    }
    if (
      left !== missing &&
      right !== missing &&
      (isRecord(left) ||
        isRecord(right) ||
        Array.isArray(left) ||
        Array.isArray(right))
    ) {
      // Traverse both sides on a type change so nested masked values never escape.
      walk(path, left, missing)
      walk(path, missing, right)
      return
    }
    emit(path, left, right)
  }

  walk("", before, after)
  return entries
}
