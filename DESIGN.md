# Fly Diary 設計規範

Fly Diary 是一個以隱私與書寫為核心的加密日記 App：**一天一篇**、離線優先、介面安靜不搶戲。
本文件是介面的設計基準，描述視覺語言、版面、元件、狀態與動效的決策；
實作細節與互動流程見 [docs/ui.md](docs/ui.md)，無障礙現況見 [docs/accessibility.md](docs/accessibility.md)，
圖示另見 [ICONS.md](ICONS.md)。

> 修改 UI 時，請以本文件與 `src/styles/tokens.css` 為依據；
> 若設計決策改變，先更新這裡，再改程式。

## 設計原則

1. **內容優先，介面退讓**：書寫區佔據視覺中心，側邊欄與工具列只是輔助。沒有裝飾性插圖、漸層或晶片感元件，只有紙張般的暖灰底色、細邊線與單一綠色強調色。
2. **一天一篇，日期是骨架**：清單依月份分組、年份可跳轉、日期膠囊永遠可見；所有導覽都圍繞「哪一天」。
3. **隱私預設可見**：解鎖畫面獨立成一層，鎖定即清空清單與搜尋結果；唯讀與損壞檔有明確不同的狀態。
4. **安靜而明確的回饋**：儲存、匯入、上鎖、錯誤都有文字與狀態角色；動效短、只用 `opacity` / `transform`，且尊重 `prefers-reduced-motion`。
5. **系統原生感**：使用系統字體堆疊、`color-scheme`、原生 `<details>` 與平台字型，不引入框架或打包工具。
6. **所有尺寸都跟根字級縮放**：除了極少數由 JS 讀回的虛擬滾動高度，全部以 `rem` 表達，使用者的字級倍率能一次縮放整個介面。

## 資訊架構

```text
解鎖畫面（#lock-screen, z-index 10）
├── 密碼 / 建立 vault / 恢復短語解鎖 / 生物辨識解鎖
├── 主題切換（跟隨系統 → 淺色 → 深色）
└── 語言切換（繁中 / EN）

App（.app, 100dvh）
├── 側邊欄（桌面兩欄；≤640px 為第一層）
│   ├── 標題與收合鈕
│   ├── 全部 / 收藏 / 損壞分頁
│   ├── 搜尋框
│   └── 虛擬滾動清單（月份分隔、年份 sticky 選單）
└── 編輯區（≤640px 為第二層，以返回鈕切換）
    ├── 標頭：列表返回鈕、日期導覽、狀態與操作
    ├── 歷史上的今天回顧
    ├── 標題與內文（唯讀／編輯）
    ├── 圖片相簿
    └── 頁尾：字數、儲存路徑、字級控制、設定與鎖定

Overlay（z-index 20–30 以上）
├── 全螢幕月曆（#calendar）
├── 設定、匯入、統計、回復短語、備份匯入等 modal
└── 圖片 lightbox / 附件檢視器
```

桌面版寬度 `> 640px` 時側邊欄與編輯區並存；`≤ 640px` 時改為同一 grid 儲存格的兩層，
以 `data-layer="list|editor"` 決定可見層，不改變任何資料流或存檔邏輯。

## 視覺語言

### 色彩

色彩全部由語意變數控制，定義於 `src/styles/tokens.css`。語意命名（例如 `--hover` 是「疊在任何表面上的淡色」，
不是固定的黑色透明度）讓淺色與深色主題能共用同一套元件規則。除了變數定義本身，`src/styles/` 不應出現硬編碼色值。

| Token | 淺色 | 深色 | 用途 |
| --- | --- | --- | --- |
| `--bg` | `#f7f7f5` | `#1b1a18` | App 背景、解鎖畫面 |
| `--panel` | `#ffffff` | `#262523` | 卡片、對話框、輸入框 |
| `--sidebar-bg` | `#f0efec` | `#201f1d` | 側邊欄與 active 分頁 |
| `--border` | `#e2e0db` | `#3a3835` | 裝飾性分隔線 |
| `--border-strong` | `#8a8780` | `#76726b` | 表單控制項與 icon-only 按鈕邊界（3:1） |
| `--text` | `#2b2a27` | `#e9e7e2` | 主要文字 |
| `--text-muted` | `#6f6c66` | `#9c988f` | 次要文字、placeholder（4.5:1） |
| `--accent` | `#4a7c59` | `#74b287` | 主要動作、焦點環、選取日期 |
| `--accent-hover` | `#3d6849` | `#8cc49c` | 強調色 hover |
| `--on-accent` | `#ffffff` | `#14201a` | 畫在強調色上的文字 |
| `--danger` | `#b4544a` | `#d97b70` | 刪除、損壞、錯誤 |
| `--warn` / `--warn-text` | `#b8860b` / `#8a6508` | `#d9a520` / `#e0b545` | 收藏、衝突與提醒 |
| `--favourite-bg` | `#fff3a8` | `#453a1c` | 收藏列底色 |
| `--favourite-bg-hover` | `#ffe97a` | `#54461f` | 收藏列 hover |
| `--favourite-edge` | `#f0c419` | `#d9a520` | 收藏列邊條 |

