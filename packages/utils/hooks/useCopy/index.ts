import { ElMessage } from "element-plus"

const copyWithFallback = (text: string): boolean => {
  const activeElement = document.activeElement
  const input = document.createElement("textarea")
  input.value = text
  input.setAttribute("readonly", "")
  input.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0"
  document.body.appendChild(input)
  try {
    input.select()
    return document.execCommand("copy")
  } finally {
    input.remove()
    if (activeElement instanceof HTMLElement) activeElement.focus()
  }
}

/** 复制成功后返回 true；权限被拒绝时尝试兼容方案。 */
export const useCopy = async (text: string): Promise<boolean> => {
  if (typeof document === "undefined" || typeof navigator === "undefined") {
    return false
  }

  try {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text)
        ElMessage.success("复制成功")
        return true
      } catch {
        // 非安全上下文或剪贴板权限不可用时，继续尝试兼容方案。
      }
    }
    if (copyWithFallback(text)) {
      ElMessage.success("复制成功")
      return true
    }
  } catch {
    // 复制失败统一反馈，避免未处理的 Promise 拒绝。
  }
  ElMessage.error("复制失败，请重试或手动复制")
  return false
}
