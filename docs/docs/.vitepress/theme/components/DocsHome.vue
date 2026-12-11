<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue"
import { withBase } from "vitepress"
import { useCopy } from "@element-plus-plus/utils"
import ComponentCatalog from "./ComponentCatalog.vue"
import HomeShowcase from "./HomeShowcase.vue"

const command = "pnpm add elements-plus-plus element-plus"
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
const copyCommand = async () => {
  if (await useCopy(command)) {
    copied.value = true
    clearTimeout(timer)
    timer = setTimeout(() => {
      copied.value = false
    }, 2400)
  }
}
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="xs-home">
    <section class="home-hero" aria-labelledby="home-title">
      <div class="hero-copy">
        <p class="hero-eyebrow">
          VUE 3
          <span>/</span>
          TYPESCRIPT
          <span>/</span>
          ELEMENT PLUS
        </p>
        <h1 id="home-title">
          XS
          <span>-</span>
          UI
          <span class="brand-dot">.</span>
        </h1>
        <h2>把重复交互，交给组件。</h2>
        <p class="hero-description">
          将表格、表单与选择交互封装成可复用的业务组件。
          <br class="desktop-break" />
          少写重复代码，把时间留给业务本身。
        </p>
        <div class="hero-actions">
          <a
            :href="withBase('/guild/installation')"
            class="home-button primary"
          >
            开始使用
            <span aria-hidden="true">↗</span>
          </a>
          <a :href="withBase('/examples/')" class="home-button secondary">
            浏览组件
            <span aria-hidden="true">→</span>
          </a>
        </div>
        <button
          type="button"
          class="install-command"
          :aria-label="copied ? '安装命令已复制' : '复制安装命令'"
          @click="copyCommand"
        >
          <span class="command-prompt" aria-hidden="true">$</span>
          <code>{{ command }}</code>
          <span class="copy-label" aria-live="polite">
            {{ copied ? "已复制" : "复制" }}
          </span>
        </button>
      </div>
      <div class="home-workspace">
        <div class="workspace-heading">
          <span>不止于展示，动手试试。</span>
          <span class="workspace-note">交互预览</span>
        </div>
        <ClientOnly>
          <HomeShowcase />
          <template #fallback>
            <div class="showcase-loading" role="status">组件预览加载中…</div>
          </template>
        </ClientOnly>
      </div>
    </section>

    <section
      class="home-components home-section"
      aria-labelledby="components-title"
    >
      <div class="section-heading">
        <div>
          <p class="section-eyebrow">COMPONENTS</p>
          <h2 id="components-title">从一个组件开始</h2>
          <p>按需组合，逐步搭建你的业务页面。</p>
        </div>
        <a :href="withBase('/examples/')" class="text-link">
          查看全部 13 个组件
          <span aria-hidden="true">↗</span>
        </a>
      </div>
      <ComponentCatalog featured />
    </section>

    <section class="home-start" aria-labelledby="start-title">
      <div class="home-section start-layout">
        <div>
          <p class="section-eyebrow">GET STARTED</p>
          <h2 id="start-title">熟悉的技术栈，直接上手。</h2>
          <p>
            基于 Vue 3 与 Element Plus，通过属性、事件和插槽扩展。
            <br />
            从安装指南开始，找到适合你的接入方式。
          </p>
        </div>
        <a :href="withBase('/guild/quickstart')" class="home-button primary">
          阅读接入指南
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.xs-home {
  color: var(--vp-c-text-1);
}
.home-hero {
  padding: 40px 0 48px;
  background: var(--xs-hero-bg);
  border-bottom: 1px solid var(--vp-c-divider);
}
.hero-copy {
  padding: 0 24px;
  text-align: center;
}
.hero-eyebrow {
  margin: 0;
  color: var(--vp-c-text-2);
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 1.6px;
}
.hero-eyebrow span {
  padding: 0 9px;
  color: var(--vp-c-text-3);
}
.hero-copy h1 {
  margin: 14px 0 8px;
  color: var(--vp-c-brand-3);
  font-size: clamp(80px, 8vw, 100px);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -6px;
}
.hero-copy h1 > span:not(.brand-dot) {
  font-weight: 500;
}
.hero-copy .brand-dot {
  color: var(--vp-c-text-1);
}
.hero-copy h2 {
  margin: 8px 0 16px;
  font-size: clamp(25px, 3vw, 34px);
  font-weight: 650;
  line-height: 1.5;
  letter-spacing: -1px;
}
.hero-description {
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 15px;
  line-height: 1.95;
}
.hero-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 26px;
}
.home-button {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 28px;
  min-height: 44px;
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 600;
  line-height: 24px;
  text-decoration: none;
  border: 1px solid transparent;
  border-radius: 6px;
  transition: background-color 0.18s, transform 0.18s;
}
.home-button.primary {
  color: var(--vp-button-brand-text);
  background: var(--vp-button-brand-bg);
}
.home-button.primary:hover {
  background: var(--vp-button-brand-hover-bg);
  transform: translateY(-2px);
}
.home-button.secondary {
  color: var(--vp-c-text-1);
  background: var(--xs-surface);
  border-color: var(--vp-c-border);
}
.home-button.secondary:hover {
  background: var(--vp-c-bg-soft);
  transform: translateY(-2px);
}
.install-command {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  max-width: 100%;
  min-height: 40px;
  padding: 8px 12px;
  margin: 18px 0 0;
  color: var(--vp-c-text-2);
  background: transparent;
  border: 1px solid var(--vp-c-border);
  border-radius: 6px;
  cursor: pointer;
}
.install-command:hover {
  border-color: var(--vp-c-brand-1);
}
.command-prompt {
  color: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
}
.install-command code {
  overflow-wrap: anywhere;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  text-align: left;
}
.copy-label {
  flex-shrink: 0;
  padding-left: 12px;
  font-size: 11px;
  border-left: 1px solid var(--vp-c-border);
}
.home-workspace {
  width: min(1080px, calc(100% - 64px));
  margin: 32px auto 0;
  animation: home-enter 0.65s 0.1s both;
}
.workspace-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  color: var(--vp-c-text-2);
  font-size: 13px;
}
.workspace-note {
  color: var(--vp-c-text-3);
  font-size: 11px;
}
.showcase-loading {
  display: grid;
  min-height: 360px;
  place-items: center;
  color: var(--vp-c-text-3);
  font-size: 13px;
  background: var(--xs-surface);
  border: 1px solid var(--vp-c-border);
  border-radius: 10px;
}
.hero-copy > * {
  animation: home-enter 0.55s both;
}
.hero-copy > :nth-child(n + 3) {
  animation-delay: 0.08s;
}
.home-section {
  width: min(1080px, calc(100% - 64px));
  margin: 0 auto;
}
.home-components {
  padding: 76px 0 82px;
}
.section-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 12px;
}
.section-eyebrow {
  margin: 0 0 12px;
  color: var(--vp-c-brand-1);
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  letter-spacing: 1.5px;
}
.section-heading h2,
.start-layout h2 {
  margin: 0;
  font-size: 28px;
  font-weight: 650;
  line-height: 1.5;
  letter-spacing: -0.8px;
}
.section-heading h2 + p,
.start-layout h2 + p {
  margin: 12px 0 0;
  color: var(--vp-c-text-2);
  font-size: 14px;
  line-height: 1.9;
}
.text-link {
  flex-shrink: 0;
  color: var(--vp-c-brand-1);
  font-size: 13px;
  text-decoration: none;
}
.text-link span {
  padding-left: 8px;
}
.home-start {
  padding: 54px 0;
  background: var(--vp-c-bg-alt);
  border-top: 1px solid var(--vp-c-divider);
}
.start-layout {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 36px;
}
.start-layout .home-button {
  flex-shrink: 0;
}
@keyframes home-enter {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@media (max-width: 767px) {
  .home-hero {
    padding: 38px 0 36px;
  }
  .hero-eyebrow {
    font-size: 9px;
    letter-spacing: 0.7px;
  }
  .hero-eyebrow span {
    padding: 0 6px;
  }
  .hero-copy h1 {
    margin-top: 20px;
    font-size: 86px;
    letter-spacing: -5px;
  }
  .hero-copy h2 {
    margin-top: 14px;
    font-size: 24px;
  }
  .hero-description {
    max-width: 360px;
    margin: 0 auto;
    font-size: 13px;
  }
  .desktop-break {
    display: none;
  }
  .home-workspace,
  .home-section {
    width: calc(100% - 40px);
  }
  .home-workspace {
    margin-top: 36px;
  }
  .workspace-heading {
    font-size: 12px;
  }
  .home-components {
    padding: 46px 0;
  }
  .section-heading,
  .start-layout {
    align-items: flex-start;
    flex-direction: column;
    gap: 18px;
  }
  .section-heading h2,
  .start-layout h2 {
    font-size: 25px;
  }
  .home-start {
    padding: 36px 0;
  }
  .install-command {
    gap: 8px;
    padding: 8px 10px;
  }
  .install-command code {
    font-size: 10px;
  }
  .copy-label {
    padding-left: 8px;
  }
}
</style>