- **互動疊層**：`--hover`、`--hover-strong`、`--pressed`、`--hover-faint` 以半透明黑／白呈現，自動適配兩種主題。
- **語意底色**：`--accent-wash`、`--warn-wash`、`--danger-wash` 用於徽章與提示；邊界仍以 `--border-strong` 為主。
- **深色主題不是反相**：深色的 `--accent` 刻意調亮（淺色綠在深底只有約 3:1），`--on-accent` 改深色；
  收藏高亮改為低飽和暖褐底配亮邊條，避免螢光黃蓋過文字。
- **Elevation**：`--shadow-sm` / `--shadow-md` / `--shadow-pop` / `--shadow-modal` 在深色主題下加重。
  日常卡片只使用 `--shadow-sm` 或邊框，不使用多層浮誇陰影。

### 字體與排版

- **字體堆疊**：`--font`: `-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif`；
  `--mono` 用於路徑、字級數值等。
- **根字級縮放**：
  `clamp(0.875rem, 0.78rem + 0.28vw, 1.125rem) × --font-scale`，
  其中 `--font-scale` 範圍 `0.8–1.6`，`≤ 400px` 時上限壓到 `1.2`。
- **重點尺寸**：
  - 頁面標題／解鎖標題：`1rem` / `1.25rem`，`font-weight: 600`，`letter-spacing: 0.02em`。
  - 對話框標題：`0.9375rem`，`600`。
  - 標題：`1.375rem`；內文：`0.9375rem`、`--mono` 字體、行高 `1.75`；欄寬上限 `--measure: 46rem`（另加兩側內距），超寬時置中。
  - 次要標籤、按鈕：`0.6875rem–0.75rem`；區段小標（如「圖片」）為 `0.6875rem`、大寫、`0.04em` 字距。
  - 數字（字數、統計、字級）：`font-variant-numeric: tabular-nums`，避免變動時跳動。
- **日期格式**：由 `i18n.js` 的 `formatDate` / `formatMonth` / `formatWeekday` 決定，不在模板拼接「年月日」。

### 間距、圓角與度量

- **間距**：`--space-1` 到 `--space-20` 的 2px 基準級距（`0.125rem` 起，最大 `2.5rem`）。元件優先使用 token，不再自訂零散數值。
- **圓角**：一般 `--radius: 0.5rem`；卡片與 modal `--radius-lg: 0.75rem`；膠囊型按鈕（日期膠囊、`btn-edit`、附件按鈕、字級控制）使用 `999px`。
- **側邊欄寬**：`--sidebar-w: clamp(15rem, 22vw, 21rem)`；`≤900px` 為 `clamp(12rem, 30vw, 15rem)`；`≥1600px` 固定 `21rem`。
- **清單列高**：`--row-h: 3.25rem`、`--row-gap: 0.25rem`、`--month-h: 1.75rem`；
  觸控裝置 `--row-h` 改為 `3.75rem`。JS 以 `getComputedStyle` 讀回，CSS 保持單一真相來源。
- **安全區**：所有貼邊容器以 `max(token, env(safe-area-inset-*))` 留白；App 高度使用 `100dvh`。

### 圖示

- 全部為 inline SVG，統一 `viewBox="0 0 24 24"`、`stroke-width: 2`、圓端點與圓轉角、單色 `currentColor`，UI 顯示尺寸 `1rem`（附件控制 `0.875rem`、統計卡 `0.9375rem`）。
- 靜態圖示置於 `src/index.html`；動態建立的附件控制圖示在 `src/icons.js`。
- 詳細構造、共用零件與例外見 [ICONS.md](ICONS.md)；新增圖示必須遵循該文件並在深淺兩色下檢查。

