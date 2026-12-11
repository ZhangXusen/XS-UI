# 安装

XS-UI 提供基于 Element Plus 的业务组件，以及持续开发中的基础组件。项目名称为 XS-UI，历史 npm 包名为 `elements-plus-plus`。

## 已发布版本

在 Vue 3 项目中安装：

```bash
pnpm add elements-plus-plus element-plus
# 或 npm install elements-plus-plus element-plus
```

本文能力对应待发布的 1.1.0，npm 当前版本为 1.0.6；体验文档中的改进请先使用源码。1.1.0 需要 Vue 3.5.13 或以上的 3.x 版本，Table 的加载状态需要通过 `loading` 显式传入。完整变化见 [更新记录](https://github.com/ZhangXusen/XS-UI/blob/main/CHANGELOG.md)。

## 源码开发

推荐 Node.js 22 LTS 和 pnpm 9.15.9。

```bash
git clone https://github.com/ZhangXusen/XS-UI.git
cd XS-UI
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

- `pnpm dev`：启动本地组件预览，默认端口 8080。
- `pnpm docs:dev`：启动文档。
- `pnpm test`：运行回归测试。
- `pnpm typecheck:lib`：检查业务组件类型。
- `pnpm build`、`pnpm docs:build`：构建预览和文档。
- `pnpm build:components`：构建 npm 包、组件入口、样式与类型声明。

源码使用 pnpm workspace；业务组件入口为 `@element-plus-plus/business-components`。浏览器支持跟随 Vue 3 和 Element Plus，IE11 不受支持。
