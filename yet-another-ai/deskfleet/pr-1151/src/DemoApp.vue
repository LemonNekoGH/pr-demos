<script setup lang="ts">
import { computed, ref, shallowRef } from "vue"
import { useI18n } from "vue-i18n"
import CsvPreviewMainBefore from "../src/components/session/CsvPreviewMainBefore.vue"
import PreviewViewer from "../src/components/session/PreviewViewer.vue"

interface SampleFile {
  id: string
  filename: string
  zhLabel: string
  enLabel: string
  tag: string
  bytes: Uint8Array
}

const SAMPLES: readonly SampleFile[] = [
  {
    id: "jp-sjis",
    filename: "sales_jp.csv",
    zhLabel: "🇯🇵 日本売上表.csv",
    enLabel: "🇯🇵 sales_jp.csv",
    tag: "Shift_JIS · 58 B",
    bytes: new Uint8Array([
      146, 83, 147, 150, 142, 210, 44, 149, 148, 143, 144, 44, 148, 132, 143, 227, 139, 224, 138, 122, 10,
      141, 178, 147, 161, 44, 138, 74, 148, 173, 149, 148, 44, 92, 52, 56, 48, 48, 48, 10,
      151, 233, 150, 216, 44, 144, 221, 140, 118, 149, 148, 44, 92, 51, 50, 53, 48, 48,
    ]),
  },
  {
    id: "cn-gb18030",
    filename: "expense_cn.csv",
    zhLabel: "🇨🇳 国内Excel报销单.csv",
    enLabel: "🇨🇳 expense_cn.csv",
    tag: "GB18030 · 63 B",
    bytes: new Uint8Array([
      208, 213, 195, 251, 44, 178, 191, 195, 197, 44, 177, 168, 207, 250, 189, 240, 182, 238, 10,
      193, 214, 207, 254, 44, 215, 192, 195, 230, 209, 208, 183, 162, 44, 129, 48, 132, 54, 49, 50, 56, 48, 10,
      179, 194, 196, 172, 44, 187, 249, 180, 161, 188, 220, 185, 185, 44, 129, 48, 132, 54, 57, 54, 48,
    ]),
  },
  {
    id: "fr-win1252",
    filename: "menu_fr.csv",
    zhLabel: "🇫🇷 法语甜点菜单.csv",
    enLabel: "🇫🇷 menu_fr.csv",
    tag: "Windows-1252 · 83 B",
    bytes: new Uint8Array([
      65, 114, 116, 105, 99, 108, 101, 44, 67, 97, 116, 233, 103, 111, 114, 105, 101, 44, 80, 114, 105, 120, 10,
      67, 114, 232, 109, 101, 32, 98, 114, 251, 108, 233, 101, 44, 80, 226, 116, 105, 115, 115, 101, 114, 105, 101, 44, 54, 46, 53, 48, 32, 128, 10,
      67, 97, 102, 233, 32, 108, 105, 233, 103, 101, 111, 105, 115, 44, 66, 111, 105, 115, 115, 111, 110, 115, 44, 52, 46, 56, 48, 32, 128,
    ]),
  },
  {
    id: "single-row",
    filename: "single_row.csv",
    zhLabel: "⚡ 只有1行记录.csv",
    enLabel: "⚡ single_row.csv",
    tag: "1-Row UTF-8 · 31 B",
    bytes: new TextEncoder().encode("node-01,10.0.4.12,healthy,14ms"),
  },
  {
    id: "fake-png",
    filename: "renamed_image.csv",
    zhLabel: "🖼️ 伪装成CSV的图片.csv",
    enLabel: "🖼️ renamed_image.csv",
    tag: "Binary PNG · 0x00",
    bytes: new Uint8Array([
      137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 1, 0, 0, 0, 1, 0, 8, 6,
    ]),
  },
]

const { locale } = useI18n()
const isZh = computed(() => locale.value.startsWith("zh"))

const selectedId = ref<string>(isZh.value ? "jp-sjis" : "cn-gb18030")
const customFile = shallowRef<{ filename: string; bytes: Uint8Array }>()
const isDark = ref(document.documentElement.dataset.theme === "dark")

const activeSample = computed(() => SAMPLES.find(item => item.id === selectedId.value) ?? SAMPLES[0]!)
const activeBytes = computed(() => (selectedId.value === "custom" && customFile.value ? customFile.value.bytes : activeSample.value.bytes))
const activeFilename = computed(() => (selectedId.value === "custom" && customFile.value ? customFile.value.filename : activeSample.value.filename))