## 版面與響應式

| 斷點 | 行為 |
| --- | --- |
| `≥ 1600px` | 側邊欄固定 `21rem`；編輯欄仍受 `--measure` 限制 |
| `≤ 900px` | 側邊欄縮窄、隱藏日期星期副標、編輯區內距縮小、頁尾按鈕收緊 |
| `≤ 720px` | 字級控制隱藏數值讀數，只留 `A−` / `A+` |
| `≤ 640px` | 兩欄改兩層（列表 ↔ 編輯器），顯示返回鈕、隱藏桌面收合鈕；modal 幾乎全寬，月曆縮小內距 |
| `≤ 480px` | 回復短語確認欄改單欄、隱藏提示文字 |
| `≤ 400px` | 字級倍率上限 1.2；設定列與匯入列改單欄；統計卡片最小 `4.5rem`；狀態文字視覺隱藏但保留於無障礙樹；路徑隱藏 |
| `≤ 560px` 高 | 壓縮卡片、標題與載入清單的垂直空間 |
| `≤ 520px` 高 | 壓縮月曆間距，面板改為可捲動 |
| `pointer: coarse` | 圖示按鈕至少 `2.75rem`、主要按鈕高度 `2.25rem`、列高 `3.75rem`、附件控制常駐顯示 |
| `hover: none` | 取消所有殘留 hover 樣式，改以 `:active` 回饋 |
| `prefers-reduced-motion` | 動畫與轉場時間壓到近乎 0，JS 端也跳過淡出殘影與延遲 |

- **桌面側邊欄可收合**：收合時 grid 欄寬動畫至 0，編輯區左上出現展開鈕；狀態記在 `localStorage`，手機版忽略。
- **編輯器閱讀欄**：標題、內文、附件列共用 `--measure` 並置中，確保長行可讀。
- **虛擬滾動**：清單只渲染視窗內外少量列，混合月份標題列與日記列；年份選單 sticky 於頂端，計算可見高度時扣掉自身高度。

## 元件規範

### 按鈕

- **主要按鈕 `.btn-primary`**：實心 `--accent`、`--on-accent` 文字、`0.75rem`、`600`、圓角 `--radius`。
  hover 用 `--accent-hover`。
- **次要／膠囊按鈕**：透明底、`1px solid` 邊框、`999px` 圓角（`.btn-edit`、`.btn-attachment`）；hover 以強調色邊框或淡強調底色回饋。
- **危險按鈕 `.btn-danger`**：`--danger` 文字與透明邊框；設定頁的還原與停用回復短語按鈕**平時就顯示紅色邊框**，讓風險在掃描時可見。
- **圖示按鈕 `.btn-icon` / `.modal-close`**：`1.75–1.875rem` 圓形或圓角方形，`--text-muted`，hover 轉 `--text` 並加 `--hover-strong`。
- **狀態**：`:disabled` 以 `opacity: 0.3–0.35` 表示不可用，仍保持可讀；不使用改變版面的樣式。
- **焦點**：只有鍵盤操作時（`html[data-input-modality="keyboard"]`）顯示 `2px solid var(--accent)` 外框，offset `1–2px`；`#content` 的框畫在內側。

### 表單與輸入

- 共用重置：透明底、無邊框、繼承字體與 `--text`；搜尋框與設定欄位以 `--panel` 底 + `--border-strong` 邊框 + `--radius`，聚焦時邊框轉 `--accent`。
- Placeholder 固定 `--text-muted`、`opacity: 1`，不使用瀏覽器淡色預設。
- 每個輸入都有關聯 `<label>`，或以下一行 `.sr-only` 提供無障礙名稱。
- 解鎖卡固定寬 `24rem`、`--panel` 底、`--radius-lg`、`--shadow-md`，內距 `2rem × 1.75rem`。

### 側邊欄

- 頂部標題 `1rem / 600`；分頁是 segmented control：外層 `--panel` 底與細邊框，active 分頁使用 `--sidebar-bg` 加 `--shadow-sm`。
- 損壞分頁使用 `--danger` 文字與 `.view-badge` 數字徽章，只有存在壞檔時出現。
- 搜尋框在分頁下方，左側放大鏡圖示，`0.8125rem` 字級。
- 清單列為 `<button>`，高度由 `--row-h` 控制，選取日期使用強調色；收藏列以 `--favourite-bg` 底色與 `--favourite-edge` 左/右邊條標示，hover 變 `--favourite-bg-hover`。
- 月份分隔列使用 `--month-h`，中央顯示本地化月份與細分隔線。

