import { fileURLToPath } from "node:url"
import vue from "@vitejs/plugin-vue"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [vue()],
  resolve: {
    dedupe: ["vue"],
    alias: {
      "@element-plus-plus/utils": fileURLToPath(
        new URL("./packages/utils/index.ts", import.meta.url)
      ),
      "element-plus": fileURLToPath(
        new URL("./play/node_modules/element-plus", import.meta.url)
      )
    }
  },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.ts"],
    setupFiles: ["./tests/setup.ts"],
    restoreMocks: true,
    clearMocks: true
  }
})
