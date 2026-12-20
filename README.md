# Translation Konjac

翻譯文字的 Raycast extension. 支援 Windows 和 macOS.

## 功能

- 在搜尋列輸入文字, 按 Enter 翻譯. 譯文顯示在右側 panel.
- 翻譯結果會存入 history, 並列在左側. 輸入文字可以過濾 history.
- 翻譯服務可以替換.

## 使用方式

1. 開啟 **Translate Text**.
2. 輸入文字, 然後按 Enter.
3. 在 history 項目上按 Enter, 把譯文複製到 clipboard.

也可以在 Raycast root search 的 argument 欄位直接輸入文字.

## 設定

| 設定 | 說明 | 預設值 |
| --- | --- | --- |
| Translation Service | 翻譯服務 | Google Translate (No API Key) |
| Target Language | 目標語言 | Chinese (Traditional) |
| Google API Key | 只有 Google Cloud Translation 需要 | 無 |

## 翻譯服務

| 服務 | API key | 說明 |
| --- | --- | --- |
| Google Translate | 不需要 | 非官方 endpoint. Google 可能變更格式或限制流量. |
| Google Cloud Translation | 需要 | 官方 API (v2). 需要 Google Cloud 專案和帳單帳戶. |

### 新增翻譯服務

1. 在 `package.json` 的 `provider` preference 加一個選項.
2. 在 `src/translators/` 新增一個實作 `Translator` interface 的檔案.
3. 在 `src/translators/index.ts` 的 `factories` 加一筆.

## 開發

```bash
npm install
npm run dev    # 開發模式
npm run build  # 建置
npm run lint   # lint 檢查
```

`raycast-env.d.ts` 由 `npm run build` 或 `npm run dev` 產生. 編輯器需要這個檔案才認得 `Preferences` 和 `Arguments` 型別.

## 授權

MIT
