肥滋滋牛肉麵專門店｜Fat Beef Noodles Website
專案規格書（SPEC）｜版本 1.0.0｜2026-12-15
Repository：fat-beef-noodles
技術：HTML5 / CSS3 / Vanilla JavaScript｜部署：GitHub Pages
定位：非官方、非營利的個人前端作品展示；未取得店家委託或素材授權。

1. 專案背景與目標
以台北市北投區實際存在的「肥滋滋牛肉麵專門店 Fat Beef Noodles」為案例，設計一個具備品牌質感、行動裝置友善、電子菜單及門市資訊的餐飲展示網站。所有內容以公開資料為基礎，沒有資料的地方不得由開發者或 AI 自行捏造。
1.1 核心目標
- 建立具辨識度的台灣在地餐飲網站，避免通用企業模板風格。
- 讓訪客能迅速找到菜單、參考價格、門市地址、公開電話及資料來源。
- 提供分類、搜尋、價格排序、餐點詳情及預算試算等純前端互動。
- 建立易於維護的資料結構，更新餐點不需要修改版面邏輯。
- 透過 GitHub Pages 免費展示開發成果，不需要後端、會員、資料庫或建置流程。
1.2 專案邊界（MUST）
GitHub Pages 主要用於個人或組織專案展示，不得用作經營線上商業或以促成商業交易為主的免費代管服務。此版本必須維持教育與作品展示用途，不作為店家的正式營運網站。
- 不得建立真實下單、訂位、付款、訂單傳送、外送結帳或 POS 整合。
- 不得蒐集姓名、電話、Email、地址、定位、使用者行為或其他訪客資料；不使用追蹤碼、分析工具、表單服務、Cookie 或瀏覽器持久化儲存。
- 試算只在當前頁面記憶體進行，不產生訂單、不傳送資料，重新整理即重置。
- 首屏及頁尾須明顯呈現「非官方網站・個人學習與作品展示，與店家無隸屬或授權關係」。
- 不以「官方網站」「立即下單」「訂餐成功」等文字誤導訪客。外部菜單及地圖僅作資料參考，不設交易導流或轉換追蹤。
- 如日後取得店主同意並要實際營運，須另行評估商業代管、隱私、交易及法規需求；不得直接把本展示版改成 GitHub Pages 商業站。
2. 店家資料與可信度
查閱日期：2026-12-15（表示查閱公開網頁日期，不代表店家當日確認）。
欄位	值	資料狀態
中文名稱	肥滋滋牛肉麵專門店	S1、S2
英文名稱	Fat Beef Noodles	S2
地址	台北市北投區振華街6號	S1、S2 一致
電話	0903-830-288	S2 公開店家資訊，待店主確認
午間時段	11:30–14:00	S1、S2 一致，非即時
晚間時段	17:00–20:30（S1）；17:30–20:30（S2）	來源不同，不得擅自定案
公休日	未確認	不得自行推定每日開店
門市價目	未取得	不可使用外送價格冒充門市價
外送平台	Uber Eats 有公開餐點資料	S1；僅供參考
官方網站、LINE、FB、IG	未確認	隱藏連結，不使用假帳號
店主、成立年份、付款方式、座位數、停車、訂位	未確認	不發布肯定敘述
品牌 Logo、實拍照片、插畫	未取得授權	以自製中性插畫或有權使用素材替代
2.1 可引用的餐點特色
2025 年第三方食記（S3）曾描述店家的長時間熬湯、厚切炙燒牛肉，以及當時的限量供應方式。網站若呈現，須寫明是歷史報導，不能將六小時熬煮、每日百碗等說法當作現行營業承諾。公開平台有紅燒麵、乾拌麵、飯類、湯品及小菜。不要複製平台的長篇產品文案、食記文章、顧客評論或照片。
3. 使用情境與需求優先級
P0：第一版必須完成；P1：第一版完成後擴充；P2：選配。所有 P1/P2 也受第 1.2 節限制。
ID	功能	優先級	驗收重點
FR-01	品牌首頁	P0	首屏、餐點特色、推薦菜色、免責資訊完整
FR-02	響應式導覽	P0	手機展開、收合、鍵盤操作正常
FR-03	電子菜單	P0	全部種子資料、分類、名稱搜尋及參考價
FR-04	菜單詳情	P0	餐點名、類別、價源、缺圖替代及非官方提示
FR-05	品牌與食材介紹	P0	來源清楚、歷史資訊與設計文案分開
FR-06	門市資訊	P0	地址、公開電話、時段差異、地圖參考
FR-07	資料來源與聲明	P0	明確呈現查閱日期、資料限制及非官方身分
FR-08	錯誤與空狀態	P0	載入失敗、找不到餐點、404 可復原
FR-09	預算試算	P1	只在頁面記憶體計算，不涉及真實交易
FR-10	公開公告展示	P1	無資料即顯示未取得公告，不生成假促銷
FR-11	英文介面	P2	完整翻譯，未翻譯資訊仍有可理解提示
FR-12	列印電子菜單	P2	印出價格來源、免責及日期
4. 網站資訊架構
採用多頁靜態網站（MPA），所有 HTML 頁面放在 repo 根目錄，避免 SPA 路由與 GitHub Pages 404 衝突。導覽共用：首頁、電子菜單、餐點特色、門市資訊、資料來源。
頁面	路徑	主要內容
首頁	index.html	Hero、推薦餐點、品牌設計概念、門市摘要
菜單	menu.html	搜尋、分類、排序、詳情、選配預算試算
餐點特色	about.html	歷史報導摘要、食材特色、原創設計說明
門市資訊	location.html	地址、公開電話、參考時段、地圖連結
資料來源	sources.html	資料出處、使用限制、素材聲明、更新日期
404	404.html	非官方標示、回首頁與菜單的路徑
5. UI/UX 與視覺規格
5.1 設計方向
台灣巷弄餐飲 × 現代日式編輯風格。暖色、紙張質感、原創線條插畫、清楚的排版與留白，營造親切感。以下色彩及文案皆為本作品設計提案，不聲稱是店家的官方識別。禁止使用未授權商標圖、插畫、照片、外送平台 Logo 或直接熱連結其圖檔。
:root {
  --brand: #A5242C;
  --brand-dark: #7B1920;
  --ink: #30201A;
  --paper: #FFF8ED;
  --surface: #FFFFFF;
  --accent: #B88A45;
  --muted: #6D5A50;
  --line: #E4D5C5;
  --radius: 12px;
  --max-width: 1200px;
  --space: 8px;
  --font-body: system-ui, -apple-system, "Noto Sans TC", "Microsoft JhengHei", sans-serif;
}
- 使用本機系統字體；若加入字型，必須自託管並記錄授權，不向外部 CDN 發送請求。
- 正文最小 16px，行高 1.6；Hero 標題可使用 clamp(2rem, 5vw, 4rem)。
- 一般文字對比至少 4.5:1，大字至少 3:1；金色只用裝飾或經對比測試的背景。
- 按鈕與互動目標建議至少 44×44 CSS px；焦點明顯可見。
- 版面：手機 1 欄（<600px）、平板 2 欄（600–1023px）、桌面菜單 3 欄（>=1024px）；320px 不得橫向溢出。
- 動畫限制為 150–250ms 的透明度/位移，遵守 prefers-reduced-motion，不可自動輪播或阻礙操作。
5.2 首頁 Wireframe
┌──────────────────────────────────────────────┐
│ 非官方・個人作品展示（首屏固定可見）            │
│ 肥滋滋牛肉麵   首頁 菜單 特色 門市 資料來源      │
├──────────────────────────────────────────────┤
│ FAT BEEF NOODLES      原創牛肉麵線條插畫        │
│ 北投巷弄，一碗濃郁的日常。                      │
│ [瀏覽電子菜單] [查看門市資訊]                   │
├──────────────────────────────────────────────┤
│ 餐點精選：紅燒牛肉麵｜半筋半肉｜蔥燒乾麵         │
│ 價格標示：外送平台參考價，不代表現場售價         │
├──────────────────────────────────────────────┤
│ 餐點特色（公開報導摘要）                        │
├──────────────────────────────────────────────┤
│ 門市地址｜參考營業時段｜資料來源                │
├──────────────────────────────────────────────┤
│ 非官方聲明｜資料日期｜素材授權｜回到頂部         │
└──────────────────────────────────────────────┘
手機版將 Hero 文字放在插畫之前；導覽按鈕有 aria-expanded、aria-controls；連結點選、Escape 或切換至桌面寬度後應正確收合。導覽列若採 sticky，錨點需使用 scroll-margin-top 防止遮擋。不得使用模仿官方認證的標記。
5.3 建議原創文案
- 主標：北投巷弄，一碗濃郁的日常。
- 副標：以公開餐點資訊為基礎，探索紅燒牛肉麵、蔥燒乾麵與各式家常小菜。
- CTA：瀏覽電子菜單、查看門市資訊。
- 非官方標示：本網站為個人前端學習作品，非店家官方網站；未提供訂位、訂餐與付款服務。
6. 電子菜單需求
6.1 操作規則
- 預設顯示全部分類，依原始 sortOrder 排序；只顯示 featured: true 的項目於首頁，最多三項。
- 分類：人氣套餐、紅燒牛肉麵、乾拌麵、飯類、咖哩飯、牛肉湯、小菜、飲料。
- 搜尋：餐點中文名、英文名、關鍵字；使用 trim()、normalize('NFKC')、小寫比對，與分類條件採 AND。
- 排序：預設、價格由低到高、由高到低；相同價格以 sortOrder 排序；未知價一律置後。
- 篩選以原生按鈕或 select 操作，顯示符合筆數（aria-live="polite"）；無結果提供清除條件按鈕。
- 詳情用原生 <dialog> 或同頁展開區；Esc 可關閉、關閉後焦點返回觸發元件；文字內容使用 textContent。
- 餐點無授權圖片時使用共用原創占位插畫，不生成冒充實物的照片。
- 價格使用 Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD', maximumFractionDigits: 0 })；null 顯示「價格待確認」。所有價格區域須明確顯示外送參考價及資料日期。
- 無肉的牛肉湯麵/牛油乾麵不可標示為素食；過敏原、辣度、肉品產地及可客製化內容未確認即不加標籤。
6.2 初始種子菜單（S1）
下列 43 項為查閱時可見的外送平台菜單名稱與價格（NT$），非實體門市售價，亦不保證現在可購買。不移植平台文案、圖片、評價或促銷。開發者須將下列資料轉成 data/menu.json，分類及價格必須一致；原始頁若日後異動，以人工查核後更新，不做即時爬取。
分類	餐點	外送參考價
人氣套餐	紅燒半筋半肉麵套餐	385
人氣套餐	紅燒牛肉麵套餐	335
人氣套餐	紅燒全牛筋麵套餐	410
人氣套餐	滑蛋牛丼超值套餐	329
人氣套餐	紅燒牛肉湯麵套餐	210
紅燒牛肉麵	紅燒半筋半肉麵	270
紅燒牛肉麵	紅燒牛肉麵	255
紅燒牛肉麵	紅燒全牛筋麵	340
紅燒牛肉麵	紅燒牛肉湯麵	130
乾拌麵	蔥燒牛肉乾麵	255
乾拌麵	蔥燒半筋半肉乾麵	325
乾拌麵	蔥燒牛油乾拌麵	110
飯類	古早味黑金滷肉飯	70
飯類	炭燒雞胸肉滷肉飯	230
飯類	炭燒雞胸肉飯	220
飯類	燒肉丼（牛五花）	250
飯類	極品黑金滷肉飯（含炙燒牛肉）	260
飯類	究極黑金滷肉飯（含炙燒牛肉+牛筋）	290
飯類	滑蛋牛丼（牛五花）	250
咖哩飯	炭燒雞胸肉咖喱飯	260
咖哩飯	燒肉牛咖喱飯（頂級牛五花）	275
咖哩飯	軟嫩黏牙牛筋咖喱飯	255
咖哩飯	只有醬汁的咖喱飯	150
牛肉湯	紅燒牛肉湯	255
牛肉湯	紅燒半筋半肉湯	325
牛肉湯	紅燒全牛筋湯	340
牛肉湯	紅燒牛肉清湯	120
小菜	台式泡菜	65
小菜	涼拌小黃瓜	65
小菜	胡麻花椰菜	65
小菜	胡麻豆腐	55
小菜	招牌滷牛筋	160
小菜	醋溜木耳	65
小菜	滷蘿蔔	65
小菜	焦糖豆干	60
小菜	白飯（關山米）	35
小菜	荷包蛋	25
小菜	皮蛋豆腐	65
小菜	香滷黃金豆腐（2塊）	60
小菜	燙青菜	60
飲料	可口可樂罐裝（330ml）	50
飲料	雪碧罐裝（330ml）	50
飲料	本氣家製豆微糖北海道濃厚豆乳（210ml）	55
6.3 JSON 資料契約
menu.json 範例（其餘 42 項依同一 schema 擴充）：
{
  "schemaVersion": 1,
  "checkedAt": "2026-12-15",
  "currency": "TWD",
  "categories": [
    {"id":"combo","name":"人氣套餐"},
    {"id":"beef-noodles","name":"紅燒牛肉麵"},
    {"id":"dry-noodles","name":"乾拌麵"},
    {"id":"rice","name":"飯類"},
    {"id":"curry","name":"咖哩飯"},
    {"id":"soup","name":"牛肉湯"},
    {"id":"sides","name":"小菜"},
    {"id":"drinks","name":"飲料"}
  ],
  "items": [
    {
      "id": "braised-beef-noodles",
      "categoryId": "beef-noodles",
      "name": "紅燒牛肉麵",
      "nameEn": "Braised Beef Noodles",
      "keywords": ["紅燒", "牛肉", "麵"],
      "description": "紅燒系列餐點。",
      "price": 255,
      "priceType": "delivery_reference",
      "inStorePrice": null,
      "sourceId": "S1",
      "checkedAt": "2026-12-15",
      "image": null,
      "allergens": null,
      "availability": "unknown",
      "featured": true,
      "sortOrder": 7
    }
  ]
}
驗證：id 唯一且穩定，categoryId 必須存在，price/`inStorePrice` 為非負安全整數或 null，sourceId 須對應來源檔，日期為 ISO YYYY-MM-DD，image 為專案內相對路徑或 null，availability 限 unknown/`listed`/`unlisted`（listed 亦不代表即時庫存）。未確認售價不可以 0 代替。遇到無效資料須顯示錯誤，不得猜測或靜默補值。
7. 門市資訊及營業狀態
data/store.json：
{
  "name": "肥滋滋牛肉麵專門店",
  "nameEn": "Fat Beef Noodles",
  "address": "台北市北投區振華街6號",
  "phone": "0903-830-288",
  "phoneSourceId": "S2",
  "timeZone": "Asia/Taipei",
  "verifiedByOwner": false,
  "weeklyHours": null,
  "hoursReferences": [
    {"sourceId":"S1","lunch":["11:30","14:00"],"dinner":["17:00","20:30"]},
    {"sourceId":"S2","lunch":["11:30","14:00"],"dinner":["17:30","20:30"]}
  ],
  "exceptions": [],
  "checkedAt": "2026-12-15",
  "social": {"facebook":null,"instagram":null,"line":null}
}
- 首版顯示午間參考時段與晚間開店時間差異，標示「營業時間待店家確認」，不顯示「營業中」。
- Google Maps 僅使用按下才開啟的外部文字連結：https://www.google.com/maps/search/?api=1&query= + encodeURIComponent(name + ' ' + address)；不嵌入追蹤 iframe，不請求位置權限。
- 公開電話以文字顯示，可複製；不設電話訂單或店家聯絡表單。
- 未來若取得完整且經店家確認的週時段，才可計算「依公告時段推估」狀態（非即時）。使用 Intl.DateTimeFormat 指定 Asia/Taipei；日期例外優先於週時段；區間採 [start,end)；無資料、錯誤或衝突一律 unknown。若無店主同意仍維持展示用途，不製造即時營業保證。
8. 預算試算（P1）
不是購物車或點餐服務。介面命名「餐點預算試算（展示）」；每個項目可加入 1–20 份、加減、移除、全部清空，總份數最多 99。不可加入價格未知項目；若價格資料更新或驗證失敗，重新初始化。狀態只存在 JS 記憶體的 Map<itemId, quantity>。不使用 localStorage、sessionStorage、Cookie、IndexedDB 或伺服器。
- 小計 = 參考單價 × 份數；總額為所有小計相加，不含運費、服務費、折扣。
- 使用整數 TWD，拒絕負數、非整數、NaN 及不合法 ID。
- 空清單顯示 NT$0；清空後回到空狀態；達到上限停用增加按鈕並提示。
- 示例：紅燒牛肉麵 2 份 + 胡麻豆腐 1 份 = 255×2+55 = NT$565。
- 不得出現送出、訂購、結帳、傳送 LINE、產生付款碼、保留餐點或複製訂單等功能。
9. 目錄結構與技術規格
fat-beef-noodles/
├── index.html
├── menu.html
├── about.html
├── location.html
├── sources.html
├── 404.html
├── assets/
│   ├── css/
│   │   ├── tokens.css
│   │   ├── base.css
│   │   ├── components.css
│   │   ├── pages.css
│   │   └── print.css
│   ├── js/
│   │   ├── main.js
│   │   ├── data-loader.js
│   │   ├── menu.js
│   │   ├── menu-utils.js
│   │   ├── calculator.js
│   │   ├── store.js
│   │   └── sources.js
│   └── images/
│       ├── hero-illustration.svg
│       ├── food-placeholder.svg
│       └── favicon.svg
├── data/
│   ├── menu.json
│   ├── store.json
│   ├── sources.json
│   └── news.json
├── tests/
│   ├── index.html
│   └── tests.js
├── .nojekyll
├── robots.txt
├── README.md
├── ASSET-LICENSES.md
├── .gitignore
└── spec.md
- 僅 HTML、CSS、原生 ES2020+ JavaScript；JSON/SVG/Markdown 是靜態資源與文件，非額外框架。
- 禁止 React、Vue、Angular、jQuery、Bootstrap、Tailwind、Node.js runtime、npm 依賴、Vite、PHP、Firebase、資料庫、CDN JS、API key、serverless。
- 使用 <script type="module" src="./assets/js/main.js"></script>；資料請求使用同源 fetch(new URL('../../data/menu.json', import.meta.url))（從 assets/js 模組解析）。
- 頁面連結、CSS、JS、圖檔路徑不得從 /assets 或 /data 起始；CSS 圖片以 CSS 檔位置為基準。
- 通用 loader 需檢查 response.ok、解析及 schema；支援 loading/error/retry；用 AbortController 實現 10 秒逾時，避免永久 loading；不可呼叫第三方 API。
- 404 特別處理：深層不存在路徑的相對網址可能錯誤。部署前在 404 設定實際專案 base URL（https://<owner>.github.io/fat-beef-noodles/），使用完整首頁網址及內嵌最小 CSS；本機 fallback 可用專案根目錄，佈署前替換 owner。
- main.js 處理 nav、回到頂部；menu-utils.js 提供純函式 filterItems、sortItems、validateMenu；calculator.js 提供 calculateTotal 與 UI；store.js 讀取門市資料；sources.js 讀取來源。
- 首頁及門市頁需保留基本靜態文字，使 JavaScript 停用時仍可閱讀名稱、地址、免責及來源；菜單頁 noscript 顯示資料來源與需啟用 JS 的提示。不要在其他頁面重複維護全套菜單。
10. 隱私、安全、無障礙與效能
- 不提交憑證、token、私有聯絡資訊或未授權素材到公開 repo。
- 不使用 innerHTML 注入 JSON、URL 或搜尋字串，改用 createElement / textContent；外部連結使用 https 白名單，另開頁面需 rel="noopener noreferrer"。
- 可在 HTML meta 設 CSP：default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'。404 如採內嵌 CSS，需單獨調整 style-src（優先用雜湊）；不要為全部頁面放寬 CSP。GitHub Pages 不支援自訂 HTTP header，meta CSP 不等同完整 header 政策。
- 設定 <meta name="referrer" content="no-referrer">；無外部字型、分析追蹤或外部圖片自動請求。
- WCAG 2.2 AA 作為設計目標；使用語意 HTML、skip link、單一 h1、合理標題階層、替代文字、鍵盤與焦點測試。搜尋有可見 label，錯誤訊息不是只靠顏色。
- 首頁目標初始資源 <= 500 KB（壓縮傳輸量；測量時清空快取）；若有取得授權的照片，優先 WebP/AVIF，非首屏 loading="lazy"，每張圖指定寬高；Hero 不延遲載入。
- Lighthouse mobile Performance >= 90、Accessibility >= 95 作為優化目標（實測可能因環境波動）；目標 LCP <= 2.5s、CLS <= 0.1；INP <= 200ms 為實際訪客體驗目標，無蒐集訪客資料時不宣稱有現場量測值。
11. SEO 與分享策略
由於尚未取得品牌授權，首版是個人展示，避免競爭店家的官方搜尋結果。所有公開 HTML 使用 <meta name="robots" content="noindex,follow">，robots.txt 不阻擋爬蟲讀取 noindex（GitHub Pages 專案子路徑的 robots.txt 非網域根規則，不能依賴它）。不提交搜尋引擎索引、不建立 Restaurant 商業結構化資料或偽造評論、不製作聲稱官方的 QR Code。
- 每頁仍需有獨立 title、description、lang="zh-Hant-TW"、viewport、favicon、Open Graph 標題（須包含非官方展示）及有效的原創分享圖（無則省略 og:image）。
- 部署網址未確定時不使用假的 canonical 或 sitemap URL；日後如正式受委託，改用合適的代管並重新規劃 Local SEO、sitemap、Restaurant JSON-LD、店家資料與授權。
12. 開發與部署
12.1 本機預覽
使用 VS Code Live Server 或既有靜態 HTTP server。若電腦已安裝 Python，可從 repo 根目錄執行：
python -m http.server 8000
開啟 http://localhost:8000/。Python 僅作本機開發工具，不是網站依賴；不可直接用 file:// 驗證 fetch 與 ES modules。
12.2 GitHub Pages
1. 建立 repo fat-beef-noodles（公開展示前完成素材與資料稽核）。
2. 把本規格書放到根目錄，開發完成後確認 index.html、.nojekyll、README、來源資料均存在。
3. 執行（替換 <owner>，若既有 repo 不要覆寫 origin）：
git init
git add .
git commit -m "Build Fat Beef Noodles educational website"
git branch -M main
git remote add origin https://github.com/<owner>/fat-beef-noodles.git
git push -u origin main
4. Repository > Settings > Pages > Build and deployment > Deploy from a branch > main > / (root) > Save。
5. 開啟 Pages 顯示的網站網址 https://<owner>.github.io/fat-beef-noodles/，啟用 HTTPS（若可用）。
6. 用實際網址測試每頁直接進入、重新整理、JSON、圖片、CSS、JS、404 與免責。開發環境另測專案子路徑，不得只有 localhost 可用。
7. 更新維護：修改資料檔、更新來源與查閱日期、測試、commit、push；部署出錯以 git revert 回到上一個可用 commit，不強制推送覆蓋歷史。
13. 驗收測試清單
使用原生 JS 測試頁（不依賴套件）對純函式 assert；人工以 Chrome、Edge、Firefox、Safari 近期版本及 Android/iOS 瀏覽器驗證。以下均為待執行的驗收標準，不是已完成的測試結果。
ID	測試	預期
T01	320/375/768/1024/1440px	無橫向捲動，資訊不裁切
T02	手機選單及鍵盤操作	可開關、Tab 焦點順序正常、Esc 返回
T03	初始載入菜單	43 筆種子資料，8 個分類，無重複 ID
T04	搜尋「紅燒牛肉麵」	回傳名稱符合項目，不加入虛構項目
T05	小菜分類 + 搜尋「豆腐」	僅顯示符合兩個條件的項目
T06	搜尋空白、異體全半形、無結果	正規化、清除條件、空狀態正確
T07	價格排序與 null 價	正確數值排序，未知價最後
T08	JSON 404、格式錯誤、逾時	友善錯誤及重試，不顯示假菜單
T09	圖片缺少或載入失敗	顯示本機占位圖，無版面跳動
T10	營業時間來源衝突	顯示待確認，不標示營業中
T11	無店家公告或社群網址	隱藏無效連結，不生成假公告
T12	試算 255×2+55	總額 565（P1）
T13	試算負值、上限、未知價、重整	拒絕無效值；重整清空（P1）
T14	JavaScript 停用	基本資訊與來源仍可讀
T15	減少動態效果、鍵盤及螢幕閱讀器	核心操作可完成
T16	GitHub Pages 子路徑、深層 404	所有合法頁面資源 200；404 回首頁正確
T17	DevTools Network/Storage 稽核	未操作外連前只有同源資源；無應用程式蒐集或持久化訪客資料
T18	HTML 注入測試（搜尋字串/JSON）	只以文字顯示，不執行 script
T19	非官方與價源提示	首屏、頁尾與菜單均清楚，不出現交易按鈕
T20	授權及公開資料稽核	所有素材有紀錄，未確認資訊不冒充官方
T21	Lighthouse 與跨瀏覽器測試	記錄實測值、版本及未達標原因
14. 實作順序與完成定義
Phase 1：基礎與首頁（P0）
- [ ] 建立目錄、共用 CSS、響應式導覽、頁尾及非官方聲明。
- [ ] 實作首頁 Hero、原創插畫、餐點精選與門市摘要。
- [ ] 完成 sources.json、ASSET-LICENSES.md、README。
Phase 2：真實資料與菜單（P0）
- [ ] 將種子菜單及門市資料轉成 JSON，建立 schema 檢查。
- [ ] 實作菜單分類、搜尋、排序、詳情、載入與錯誤狀態。
- [ ] 實作 about、location、sources、404，處理時段差異。
Phase 3：測試與展示上線（P0）
- [ ] 完成 T01–T11、T14–T21；修復阻斷問題。
- [ ] 稽核無資料蒐集、無交易功能、無未授權資源。
- [ ] 部署 GitHub Pages，測試真實 URL 與 HTTPS。
Phase 4：選配
- [ ] P1：預算試算、公告資料模組，完成 T12–T13。
- [ ] P2：雙語介面、列印菜單；追加測試及文件。
Definition of Done：所有 P0 功能可用、P0 驗收通過或有明確記錄與可接受的非阻斷限制、免責與來源完整、無未授權素材、無後端依賴、沒有未處理的 console error，且 README 包含實際部署網址、維護方式、專案限制。未做的 P1/P2 不得標示完成。
15. 資料來源及素材紀錄
ID	來源	用途
S1	Uber Eats 公開菜單	餐點名稱、外送參考價、地址、平台時段
S2	愛食記店家頁	英文店名、地址、公開電話、參考時段
S3	2025 年第三方食記	歷史餐點特色
S4	GitHub Pages 附加產品服務條款	展示定位及商業使用限制
S5	GitHub Pages 介紹	靜態網站部署
sources.json 每筆應包含 id, title, url, checkedAt, notes。ASSET-LICENSES.md 每個素材記錄檔名、作者、來源、授權類型、取得日期及必要署名；尚無授權則不可放入公開網站。程式碼授權與店家商標/素材授權分開，未指定程式碼授權時不得假稱所有內容可自由使用。
16. AI Coding Agent 執行指令
將本節視為提供給 Codex / Claude Code 的開發任務：
1. 先完整讀取 spec.md，確認工作目錄與既有檔案，保留無關修改；建立 P0 實作清單。
2. 僅使用指定技術及靜態資源。依規格建立實際可操作網頁、JSON 資料與純 JS 邏輯；不得只產出 wireframe 或空白模板。
3. 依第 6.2 節建立全部 43 筆初始資料，保留來源、價格類型、查閱日期及未知欄位；不得擅自編造品牌故事、內用價格、社群連結、營業時間、評價或顧客姓名。
4. 自行完成原創 SVG 插畫及排版；不抓取網路圖片、品牌 Logo 或第三方付費素材，不做假官方認證。
5. 實作所有 P0，驗證響應式、可及性、資料錯誤狀態與子路徑；有能力再做 P1，P2 選配。
6. 寫 README：簡介、非官方聲明、啟動、部署、菜單/店家資料更新、測試、來源與授權限制。未確定 owner 時使用明確 placeholder，不編造已部署 URL。
7. 不加入任何資料蒐集或商業交易功能，不自動發布到 GitHub、不執行外部帳號操作，除非使用者另行明確授權。
8. 最終回報：已建立/修改檔案、完成功能、實際執行的測試及結果、未完成項目、尚待店主確認的資訊與部署步驟。未執行的測試不得聲稱通過。
本規格為開發計畫，並非已完成網站。所有設計與文案均為展示提案；店家授權、實體菜單價格、晚間開店時間與公休日仍待確認。