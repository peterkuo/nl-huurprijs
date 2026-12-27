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
