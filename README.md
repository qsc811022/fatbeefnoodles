# 肥滋滋牛肉麵專門店｜Fat Beef Noodles（非官方作品展示）

> **非官方聲明**：本網站為個人前端學習作品，非店家官方網站；與店家無隸屬或授權關係，未提供訂位、訂餐與付款服務。價格為外送平台參考價，非門市售價。

以台北市北投區「肥滋滋牛肉麵專門店」的公開資料為案例，用 HTML / CSS / 原生 JavaScript 製作的靜態多頁網站，部署於 GitHub Pages。規格見 [spec.md](spec.md)。

- 部署網址：`https://<owner>.github.io/fat-beef-noodles/`（**尚未部署**，請在部署後替換為實際網址）
- 資料查閱日期：2026-12-15

## 功能

| 功能 | 狀態 |
| --- | --- |
| 首頁（Hero、精選餐點、特色摘要、公告、門市摘要） | ✅ P0 |
| 響應式導覽（手機收合、Esc、切換至桌面自動收合） | ✅ P0 |
| 電子菜單：43 筆資料、8 分類、搜尋（NFKC 正規化）、價格排序、詳情 dialog | ✅ P0 |
| 門市資訊：地址、公開電話（可複製）、時段來源差異、外部地圖連結 | ✅ P0 |
| 資料來源、資料限制、素材授權、404 | ✅ P0 |
| 載入中／錯誤／重試／逾時（10 秒）／無結果狀態 | ✅ P0 |
| 餐點預算試算（展示，僅記憶體） | ✅ P1 |
| 公告資料模組（無資料時顯示「未取得公告」） | ✅ P1 |
| 列印樣式（print.css） | ⚠ 基本樣式，未完整驗收 |
| 英文介面（P2） | ❌ 未實作 |

**刻意不做**：下單、訂位、付款、表單、追蹤、Cookie、localStorage、外部字型/CDN、嵌入地圖。

## 本機預覽

需要 HTTP server（ES modules 與 fetch 不能用 `file://`）。在 repo 根目錄執行：

```bash
python -m http.server 8000
```

開啟 <http://localhost:8000/>。也可用 VS Code Live Server。Python 只是本機工具，網站本身沒有任何建置流程或相依套件。

## 測試

開啟 <http://localhost:8000/tests/index.html>，頁面會執行原生 JS 測試（無套件），涵蓋：

- T03 資料筆數／分類／唯一 ID／schema；種子價格與規格比對
- T04–T07 搜尋、分類 AND、正規化、排序與未知價
- T08 無效資料、逾時、schema 失敗
- T09 缺圖與圖片載入失敗的占位圖
- T10–T11 營業時間衝突、無公告／社群
- T12–T13 預算試算與邊界
- T18 HTML 注入以純文字呈現
- 外部連結 https 白名單

其餘項目（跨瀏覽器、螢幕閱讀器、Lighthouse、實際 GitHub Pages URL）需人工驗收，見 spec.md 第 13 節。

## 目錄

```
index.html / menu.html / about.html / location.html / sources.html / 404.html
assets/css/   tokens, base, components, pages, print
assets/js/    main（導覽、回到頂部、頁面分派）
              data-loader（同源 fetch、逾時、錯誤 UI）
              menu-utils（純函式：filterItems / sortItems / validateMenu…）
              menu（菜單頁、首頁精選）、calculator（試算）
              store（門市）、sources（來源）、news（公告）、dom（安全 DOM 工具）
assets/images/ 原創 SVG
data/         menu.json / store.json / sources.json / news.json
tests/        原生 JS 測試頁
```

## 更新資料

所有資料都在 `data/`，修改後不需要動到版面程式碼。

### 菜單（data/menu.json）

