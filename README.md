# 聖鬥士星矢 黃金傳說完結篇 — Game Boy (DMG-01) Port

From Software (NES) **聖闘士星矢 黄金伝説完結編**（1988, Bandai, Mapper 1 / MMC1, 128KB PRG + 128KB CHR）的 Game Boy (DMG-01) 移植工程，含繁體中文化與可線上遊玩的網頁 Demo。

**👉 [線上 Demo](https://yl01inve.github.io/saint001/web_demo/)**（binjgb 開源模擬器，頁面顯示版本號 `VER 20270101-P1`）

## 目前實作範圍（老實說）

本專案以**原始 NES ROM 的真實畫面與素材**製作，不是手寫模擬器，也不是替代小遊戲。

### Phase 1 — 忠實開場流程（已對照 FCEUX 逐幀原作流程）

原作開場順序：標題星空 → 標題選單 → `GAME START !!` 聖域畫面 → 四人選角 → `CHARACTER POWER LEVEL DATA` → 橫向卷軸戰場。
Phase 1 已移除原先自創的「序幕劇情 ×2」與「聖域地圖」，改為與原作一致：

- 標題星空 × 星座畫面（取自 NES 標題畫面）
- 標題 LOGO 畫面（NES 標題 LOGO + 繁體中文副標、`遊戲開始` / `遊戲繼續` 選單；「遊戲繼續」會顯示尚無存檔）
- `GAME START !!` 聖域畫面（`nes-gamestart.png` 轉 4 色，本地化為「遊戲開始！！」；按 START 前進，與原作相同）
- 四人選角畫面：星矢、紫龍、冰河、阿瞬四張 NES 頭像；**方向鍵移動、START 確定**（與原作一致）
- 角色能力資料畫面：`CHARACTER POWER LEVEL DATA` →「角色能力資料」，`SEVENSENSES 0000` →「第七感 0000」，四人宇宙／生命 099

### 仍在等待 Phase 2 替換的佔位段
- 第一場固定畫面戰鬥（白羊宮）：
  - 戰鬥背景與角色、敵人圖像取自 NES 戰鬥畫面
  - 一次兩名敵人、敵人接近／跳躍／攻擊 AI、擊退、受擊無敵時間、命中火花
  - 玩家可左右移動、跳躍（A）、攻擊（B）；宇宙值隨攻擊消耗、生命值隨受擊下降
  - 底部 HUD：角色名稱框、COSMO / LIFE 三位數數值即時更新
  - 暫停畫面（START 暫停／繼續，SELECT 回標題）
  - 勝利畫面（戰鬥勝利／通過白羊宮）與戰鬥不能（Game Over）畫面、重新挑戰
  - 簡單方波音效（攻擊、命中、跳躍、選單）
- 全畫面繁體中文字型以文泉驛正黑（WenQuanYi Zen Hei）點陣化烘焙進 ROM

### 尚未移植的部分（Phase 2 起）

角色資料之後的「白羊宮固定畫面戰鬥」是**先前版本的佔位實作，與原作的橫向卷軸關卡不同**，將於 Phase 2 依反組譯結果替換為忠實的戰場／動作引擎。完整的 1988 年作品另含十二宮各宮關卡、Boss、對話、道具、音樂等，尚待分期移植；**現階段不是 1:1 完成品**。

## 操作

| Game Boy | 網頁鍵盤 | 功能 |
|----------|----------|------|
| 十字鍵 | 方向鍵 | 移動游標（選角）／戰鬥中移動 |
| A | `X` | 跳躍／確定（開場選單） |
| B | `Z` | 攻擊 |
| START | `Enter` | 前進／選角確定／暫停（戰鬥中） |
| SELECT | `Tab` 或 `Shift` | 暫停時返回標題 |

網頁 Demo 下方也有可點擊的虛擬按鍵（方向鍵、A、B、START、SELECT），另有 PAUSE / RESET 按鈕。

## 建置

需求：GBDK-2020（`/opt/gbdk`，可覆寫 `GBDK_HOME`）。

```bash
make            # 產生 build_gb/saint001.gb (128KB, MBC5)
make demo       # 並複製到 docs/web_demo/saint001.gb
make clean
```

ROM 為 MBC5、8 個 16KB bank：bank 0 主程式（狀態機＋戰鬥引擎）、bank 1 標題/無存檔、bank 2 劇情/地圖、bank 3/6 選角畫面、bank 4 狀態/暫停/勝負畫面、bank 5 戰鬥背景與角色圖塊。

### 素材產生

`tools/gen_assets.py` 由 NES 擷取畫面（專案根目錄的 `nes-title.png`、`nes-s1.png`、`st-map.png`、`one-c0-party-sel.png`、`stage-bg-clean2.png` 等）產生 160x144 四色畫面、去重 2bpp 圖塊、20x18 tilemap 與 C 陣列，輸出到 `src/gen/`，並在 `assets/preview/` 產生預覽 PNG。`make assets` 可重新產生（需 Pillow、numpy、文泉驛字型，以及 `/tmp/sprites/` 的 NES 精靈擷取資料；已產生的 `src/gen/` 已隨專案提交，直接 `make` 不需重跑）。

## 反組譯與忠實度

原作 NES ROM 為 **128 KiB PRG（8 × 16 KiB）+ 128 KiB CHR（16 × 8 KiB）、MMC1（mapper 1）**。
`tools/disasm_mmc1.py` 以 MMC1 的 16 KiB banking 模型（`$8000-$BFFF` 可切換、`$C000-$FFFF` 固定 bank 7）做遞迴下降反組譯，修正舊版線性掃描與向量錯誤（NMI `$C000`、RESET `$C100`、IRQ `$C003`）：

```bash
python3 tools/disasm_mmc1.py 聖鬥士星矢.nes -o docs/reverse
```

結果見 `docs/reverse/prg_mmc1.asm` 與 `docs/reverse/bank_map.md`：引擎絕大多數位於固定 bank 7（約 12 KiB 已辨識程式碼），其餘 7 個可切換 bank 主要是關卡／圖形／文字資料表。

**忠實度聲明**：目前 `saint001.gb` 是**開場 + 白羊宮第一戰的縱向切片**，且序幕兩頁文字為移植時撰寫，並非 NES 原作台詞；原作的十二宮關卡、Boss、完整對話／道具／音樂尚未移植。若要求「完全不新增、不修改原作玩法與劇情」，需依反組譯結果逐段重寫，本分支會持續往此目標收斂，現階段請勿視為 1:1 完成品。

## 專案結構

```
tools/disasm_mmc1.py    MMC1 分組感知 6502 遞迴下降反組譯器
docs/reverse/           反組譯清單與 PRG bank 對照表
src_gb/main.c           GBDK C 主程式：狀態機、戰鬥、精靈、HUD、音效
src/gen/                由 tools/gen_assets.py 產生的圖塊、tilemap、banked 載入函式
tools/gen_assets.py     NES 畫面 / 精靈 → Game Boy 素材管線
tools/flow_test.js      Playwright 全流程驗證腳本（本機）
tools/battle_test.js    Playwright 戰鬥/勝負驗證腳本（本機）
assets/preview/         160x144 畫面預覽（2x）
docs/web_demo/          GitHub Pages 網頁 Demo（binjgb.js / binjgb.wasm / index.html / saint001.gb）
src/, Makefile.legacy?  舊的 RGBDS 骨架（未使用，僅保留參考）
```

## 素材與參考

- 原始 NES ROM：`聖鬥士星矢.nes`（使用者提供，SHA1 `f871d9b3dafddcdad5f2acd71044292e5169064e`，Mapper 1）
- 網頁模擬器：[binjgb](https://github.com/binji/binjgb)（`docs/web_demo/binjgb.js`、`binjgb.wasm`）
- 原作品版權屬車田正美／集英社、東映動畫、Bandai 所有；本專案僅為技術移植與中文化示範。
