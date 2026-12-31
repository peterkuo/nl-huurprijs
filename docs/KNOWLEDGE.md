# nl-huurprijs 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `nl-huurprijs` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓在荷蘭租屋或看房的房客與房東，能在手機上 1 秒看懂 **Wet betaalbare huur（WWS 打分制）** 的分數落點（社會宅 `≤143`／中價管制 `144–186`／自由市場 `≥187`）與法定基本月租上限，並直接對比實際開價是否超收。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`NL`)**：僅針對荷蘭（Netherlands / `NL`）WWS 租屋法規設計，公開清單標記 `data-region="NL"`。
- **語系規則**：Beta 期產品內文 UI 維護 `nl`（荷蘭文）＋ `en`（英文），其餘首選語系依 `languages.md` 回退 `en`；公開清單 `tools/directory-names.json` 維持全 18 語系；轉正前補齊全 18 語系 UI。
- **雙導流與品味底線**：`#moreApps` 僅放「？」彈窗底部、`#share` 放主頁結果高動機處；100% 本機試算、零上傳、零外部 CDN、無廉價 emoji 主圖示、數字 `tabular-nums`，並附「僅供本機試算參考，非正式法律／稅務／財務意見」免責聲明。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Wet betaalbare huur WWS points estimator (area, WOZ value, energy label A++++ to G, kitchen/bath) classifying Social / Mid-rent (<=186 pts) / Free sector max rent」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜WOZ-cap 33% 門檻與雙年度切換｜荷蘭大城市房價高，若不設限會導致小公寓僅靠高 WOZ 就衝破 187 分進入無上限自由市場。Wet betaalbare huur 規定當總分 `≥187` 且 WOZ 分數佔總分超過 1/3 時，WOZ 分數封頂為非 WOZ 分數的一半（即佔總分 33.3%）。將「2026 / 2025 年度切換」收進「？」彈窗，保持主頁 80/20 極簡不擁擠。
- `2026-12-27`｜離線單檔與雙白名單｜`tools/offline.mjs` 與 `tools/history.mjs` 嚴格檢查不可含未授權外部連結與不安全的 `localStorage` 用法，僅精確放行 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）。
- `2027-01-01`｜同位取代與法規覆核分離｜`nl-huurprijs` 已升級為 `calculator-kit` 單一 BigInt 有理數 DAG 引擎（`calc.js` 為薄轉接器），保留 `reviewDue: "2027-01-01"` 不順延（今日 `#lawReview` 正確亮黃條）；實查發現舊模型 2026 中間內插錨點 `[40, 228.20]` 與官方 2026 年 40 分基準 `€250.26` 存在差異，本次依 SOP 第 5 步保持同參數保真並投遞 `audit.mjs` 待法規覆核線獨立處理。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜廚衛與戶外空間採 80/20 分級膠囊｜正式 Huurprijscheck 有數十條細項（如流理台長度、磁磚高度、加熱毛巾架），主畫面改採「基本／標準／現代／豪華」分級，確保首屏 1 秒可用並於免責區說明簡化前提。
- `2027-01-01`｜`calculator-kit` 雙鍵無損儲存遷移｜透過 `CalculatorKit.createRevisionSafeStorage` 以 `nl-huurprijs.state.v1` 為 `legacyKey` 並同步鏡像至 `nl-huurprijs.state.v2`，確保升級不失資料且回退 v1 後再編輯重升亦無損。
- `2027-01-01`｜舊版浮點 `.5` 分邊界修正與踩坑｜三方對拍抓出 2026 年 8 個 `.5` 分點（`3, 7, 13, 15, 23, 39, 42, 50`）在舊 `interpolateMaxRent` 因 IEEE-754 浮點誤差各少算 `€0.01`，改由 BigInt DAG 精確 `HALF_UP` 根治；另踩坑 JS 變數命名 `const src =` 會誤觸 `offline.html` 靜態正規表達式 `/(?:href|src)\s*=/i`，須改名 `input`/`source`。

### 🚫 故意不做／已否決方案
- 不試圖複製 Huurcommissie 全套 50+ 細項逐題精算表（避免手機表單過長違反 80/20 原則），改用核心權重（面積、WOZ、能源標籤 A++++~G、廚衛戶外）搭配明確免責聲明。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
