import { createApp } from "vue"
import { expect, it } from "vitest"
import XSUI, {
  XsDiffViewer,
  XsRemoteSelect,
  XsUploadQueue
} from "../packages/business-components"

it("新增组件既可按需导入，也由根插件注册", () => {
  const app = createApp({}).use(XSUI)
  expect(app.component("xs-remote-select")).toBe(XsRemoteSelect)
  expect(app.component("xs-diff-viewer")).toBe(XsDiffViewer)
  expect(app.component("xs-upload-queue")).toBe(XsUploadQueue)
})
