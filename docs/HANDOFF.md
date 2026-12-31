# nl-huurprijs 接手紀錄

## 專案定位與地區標記
- **產品名稱**：NL WWS Rent Points Check（中文：荷蘭 WWS 租屋打分制上限自檢）
- **Slug / Repo**：`nl-huurprijs` / `peterkuo/nl-huurprijs`（預定公開網址：`https://peterkuo.github.io/nl-huurprijs/`）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`NL`**（Netherlands；公開清單 `webApps` 投遞標記 `data-region="NL"`）。
- **語系政策**：Beta 期產品內文 UI 支援 `nl` + `en`（不支援的首選語系自動回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附荷蘭地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。

## 雙導流與核心功能
- **作品主頁連結（`id="moreApps"`）**：僅置於「？」說明彈窗底部（`#feedback` 旁），指向 `https://peterkuo.github.io/webApps/`（`target="_blank" rel="noopener noreferrer"`），不放主頁；已列入 `offline.html`、`tools/verify.mjs` 與 `tools/history.mjs` 精確白名單。
- **分享按鈕（`id="share"`）**：依 R053 放於主頁結果高動機處，支援 `navigator.share`（含 `AbortError` 保護）與剪貼簿／`execCommand` 降級複製。
- **WWS 核心運算（`calc.js`）**：支援 2026（預設）與 2025 雙年度指標切換（位於「？」彈窗），計算面積、WOZ 雙因子公式、33% WOZ-cap、能源標籤 `A++++`～`G`（公寓 vs 獨棟）、廚衛與戶外空間，並依 `≤143`（社會宅）／`144–186`（中價上限）／`≥187`（自由市場）分類與對比實際詢問租金。

## 預覽編號與離線單檔
- 執行 `node tools/icons.mjs` 產生圖示、`node tools/prepare-preview.mjs` 確認 `v001` 並建置零 CDN 單檔 `offline.html`。
- `offline.html` 僅保留 `#moreApps` 與 `#feedback` 兩組精確白名單外部連結，並內嵌完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs nl-huurprijs --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs nl-huurprijs
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **本機狀態**：已完成獨立 `git init -b main` 與乾淨本機提交（`v001 · Beta`），已登記 Local `catalog.mjs` 清單。
- **待辦交接**：**待 GH 發布員統一建倉（`peterkuo/nl-huurprijs`）、推送 `origin/main`、啟用 GitHub Pages（`main` `/` 根目錄）與投遞 `directory-queue`（帶 `data-region="NL"` 與 `Beta` 標籤）**。本開發對話依產線單線解耦規定未執行 `gh repo create` / `git push`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 `icons/app-180.png`、`192.png`、`512.png`）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出零 CDN 單檔 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 2025/2026 常數、143/186 邊界、33% WOZ-cap、能源標籤 `A++++`～`G`、`(A)` 類 `nl`+`en` 語系回退、18 語系 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs nl-huurprijs --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs nl-huurprijs`（於 `concurrency-gate` 槽位保護下執行並立即釋放槽位）：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、`nl`/`en` 切換、能源標籤與年度切換、Reset+Undo、`?` 彈窗 `#moreApps` 位置、離線 `file://offline.html`）：ALL PASS（0 溢位、0 遮擋、手機按鈕全數 ≥ 44×44px）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 模型依據：荷蘭 *Wet betaalbare huur*、*Huurcommissie* 與 *Volkshuisvesting Nederland* 公開常數：
  - **2026**：社會宅上限（143 分）`€932.93`、中價租上限／自由化門檻（186 分）`€1,228.07`；WOZ（peildatum 1 jan 2025）因子 `€16,954` + `€268/m²`，最低 WOZ `€85,806`。
  - **2025**：社會宅上限（143 分）`€900.07`、中價租上限（186 分）`€1,184.82`；WOZ（peildatum 1 jan 2024）因子 `€15,329` + `€242/m²`，最低 WOZ `€77,584`。
  - **33% WOZ-cap**：當未封頂總分達 `≥187` 且 WOZ 分數佔比超過 1/3 時自動觸發封頂。

## 已知限制與下一步
- 簡化廚衛與戶外空間為分級選項（基本／標準／現代／豪華），未逐條展開如流理台公分數或單一設備明細；正式裁定須以 Huurcommissie 官方 Huurprijscheck 為準。
- 轉正（移除 `Beta` 標記）前須補齊全 18 語系 UI（依 `languages.md` (A) 類正式版要求）並通過 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T21:09:36.725Z
- **GitHub 儲存庫**：https://github.com/peterkuo/nl-huurprijs（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/nl-huurprijs/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs nl-huurprijs --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。

- 2026-12-29 v003 本機候選 NL-HUURPRIJS-P1-001。依原數值欄有效範圍與原步距對齊滑桿，驗原例、端點、相鄰、反向、恢復與離線。未提交、未發布，待獨立複驗。