1. 人工查核來源頁面（不做自動爬取）。
2. 修改或新增 `items`，欄位規則：
   - `id`：小寫英數與連字號，**唯一且不要改動既有 id**
   - `categoryId`：必須存在於 `categories`
   - `price` / `inStorePrice`：非負整數或 `null`（**未確認不可填 0**）
   - `priceType`：`delivery_reference`（外送參考價）/ `in_store` / `unknown`
   - `sourceId`：必須存在於 `data/sources.json`
   - `checkedAt`：`YYYY-MM-DD`
   - `image`：`assets/images/...` 相對路徑或 `null`（需先在 ASSET-LICENSES.md 登記授權）
   - `availability`：`unknown` / `listed` / `unlisted`
   - `allergens`：未確認時保持 `null`
   - `featured: true` 的項目會出現在首頁（最多 3 項，依 `sortOrder`）
3. 更新最上層與項目的 `checkedAt`。
4. 開啟測試頁確認通過。注意：T03 會檢查 43 筆種子資料與價格總和，若菜單正式異動請同步更新測試預期值。

資料驗證失敗時，網站會顯示錯誤而非部分資料，避免呈現錯誤資訊。

### 門市（data/store.json）

- `hoursReferences`：各來源記載的時段，用來顯示差異。
- `weeklyHours`：**僅在取得店家確認後**填入，格式 `{ "mon": [["11:30","14:00"],["17:00","20:30"]], ... }`，同時設 `verifiedByOwner: true`。目前頁面仍不顯示「營業中」。
- `social`：只填經確認的 https 網址，且網域須在 `assets/js/dom.js` 的 `EXTERNAL_HOST_ALLOWLIST` 中；`null` 會隱藏連結。

### 來源（data/sources.json）與公告（data/news.json）

- 每筆來源需有 `id, title, url, checkedAt, notes`；`url` 為 https 或 `null`。**S1–S3 原始網址目前為 `null`，待人工補上。** 新網域需加入白名單才會顯示為連結。
- 公告 `items` 每筆需 `title, date, body, sourceId`；沒有公告就保持空陣列，網站會顯示「未取得公告」。

## 部署到 GitHub Pages

1. 部署前把 `404.html` 中的 `OWNER` 換成實際 GitHub 帳號（兩個連結）。只改網址不影響 CSP 雜湊；若修改 `<style>` 內容，需重新計算 CSP 的 `sha256`。
2. 建立公開 repo `fat-beef-noodles`，推送：

   ```bash
   git init
   git add .
   git commit -m "Build Fat Beef Noodles educational website"
   git branch -M main
   git remote add origin https://github.com/<owner>/fat-beef-noodles.git
   git push -u origin main
   ```

3. Repository → Settings → Pages → Deploy from a branch → `main` / `(root)` → Save。
4. 開啟 `https://<owner>.github.io/fat-beef-noodles/`，啟用 Enforce HTTPS，逐頁直接進入與重新整理，並測試不存在的深層路徑會顯示 404 且連結可回首頁。
5. 更新 README 頂部的部署網址。
6. 出錯時以 `git revert` 回到可用版本，不要強制推送。

## 限制與待確認事項

- 價格為 S1 外送平台參考價（2026-12-15），非門市價；門市價未取得。
- 晚間開店時間來源不一（17:00／17:30）；公休日未確認。
- 公開電話（S2）待店主確認。
- 官方網站／社群、店主、成立年份、付款方式、座位、停車、訂位皆未確認。
- 菜單英文名稱、關鍵字與簡述為本專案撰寫的輔助文字，非官方翻譯。
- S1–S3 來源原始網址未記錄於規格書，`sources.json` 暫為 `null`。
- 價格格式依規格使用 `Intl.NumberFormat('zh-TW', { currency: 'TWD' })`，在 zh-TW 地區設定下顯示為 `$`；頁面以「新台幣」文字補充說明。
- GitHub Pages 不支援自訂 HTTP header，meta CSP 並非完整 header 政策。
- 依 GitHub Pages 條款（S4），本站僅作教育與作品展示。若取得店主同意要實際營運，需另行評估商業代管、隱私與交易法規，不可直接改為商業站。

## 授權

程式碼授權尚未指定；店名、菜色名稱及第三方資料不在任何程式碼授權範圍內。素材紀錄見 [ASSET-LICENSES.md](ASSET-LICENSES.md)。
