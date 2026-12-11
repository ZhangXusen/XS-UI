import { postcssIsolateStyles } from "vitepress"

export default {
  plugins: [
    // Keep Markdown typography out of .vp-raw live demos while preserving
    // Element Plus styles and the theme's shared browser resets.
    postcssIsolateStyles({ includeFiles: [], exclude: [/^(?!\.vp-doc)/] })
  ]
}