const hexPreview = computed(() =>
  Array.from(activeBytes.value.slice(0, 28), (b) => ({
    hex: b.toString(16).toUpperCase().padStart(2, "0"),
    kind: b === 0 ? "null" : b === 44 ? "comma" : b === 10 || b === 13 ? "nl" : b > 127 ? "high" : "ascii",
  })),
)

function setLocale(next: "zh-cmn-Hans-CN" | "ja-JP" | "en-US"): void {
  locale.value = next
  document.documentElement.lang = next === "zh-cmn-Hans-CN" ? "zh-CN" : next === "ja-JP" ? "ja" : "en"
  document.title = next.startsWith("zh")
    ? "PR #1151 真实 @deskfleet/components 组件演示 | PR Demos"
    : "PR #1151 Live @deskfleet/components Demo | PR Demos"
}

function toggleTheme(): void {
  isDark.value = !isDark.value
  document.documentElement.dataset.manualTheme = "1"
  document.documentElement.dataset.theme = isDark.value ? "dark" : "light"
  document.documentElement.style.colorScheme = isDark.value ? "dark" : "light"
}

function selectSample(id: string): void {
  selectedId.value = id
}

async function onUploadLocalCsv(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const bytes = new Uint8Array(await file.arrayBuffer())
  customFile.value = { filename: file.name, bytes }
  selectedId.value = "custom"
  input.value = ""
}
</script>