### 編輯區

- **標頭**：日期導覽（上一天／日期膠囊／下一天）位於左側；右側依狀態出現「唯讀 · 點右上角解鎖編輯」文字、解鎖編輯、收藏、刪除。日期膠囊點擊開啟全螢幕月曆。
- **歷史上的今天**：`<details>` 區塊，摘要可折疊，展開狀態存 `localStorage`；卡片只顯示日期／標題／收藏狀態，不新增解密內容。
- **標題與內文**：標題為無邊框輸入（`1.375rem`）；內文以 `--mono`、`0.9375rem`、行高 `1.75` 呈現，限制 `--measure`。唯讀狀態下內文不可編輯但仍可選取複製（`opacity: 0.82`）。
- **狀態列**：儲存狀態文字為 muted，儲存成功短暫轉為 `--accent`；字數使用 tabular-nums。
- **圖片相簿**：位於內文與頁尾之間，標題列右側放「新增／貼上」類動作；縮圖 `4.5rem` 方形（手機 `4rem`）、`--radius`、object-fit cover，hover／觸控顯示排序與刪除控制；拖曳排序使用 FLIP 動畫；點縮圖開 lightbox。
- **頁尾**：左側字數與儲存路徑（`--mono`, muted），右側字級控制與設定／鎖定按鈕；空間不足時允許換行。

### 對話框與 Overlay

- 所有 modal 共用 `.modal-overlay`（`--overlay` 遮罩）與 `.modal`（`35rem` 寬、`--panel`、`--radius-lg`、`--shadow-modal`）。
- 結構固定為 `.modal-head` / `.modal-body` / `.modal-foot`，以 1px `--border` 分隔；body 可捲動且 `overscroll-behavior: contain`。
- 關閉鈕為右上圖示按鈕；開啟時使用共用 focus trap，關閉後焦點回到觸發元素（月曆回到日期膠囊）。
- 關閉時產生 140ms 的 inert 殘影淡出（`.overlay-exit`）；**回復短語與設定表單例外**：不複製單字、清空敏感欄位，鎖定時直接停用殘影。
- **全螢幕月曆**：6×7 格線填滿面板，有日記的日期在數字下方顯示強調色小點；標題下顯示「月份 · 寫了 N 天」；年／月雙層箭頭、點月份標籤回首選月份、「今天」鈕；方向鍵移動、`PageUp` / `PageDown` 換月、`Esc` 關閉。
- **設定頁**：分區使用可收合 `.settings-section`；手機版預設全部收合、桌面版展開；危險動作以 `.btn-danger` 標示；進度條由後端事件驅動。
- **回復短語**：12 個編號單字在不可選取、不可複製的格子中只顯示一次；確認步驟在獨立視窗要求輸入三個指定位置的單字，搭配 BIP39 前綴建議磁磚。
- **統計**：頂部四張摘要卡（小圖示 + 數字 + 標籤），下方月度長條圖與星期分佈；每根 bar 有 `role="img"` 與 aria-label。
- **備份與匯入**：兩階段流程——先掃描／驗證並顯示分類摘要與失敗原因，使用者確認後才執行；執行中顯示進度文字與進度條。

## 狀態與回饋

| 狀態 | 視覺與行為 |
| --- | --- |
| 儲存中／已儲存 | 狀態文字切換，成功以 `--accent` 顯示並輕微上浮淡入 180ms；不阻斷輸入 |
| 唯讀日記 | 內文不可編輯，標頭顯示唯讀提示與「解鎖編輯」主要動作；`readOnlyEntry` 與 `lockedDate` 分開 |
| 損壞日記 | 標頭下方顯示 `.broken-banner`（danger 色調），提供匯出與刪除；不允許儲存覆蓋 |
| 錯誤 | 解鎖、匯入、設定錯誤訊息皆為 `role="alert"` 並使用 `--danger` |
| 進度 | 匯入與圖片重新編碼顯示 `role="progressbar"` 與 `{done}/{total}` 文字 |
| 空狀態 | 搜尋無結果、統計無資料、無圖片皆顯示簡短置中文字，不使用插畫 |
| 鎖定 | 鎖定畫面覆蓋 App（z-index 10）；清單、標題、搜尋摘要與後端索引一併清除 |