- 2026-12-29 v003 本機候選修正 NL-HUURPRIJS-P2-001 保留既有 0.50 歐元容差判定，標出精確差額及容差。。原例、恢復、離線與工具檢查見 T3 wave5 回條。未提交、未發布，待獨立複驗。

- T3 wave5 lint warnings · v003，本機增量，處理既有靜態警告。網頁、離線與工具證據見 phase6/wave5/T3/lint-fix/nl-huurprijs/warnings.json。未提交或發布，待獨立複驗。

- 本機發布預檢（沿用原候選版本）：從說明窗切換語言後關閉，核對語系與原版面測項。僅工具調整，未提交、未發布。證據見 phase6/wave5/T3/lint-fix/preflight/nl-huurprijs/。

## A 軌 `calculator-kit` 同位取代紀錄（2027-01-01 · v003）

- **基底保護**：完整承接既有未提交 `v003` 修正（`NL-HUURPRIJS-P1-001` 滑桿錨點對齊、`NL-HUURPRIJS-P2-001` `€0.50` 容差顯示、`data-region="NL"`、`#lawReview` 黃條、`#language` 移入 `dialog`），未回退任何既有功能。
- **Parity Matrix 摘要（零功能閹割）**：
  - `preserved`：2025/2026 雙年度切換（`nl-wws-2025` / `nl-wws-2026`）、公寓/獨棟能源標籤 `A++++`～`G`、面積/WOZ/33% WOZ-cap、廚衛戶外三組分級、143/186 邊界、`€0.50` 容差警示、`nl`+`en` 介面與 18 語系 `directory-names.json`、雙導流白名單、`#lawReview`（維持 `reviewDue: "2027-01-01"`，不因換代順延）、`calc.js` 全數舊匯出介面。
  - `corrected`：舊版 `interpolateMaxRent` IEEE-754 浮點誤差導致 2026 年 8 個 `.5` 分邊界點（`3, 7, 13, 15, 23, 39, 42, 50` 分）各少算 `€0.01`；換用 `calculator-kit` 精確 BigInt 有理數 DAG 後已全數依 `HALF_UP` 修正（已納入 `tools/oracles/index.json` 與 `tools/verify.mjs` 回歸）。
  - `improved`：狀態儲存升級為 `CalculatorKit.createRevisionSafeStorage`（保留 `nl-huurprijs.state.v1` 為 `legacyKey` 並鏡像寫回，`v2Key: nl-huurprijs.state.v2`，支援非破壞遷移與雙向回退演練＋跨分頁衝突防護）；手機 `390×844` `.action-row` 改為 `Share` 滿寬＋`Copy breakdown / Reset` 單行齊高 `44px`，`<header>` 高度由 `97px` 壓至 `44px`。
- **產出檔案**：`calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/{descriptor.json,calculator-kit.lock.json,calc-kit.css,runtime/*}`、`tools/oracles/index.json`（14 組獨立 Oracle）、`tools/batch-profile.json`、`tools/batch-probes.mjs`（7 項 R230 探針）；`sw.js` 已納入 precache、`offline.html` 已重建（`v003`）。
- **驗收結果（全綠）**：
  - `node tools/check-law-spec.mjs nl-huurprijs --require-r0-verified`：PASS（`R0-VERIFIED`，2 來源、5 獨立抽查）
  - 三方對拍（舊引擎 × 新引擎 × 獨立 Oracle，`2,000` 組＋`8,000` 次不變量＋變形測試＋雙向回退演練＋6 項突變測試）：`1996` 一致、`4` 筆 `legacyBugsFixed`、`0` 回退、`0` 未決差異、`6/6` 突變攔截、回退演練 PASS
  - `node --test tools/verify.mjs`：**23/23 PASS**
  - `node tools/verify-calc-app.mjs nl-huurprijs --require-law-spec --smoke`：`ok: true`（14 Oracles、7 R230 probes、`stability-lint --strict` 0 error / 0 warn / 1 info、`stability-smoke` 8/8 gates）
  - Chrome 實機雙端截圖自評（評審團 2.1）：**94 / 100**（0 P0 / 0 P1；桌機 `1280×800` `headerH=44`、`#lawReview` 因 `2027-01-01` 正確顯示；手機 `390×844` `headerH=44`、`34/34` 按鈕 ≥44×44px、零溢位；`file://offline.html` 載入與運算正常；瀏覽器端 `v1→v2` 遷移驗證 `_v1MirrorState: "synchronized"`）
- **待後續法規覆核事項（已另投遞 `audit.mjs submit` 提案）**：
  - `LAW_META.reviewDue` 為 `2027-01-01`（今日已亮黃條）；舊模型 2026 中間內插錨點 `[40, 228.20]` 與官方 2026 最小 40 分基準 `€250.26` 有差異，依 SOP 第 5 步本次僅做同參數同位取代，留待法規覆核線獨立更新 2026 完整內插表與 2027 跨年參數。
- **評審團 2.1 分數**：94 / 100（價值 95 / 視覺 93 / 雙端 94 / 合規 95 / 互動與 R203 92，0 P0/P1）。
