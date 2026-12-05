# 自由領域 LIBERTY ZONE RP｜官方網站

Roblox 城市角色扮演伺服器 **自由領域（LIBERTY ZONE）** 的官方網站，純靜態網頁，部署於 GitHub Pages。

線上網址：<https://alvin3392.github.io/Free-City/>

## 專案架構

```text
Free-City/
├── index.html                 首頁
├── README.md
├── commands.html              （舊網址轉址 → pages/commands/）
├── rules.html                 （舊網址轉址 → pages/rule/）
│
├── api/
│   └── roblox-stats.js        Vercel Serverless 數據代理（備用）
│
├── assets/
│   ├── css/
│   │   └── style.css          全站共用樣式
│   └── js/
│       └── main.js            全站共用互動（導覽列、淡入、API、頁籤）
│
├── all_png/                   所有網站圖片（logo、頭像、橫幅、icon）
│
└── pages/
    ├── rule/index.html        伺服器規則
    ├── commands/index.html    指令大全
    └── about/index.html       關於自由領域
```

## 頁面網址

| 路徑 | 頁面 |
| --- | --- |
| `/` | 首頁 |
| `/pages/rule/` | 伺服器規則 |
| `/pages/commands/` | 指令大全 |
| `/pages/about/` | 關於自由領域 |

每個頁面都是資料夾內的 `index.html`，因此網址結尾帶 `/` 即可直接開啟，重新整理不會 404。

## 路徑規範（新增頁面時請遵守）

- 位於根目錄的頁面：`assets/css/style.css`、`assets/js/main.js`、`all_png/xxx.png`、`pages/rule/`
- 位於 `pages/<名稱>/` 的頁面：`../../assets/...`、`../../all_png/...`、`../../index.html`、`../rule/`、`../commands/`、`../about/`，指到自己則用 `./`
- 圖片一律放在根目錄的 `all_png/`，**不要**在根目錄或頁面資料夾內另存圖片。
- 所有資源都使用相對路徑，不使用 `/` 開頭或 `localhost` 路徑，確保 GitHub Pages 子路徑（`/Free-City/`）正常運作。

## 功能

- 響應式版面（RWD）、滾動淡入、金色塵埃與呼吸動畫
- Discord 即時成員／線上人數（Discord 官方 API，含 widget 備援）
- Roblox 群組成員數（經 CORS 代理）
- 規則頁籤切換、行動版漢堡選單、返回頂部
- SEO／Open Graph／Twitter Card／JSON-LD、favicon、Apple Touch Icon

## 部署

GitHub Pages，來源為 `main` 分支的根目錄（`/ (root)`），不需要任何後端服務。
