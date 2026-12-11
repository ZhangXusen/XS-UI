import { build } from "vite"
import vue from "@vitejs/plugin-vue"
import { fileURLToPath } from "node:url"
import path from "node:path"
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises"
import { spawnSync } from "node:child_process"

const root = fileURLToPath(new URL("../", import.meta.url))
const source = path.join(root, "packages/business-components")
const output = path.join(root, "lib")
const manifest = JSON.parse(
  await readFile(path.join(root, "package.json"), "utf8")
)
const components = []
for (const item of await readdir(source, { withFileTypes: true })) {
  if (item.isDirectory()) {
    try {
      await readFile(path.join(source, item.name, "index.ts"))
      components.push(item.name)
    } catch {
      /* Only directories with a public entry are components. */
    }
  }
}

// lib/ contains generated package artifacts only.
if (
  path.dirname(output) !== path.resolve(root) ||
  path.basename(output) !== "lib"
) {
  throw new Error("Unexpected output directory")
}
await rm(output, { recursive: true, force: true })
await mkdir(output, { recursive: true })

const buildEntry = async (name, entry, outDir, esmName) => {
  await build({
    configFile: false,
    publicDir: false,
    plugins: [vue()],
    resolve: {
      alias: {
        "@element-plus-plus/utils": path.join(root, "packages/utils/index.ts")
      }
    },
    build: {
      emptyOutDir: false,
      outDir,
      lib: {
        entry,
        name,
        formats: ["es", "umd"],
        fileName: (format) => (format === "es" ? esmName : "index.umd.js")
      },
      rollupOptions: {
        external: ["vue", "element-plus"],
        output: {
          exports: "named",
          globals: { vue: "Vue", "element-plus": "ElementPlus" }
        }
      }
    }
  })
}

await buildEntry("XSUI", path.join(source, "index.ts"), output, "index.mjs")
await cp(path.join(output, "index.mjs"), path.join(output, "index.es.js"))
for (const name of components) {
  const outDir = path.join(output, name)
  await buildEntry(
    `XSUI${name}`,
    path.join(source, name, "index.ts"),
    outDir,
    "index.mjs"
  )
  await writeFile(
    path.join(outDir, "package.json"),
    JSON.stringify(
      {
        name: `elements-plus-plus/${name}`,
        main: "index.umd.js",
        module: "index.mjs",
        types: `../types/business-components/${name}/index.d.ts`,
        sideEffects: ["*.css"]
      },
      null,
      2
    ) + "\n"
  )
}

const compiler = path.join(root, "node_modules/vue-tsc/bin/vue-tsc.js")
for (const args of [["--noEmit", "--emitDeclarationOnly", "false"], []]) {
  const result = spawnSync(
    process.execPath,
    [compiler, "-p", path.join(root, "tsconfig.lib.json"), ...args],
    { cwd: root, stdio: "inherit" }
  )
  if (result.status !== 0) throw new Error("Package type generation failed")
}
const rewriteTypes = async (directory) => {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name)
    if (entry.isDirectory()) await rewriteTypes(file)
    else if (entry.name.endsWith(".d.ts")) {
      const relativeUtils = path
        .relative(path.dirname(file), path.join(output, "types/utils/index"))
        .split(path.sep)
        .join("/")
      const replacement = relativeUtils.startsWith(".")
        ? relativeUtils
        : "./" + relativeUtils
      const text = (await readFile(file, "utf8"))
        .replaceAll("@element-plus-plus/utils", replacement)
        .replace(/^import ["']@fullcalendar\/core\/vdom["'];?\r?\n/gm, "")
      await writeFile(file, text)
    }
  }
}
await rewriteTypes(path.join(output, "types"))
await writeFile(
  path.join(output, "index.d.ts"),
  'export { default } from "./types/business-components/index"\nexport * from "./types/business-components/index"\n'
)

const exports = {
  ".": {
    types: "./index.d.ts",
    import: "./index.mjs",
    require: "./index.umd.js"
  },
  "./style.css": "./style.css",
  "./index.es.js": "./index.es.js",
  "./index.umd.js": "./index.umd.js",
  "./package.json": "./package.json"
}
for (const name of components) {
  exports[`./${name}`] = {
    types: `./types/business-components/${name}/index.d.ts`,
    import: `./${name}/index.mjs`,
    require: `./${name}/index.umd.js`
  }
  exports[`./${name}/*`] = `./${name}/*`
}
await writeFile(
  path.join(output, "package.json"),
  JSON.stringify(
    {
      name: "elements-plus-plus",
      version: manifest.version,
      description: "基于 Vue 3、TypeScript 与 Element Plus 的业务组件库",
      author: "ZhangXusen",
      homepage: manifest.homepage,
      repository: {
        type: "git",
        url: "git+https://github.com/ZhangXusen/XS-UI.git"
      },
      bugs: { url: "https://github.com/ZhangXusen/XS-UI/issues" },
      keywords: [
        "vue",
        "vue3",
        "typescript",
        "element-plus",
        "components",
        "xs-ui"
      ],
      main: "index.umd.js",
      module: "index.mjs",
      types: "index.d.ts",
      style: "style.css",
      exports,
      sideEffects: ["**/*.css"],
      dependencies: { "async-validator": "^4.2.5" },
      peerDependencies: { vue: "^3.5.13", "element-plus": "^2.4.0" },
      publishConfig: {
        access: "public",
        registry: "https://registry.npmjs.org/"
      }
    },
    null,
    2
  ) + "\n"
)
await cp(path.join(root, "README.md"), path.join(output, "README.md"))
await cp(path.join(root, "CHANGELOG.md"), path.join(output, "CHANGELOG.md"))
await cp(
  path.join(root, "docs/docs/public/xs-ui-logo.svg"),
  path.join(output, "docs/docs/public/xs-ui-logo.svg")
)
await cp(
  path.join(root, "docs/docs/public/readme-preview.svg"),
  path.join(output, "docs/docs/public/readme-preview.svg")
)
console.log(
  `Built elements-plus-plus@${manifest.version}: ${components.length} component entries, styles and declarations.`
)