<template>
  <div class="min-h-screen bg-ui-canvas text-ui-text select-text">
    <a
      href="#main-title"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-ui-action focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-ui-action-text"
    >
      {{ isZh ? "跳转到主要内容" : "Skip to main content" }}
    </a>

    <div class="mx-auto max-w-6xl px-4 py-5">
      <!-- Top Header -->
      <header class="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-ui-border pb-3.5">
        <div>
          <div class="mb-1 flex flex-wrap items-center gap-2 text-xs text-ui-text-muted">
            <a href="../../../" class="font-semibold text-ui-accent hover:underline">PR Demos</a>
            <span aria-hidden="true">/</span>
            <a href="https://github.com/yet-another-ai/deskfleet/pull/1151" class="font-semibold text-ui-accent hover:underline">yet-another-ai/deskfleet #1151</a>
            <span class="rounded-full border border-ui-success/40 bg-ui-success/10 px-2 py-0.5 text-[11px] font-semibold text-ui-success">
              {{ isZh ? "✓ 已挂载真实 @deskfleet/components 原装组件" : "✓ Mounted Real @deskfleet/components" }}
            </span>
          </div>
          <h1 id="main-title" tabindex="-1" class="m-0 text-lg font-bold tracking-tight">
            {{ isZh ? "PR #1151 · 真实组件同屏对比（main 旧版 vs #1151 新版）" : "PR #1151 · Live Real-Component Comparison (main vs #1151)" }}
          </h1>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <div role="group" :aria-label="isZh ? '界面语言 (实时切换组件 i18n)' : 'App Locale (live vue-i18n)'" class="ui-segmented p-0.5">
            <button
              type="button"
              class="ui-segment min-h-7 border-0 bg-transparent px-2.5 py-1 text-xs font-medium"
              :class="locale === 'zh-cmn-Hans-CN' && 'ui-segment-active'"
              :aria-pressed="locale === 'zh-cmn-Hans-CN'"
              @click="setLocale('zh-cmn-Hans-CN')"
            ><span lang="zh-CN">中文</span></button>
            <button
              type="button"
              class="ui-segment min-h-7 border-0 bg-transparent px-2.5 py-1 text-xs font-medium"
              :class="locale === 'ja-JP' && 'ui-segment-active'"
              :aria-pressed="locale === 'ja-JP'"
              @click="setLocale('ja-JP')"
            ><span lang="ja">日本語</span></button>
            <button
              type="button"
              class="ui-segment min-h-7 border-0 bg-transparent px-2.5 py-1 text-xs font-medium"
              :class="locale === 'en-US' && 'ui-segment-active'"
              :aria-pressed="locale === 'en-US'"
              @click="setLocale('en-US')"
            ><span lang="en">English</span></button>
          </div>

          <button type="button" class="ui-button min-h-7 px-2.5 py-1 text-xs" @click="toggleTheme">
            {{ isDark ? (isZh ? "☀ 浅色" : "☀ Light") : (isZh ? "🌙 深色" : "🌙 Dark") }}
          </button>

          <a href="https://github.com/yet-another-ai/deskfleet/pull/1151" class="ui-button min-h-7 px-2.5 py-1 text-xs">
            PR #1151
          </a>
        </div>
      </header>

      <main class="flex flex-col gap-4">
        <!-- Input Harness: Pick Sample Bytes or Drop a Real Local CSV File -->
        <section class="rounded-xl border border-ui-border bg-ui-surface p-3.5">
          <div class="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <h2 class="m-0 text-sm font-semibold">
              {{ isZh ? "1. 选择喂给两个真实组件的原始字节文件（或直接选你电脑上的 .csv）" : "1. Feed Raw File Bytes Into Both Real Components (or Pick a Local .csv)" }}
            </h2>

            <label class="ui-button min-h-7 cursor-pointer px-2.5 py-1 text-xs font-semibold">
              <span>{{ isZh ? "📂 选择本地 .csv 文件测试..." : "📂 Test Your Local .csv..." }}</span>
              <input type="file" accept=".csv,text/csv" class="sr-only" @change="onUploadLocalCsv">
            </label>
          </div>

          <div class="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            <button
              v-for="sample in SAMPLES"
              :key="sample.id"
              type="button"
              :aria-pressed="selectedId === sample.id"
              class="flex min-h-12 flex-col items-start justify-center gap-0.5 rounded-lg border px-2.5 py-2 text-left transition-colors"
              :class="selectedId === sample.id ? 'border-ui-accent bg-ui-accent/10 text-ui-text' : 'border-ui-border bg-ui-sidebar/60 hover:bg-ui-hover'"
              @click="selectSample(sample.id)"
            >
              <span class="text-xs font-bold">{{ isZh ? sample.zhLabel : sample.enLabel }}</span>
              <span class="font-mono text-[11px] text-ui-text-muted">{{ sample.tag }}</span>
            </button>
          </div>

          <!-- Raw Byte X-Ray Strip -->
          <div class="rounded-lg border border-ui-border bg-ui-sidebar px-3 py-2">
            <div class="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-ui-text-muted">
              <span class="font-semibold text-ui-text">
                {{ isZh ? `当前传入 :data 的原始 Uint8Array（${activeFilename} · 共 ${activeBytes.length} 字节，前 28 字节如下）` : `Raw Uint8Array passed to :data (${activeFilename} · ${activeBytes.length} bytes, first 28 shown)` }}
              </span>
              <span class="flex flex-wrap items-center gap-3">
                <span><code class="rounded border border-ui-success/50 bg-ui-success/15 px-1 text-ui-success">2C</code> {{ isZh ? "逗号" : "comma" }}</span>
                <span><code class="rounded border border-ui-accent/50 bg-ui-accent/15 px-1 text-ui-accent">&gt;7F</code> {{ isZh ? "多国编码字节" : "regional byte" }}</span>
                <span><code class="rounded border border-ui-danger/50 bg-ui-danger/15 px-1 text-ui-danger">00</code> {{ isZh ? "空字节(二进制)" : "null byte" }}</span>
              </span>
            </div>
            <div class="flex flex-wrap gap-1 font-mono text-[11px]">
              <span
                v-for="(b, idx) in hexPreview"
                :key="idx"
                class="inline-flex h-5 min-w-6 items-center justify-center rounded border px-1 font-semibold"
                :class="{
                  'border-ui-danger bg-ui-danger/15 text-ui-danger': b.kind === 'null',
                  'border-ui-success/60 bg-ui-success/15 text-ui-success': b.kind === 'comma',
                  'border-ui-warning/60 bg-ui-warning/15 text-ui-warning': b.kind === 'nl',
                  'border-ui-accent/50 bg-ui-accent/10 text-ui-accent': b.kind === 'high',
                  'border-ui-border bg-ui-surface text-ui-text-muted': b.kind === 'ascii',
                }"
              >{{ b.hex }}</span>
            </div>
          </div>
        </section>

        <!-- Side-by-Side Real Vue Components from @deskfleet/components -->
        <section class="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <!-- LEFT: Real main-branch CsvPreview.vue -->
          <div class="flex flex-col rounded-xl border-2 border-ui-danger/50 bg-ui-surface p-3">
            <div class="mb-2 flex items-center justify-between gap-2">
              <div>
                <h2 class="m-0 text-sm font-bold">
                  {{ isZh ? "修复前 · main 原版 <CsvPreview />" : "Before · main <CsvPreview />" }}
                </h2>
                <span class="font-mono text-[11px] text-ui-text-muted">packages/components/src/components/session/CsvPreview.vue @ 588dcca</span>
              </div>
              <span class="rounded-full border border-ui-border bg-ui-sidebar px-2 py-0.5 font-mono text-[11px] font-semibold text-ui-text-muted">
                main
              </span>
            </div>

            <!-- Exact preview container chrome matching PreviewViewer inline surface -->
            <div class="flex min-h-56 flex-1 flex-col overflow-hidden rounded-lg border border-ui-border bg-ui-surface">
              <div class="flex h-8 shrink-0 items-center border-b border-ui-border bg-ui-sidebar/60 px-3 text-xs font-medium text-ui-text-muted">
                {{ activeFilename }}
              </div>
              <CsvPreviewMainBefore
                src=""
                :data="activeBytes"
                :title="activeFilename"
                mode="inline"
                :local-actions="false"
              />
            </div>
          </div>

          <!-- RIGHT: Real PR #1151 PreviewViewer.vue (mounts real PreviewToolbar + CsvPreview + Shiki CodeSourcePreview + Split View!) -->
          <div class="flex flex-col rounded-xl border-2 border-ui-success/60 bg-ui-surface p-3">
            <div class="mb-2 flex items-center justify-between gap-2">
              <div>
                <h2 class="m-0 text-sm font-bold">
                  {{ isZh ? "修复后 · PR #1151 原版 <PreviewViewer />" : "After · PR #1151 <PreviewViewer />" }}
                </h2>
                <span class="font-mono text-[11px] text-ui-text-muted">
                  {{ isZh ? "可点组件内「编码切换条」及右上角「预览 / 源码」按钮！" : "Click the encoding bar & PreviewToolbar Preview / Source buttons!" }}
                </span>
              </div>
              <span class="rounded-full border border-ui-success/50 bg-ui-success/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-ui-success">
                PR #1151
              </span>
            </div>

            <div class="flex min-h-56 flex-1 flex-col">
              <PreviewViewer
                :key="`${selectedId}-${activeFilename}`"
                kind="csv"
                :data="activeBytes"
                :filename="activeFilename"
                :title="activeFilename"
                mode="inline"
              />
            </div>
          </div>
        </section>

        <!-- Compact 3-Step Git Evolution -->
        <section class="rounded-xl border border-ui-border bg-ui-surface p-3.5">
          <h2 class="m-0 mb-2.5 text-sm font-semibold">
            {{ isZh ? "2. 代码演进（41 天）" : "2. 41-Day Git Evolution" }}
          </h2>
          <ol class="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <li class="rounded-lg border border-ui-border bg-ui-sidebar/60 p-2.5">
              <div class="font-mono text-[11px] font-bold text-ui-text-muted">2026-11-21 · #635</div>
              <div class="mt-0.5 text-xs font-semibold">
                {{ isZh ? "上线 41 行 CSV 预览：写死严格 UTF-8 + 固定首行塞进 <thead>" : "Added 41-line CSV preview: strict UTF-8 only & row 0 hardcoded in <thead>" }}
              </div>
            </li>
            <li class="rounded-lg border border-ui-border bg-ui-sidebar/60 p-2.5">
              <div class="font-mono text-[11px] font-bold text-ui-text-muted">2026-11-28 · #705</div>
              <div class="mt-0.5 text-xs font-semibold">
                {{ isZh ? "统一 PreviewViewer 表格/源码/分屏架构，但非 UTF-8 文件仍直接报错" : "Unified PreviewViewer Table/Source/Split tabs, but non-UTF-8 CSVs still crashed" }}
              </div>
            </li>
            <li class="rounded-lg border border-ui-success/50 bg-ui-success/10 p-2.5">
              <div class="font-mono text-[11px] font-bold text-ui-success">2027-01-01 · #1151</div>
              <div class="mt-0.5 text-xs font-semibold">
                {{ isZh ? "按语言自动回退 + 一键切编码同步「表格 / 源码」+ 单行 CSV 保底 ✓" : "Locale fallback + 1-click encoding bar synced across Table & Source + 1-row table fix ✓" }}
              </div>
            </li>
          </ol>
        </section>
      </main>

      <footer class="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-ui-border pt-3 text-xs text-ui-text-muted">
        <span>
          {{ isZh ? "直接由 PR #1151 (9e9bbe2a) 与 main (588dccad) 真实 Vue 组件打包构建" : "Built directly from real @deskfleet/components at PR #1151 (9e9bbe2a) & main (588dccad)" }}
        </span>
        <span>
          <a href="https://github.com/LemonNekoGH/pr-demos" class="text-ui-accent hover:underline">LemonNekoGH/pr-demos</a>
        </span>
      </footer>
    </div>
  </div>
</template>
