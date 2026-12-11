import {
  componentPreview,
  containerPreview
} from "@vitepress-demo-preview/plugin"
import { defineConfig } from "vitepress"
import vueJsx from "@vitejs/plugin-vue-jsx"
import { components } from "./theme/components/catalog"

const componentGroups = ["选择输入", "数据展示", "导航反馈"].map(
  (category) => ({
    text: category,
    items: components
      .filter((item) => item.category === category)
      .map((item) => ({
        text: item.title,
        link: `/examples/${item.name}/`
      }))
  })
)

export default defineConfig({
  lang: "zh-CN",
  title: "XS-UI",
  description:
    "基于 Vue 3、TypeScript 与 Element Plus 的业务组件库，封装表格、表单和选择交互。",
  base: "/XS-UI/",
  appearance: true,
  vite: { plugins: [vueJsx()] },
  head: [
    [
      "link",
      { rel: "icon", type: "image/svg+xml", href: "/XS-UI/xs-ui-logo.svg" }
    ]
  ],
  markdown: {
    config(md) {
      md.use(containerPreview)
      md.use(componentPreview)
    }
  },
  themeConfig: {
    siteTitle: "XS-UI",
    logo: "/xs-ui-logo.svg",
    nav: [
      { text: "指南", link: "/guild/installation", activeMatch: "/guild/" },
      { text: "组件", link: "/examples/", activeMatch: "/examples/" },
      {
        text: "基础组件源码",
        link: "https://github.com/ZhangXusen/XS-UI/tree/main/packages/base-components"
      },
      {
        text: "相关链接",
        items: [
          { text: "作者博客", link: "https://juejin.cn/user/4836773602814" },
          { text: "Vue", link: "https://cn.vuejs.org/" },
          { text: "Element Plus", link: "https://element-plus.org/zh-CN/" }
        ]
      }
    ],
    socialLinks: [
      { icon: "github", link: "https://github.com/ZhangXusen/XS-UI" }
    ],
    sidebar: [
      {
        text: "开始使用",
        items: [
          { text: "安装", link: "/guild/installation" },
          { text: "快速开始", link: "/guild/quickstart" },
          { text: "组件总览", link: "/examples/" }
        ]
      },
      ...componentGroups
    ],
    search: {
      provider: "local",
      options: {
        miniSearch: {
          options: {
            tokenize: (text) =>
              Array.from(
                new Intl.Segmenter("zh-CN", { granularity: "word" }).segment(
                  text
                )
              )
                .filter((part) => part.isWordLike)
                .map((part) => part.segment)
          }
        },
        translations: {
          button: { buttonText: "搜索文档", buttonAriaLabel: "搜索文档" },
          modal: {
            displayDetails: "显示详细内容",
            resetButtonTitle: "清空搜索",
            backButtonTitle: "返回",
            noResultsText: "没有找到相关内容",
            footer: {
              selectText: "选择",
              navigateText: "切换",
              closeText: "关闭"
            }
          }
        }
      }
    },
    outline: { level: [2, 3], label: "本页内容" },
    docFooter: { prev: "上一篇", next: "下一篇" },
    editLink: {
      pattern: "https://github.com/ZhangXusen/XS-UI/edit/main/docs/docs/:path",
      text: "在 GitHub 上编辑此页"
    },
    sidebarMenuLabel: "文档导航",
    returnToTopLabel: "返回顶部",
    darkModeSwitchLabel: "切换深色模式",
    lightModeSwitchTitle: "切换浅色模式",
    darkModeSwitchTitle: "切换深色模式",
    notFound: {
      title: "页面不存在",
      quote: "试试搜索文档，或返回首页浏览组件。",
      linkLabel: "返回首页",
      linkText: "返回首页"
    },
    footer: {
      message: "基于 Vue 3 与 Element Plus 的业务组件库",
      copyright: "Copyright © ZhangXusen"
    }
  }
})
