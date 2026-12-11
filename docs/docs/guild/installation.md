# 安装

XS-UI 提供基于 Element Plus 的业务组件，以及持续开发中的基础组件。项目名称为 XS-UI，历史 npm 包名为 `elements-plus-plus`。

## 已发布版本

在 Vue 3 项目中安装：

```bash
pnpm add elements-plus-plus element-plus
# 或 npm install elements-plus-plus element-plus
```

npm 发布版本与 main 分支可能不同。搜索图标、动态进度和表格修复等改进以仓库源码为准，发布后才能通过 npm 获取。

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
- `pnpm build`、`pnpm docs:build`：构建预览和文档。

源码使用 pnpm workspace；业务组件入口为 `@element-plus-plus/business-components`。浏览器支持跟随 Vue 3 和 Element Plus，IE11 不受支持。