## 動效

- **時長與曲線**：微互動 `120–180ms`、`ease-out`；overlay 進場 `120ms`；離開 `140ms ease-in`；
  手機層切換與側邊欄收合 `180–200ms cubic-bezier(0.2, 0.7, 0.2, 1)`；解鎖轉場鎖定層 `260ms`、App 進場 `300ms`。
- **只動 `opacity` 與 `transform`**：避免觸發排版；解鎖成功時鎖定層縮小淡出、App 由下往上淡入，首次掃描同時在底層進行。
- **有目的的微互動**：收藏星號彈跳、清單篩選淡入、新附件縮圖進場、拖曳排序位移、主題切換 180ms 顏色過渡。
- **不該動畫的地方**：虛擬清單捲動、月份分隔、年份列、內文輸入與每次自動儲存。
- **減少動態**：`prefers-reduced-motion: reduce` 時全部跳過；JS 的 `lib/motion.js` 也直接略過殘影與計時。

## 無障礙基準

- 目標 **WCAG 2.2 AA**（詳見 [docs/accessibility.md](docs/accessibility.md)）：
  主要文字與 placeholder 達 4.5:1，表單與圖示按鈕邊界使用 `--border-strong` 達 3:1。
- 焦點環僅在鍵盤操作時出現，由 `input-modality.js` 寫入 `data-input-modality`；所有 modal 與獨立確認視窗使用 `focus-trap.js`。
- 互動元素使用語意標籤（列為 `<button>`、分頁為 `aria-pressed` toggle、圖片燈箱與 dialog 有 `role="dialog"`），圖示按鈕提供 `aria-label`（隨語系更新）。
- 觸控目標在 `pointer: coarse` 下放大至 44px 級距；狀態文字在 320px 以視覺隱藏而非 `display: none`，保留 `aria-live` 宣告。
- 所有動畫尊重 `prefers-reduced-motion`。

## 多語系

- 支援繁體中文與英文；靜態文字以 `data-i18n`（含 `-title`、`-placeholder`、`-aria-label`）標記，動態文字透過 `t(key, params)`。
- 兩份字典鍵必須一致，缺鍵回退到另一語言再回退鍵名；新增語言只需在 `src/i18n.js` 加字典與 locale 代碼。
- 切換語言會同步更新 `<html lang>`，並重繪日期膠囊、月曆、清單與匯入預覽。

## 主題

- 三態循環：跟隨系統 → 淺色 → 深色；由 `<html data-theme="light|dark">` 驅動，而非只靠 media query，這樣使用者選的淺色能覆蓋系統深色偏好。
- 首次繪製前由 `initTheme()` 套用，避免閃光；偏好存於 `localStorage`（`fly-diary:theme`），沒有偏好時跟隨系統。
- 兩主題各自宣告 `color-scheme`，原生捲軸、輸入框與 `<details>` 箭頭跟著換色。

## 實作對應與修改指引

| 範圍 | 檔案 |
| --- | --- |
| 色彩、字體、間距、度量、深色主題 | `src/styles/tokens.css` |
| 根字級縮放、焦點、共用 primitive、App shell | `src/styles/base.css` |
| 元件樣式 | `src/styles/` 各 partial，由 `src/styles.css` 依 cascade 順序 `@import` |
| 響應式與觸控 | `src/styles/responsive.css` |
| 靜態 DOM 與 inline SVG | `src/index.html` |
| 動態 SVG 圖示 | `src/icons.js` |
| 語系、日期格式 | `src/i18n.js` |
| 動效工具 | `src/lib/motion.js` |
| 互動綁定與狀態 | `src/main.js`、`src/wiring.js` 與各 dialog 模組 |

**修改時的三條硬規則：**

1. 新樣式一律使用 `tokens.css` 的變數與 `rem`，不要新增硬編碼色值或像素尺寸；需要新 token 時先加在 `tokens.css`，同步補深色主題。
2. 不要引入前端框架、CSS 預處理器或打包步驟；`src/styles.css` 的 `@import` 順序就是 cascade 順序。
3. 任何 UI 變更都要跑 `./test.sh --no-cov`，並確認 `tests/styles.test.js`、`tests/a11y.test.js` 與 `tests/docs-links.test.js` 仍通過。
