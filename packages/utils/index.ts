import { App } from "vue"

export * from "./hooks"

// 将 PascalCase / camelCase 转为 kebab-case，保留已有连字符。
export const toLine = (value: string) => {
  return value
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase()
}

export const withInstall = (component: any) => {
  component.install = (app: App) => {
    app.component(component.name, component)
  }
  return component
}
