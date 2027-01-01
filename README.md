# 聖鬥士星矢 黃金傳說完結篇 — Game Boy（DMG-01）移植

以原 NES《聖闘士星矢 黄金伝説完結編》（1988，Mapper 1／MMC1）為來源的反組譯、重構、繁體中文化與 DMG-01 移植工程。ROM 名稱與分支為 `saint001`／`Gameboy`。

**[線上 Demo](https://yl01inve.github.io/saint001/web_demo/)** — 真正的 GB ROM 在開源 **binjgb** 模擬器中執行；頁面版本 `VER 20270101-P3-enemy`。

## 目前完成範圍

這是**持續移植中的版本，不是完整遊戲**。目前包含：

- 原作開場順序：星空標題 → 標題選單 → `GAME START !!` → 四人選角 → 角色能力資料。
- 上述畫面的繁體中文與原作素材轉換。
- 第一動作關的完整七頁原始地形與 1,232 bytes 碰撞資料，不再使用單張背景循環。
- 依原作程式轉寫的左右移動、世界捲軸、蹲下、A 跳躍、上＋A 大跳、B 出拳與 projectile 顯示。
- 四位角色與第一關雜兵的原始 metasprite 動畫。
- 第一關雙敵人槽位、48 幀出場間隔、原始移動／跳躍、接觸傷害、HP 20／每次 2 點命中、受擊硬直與死亡消失。
- START 暫停／恢復；能力畫面 SELECT 返回選角。
- 原作落穴 LIFE 每次減 2、共 10 次（合計 20）的處理。

**尚未移植：**其他敵人類型與生成頁、隕石、宮殿事件、回合制 Boss、完整劇情、密碼、APU 音樂與後續宮殿。這些模組不會以隨機 AI、自創血量、出拳扣 COSMO、擊殺回血或自動跳下一宮代替。

## 操作

| Game Boy | 網頁鍵盤 | 功能 |
|---|---|---|
| 十字鍵 | 方向鍵 | 選角／移動；下為蹲下 |
| A | `X` | 跳躍；上＋A 為大跳 |
| B | `Z` | 出拳／衝擊波 |
| START | `Enter` | 開場前進、選角確定、暫停／恢復 |
| SELECT | `Tab` 或 `Shift` | 能力畫面返回選角 |

網頁也提供虛擬方向鍵、A、B、START、SELECT、PAUSE 與 RESET。

## 建置與驗證

需求：GBDK-2020（預設 `/opt/gbdk`，可用 `GBDK_HOME` 覆寫）、Python 3、Pillow；網頁測試使用 Node.js 與 Playwright。

```bash
make                 # build_gb/saint001.gb，128 KiB，MBC5，8 banks
make action-assets   # 從原始 NES ROM 重新產生第一關地形／跳躍／動畫資料
make reverse         # 重新產生 MMC1 與動作核心反組譯
make demo            # 複製 ROM 到 docs/web_demo/saint001.gb
```

網頁操作測試：

```bash
python3 -m http.server 8081 -d docs/web_demo
# 另一個 shell：
make test-action
make test-combat   # 以 WRAM 固定站位驗證 HP 20→…→0 與死亡狀態
```

測試會以 binjgb 實跑並擷取開場、捲軸、跳躍、出拳、蹲下與暫停畫面，輸出到 `/tmp/opencode/saint001-action-test/`。`assets/preview/action_stage_full.png` 是完整七頁地圖預覽。

## 反組譯與資料來源

- `tools/disasm_mmc1.py`：MMC1 bank-aware 6502 遞迴下降反組譯。
- `tools/disasm_field_fast.py`：動作核心定向反組譯；依真實指令長度前進，不會把 operand 當成 opcode。
- `docs/reverse/prg_mmc1.asm`、`docs/reverse/field_engine.asm`：反組譯結果。
- `docs/reverse/action_engine.md`：動作引擎位址、RAM、地形、跳躍與 DMG 對照。
- `tools/extract_action_data.py`：只輸出能指回原始位址的資料；同時輸出 `assets/action_data.json` 的來源與 ROM SHA-1。
- `src_gb/field.c`：DMG 動作核心；不使用猜測性的敵人 AI 或數值。
- `src/gen/action_data.c`：原始地形、碰撞、跳躍表、metasprite 與 tile 資料。
- `docs/web_demo/`：GitHub Pages Demo（binjgb.js／binjgb.wasm／saint001.gb）。

原始 ROM SHA-1：`f871d9b3dafddcdad5f2acd71044292e5169064e`。原作權利屬車田正美／集英社、東映動畫、Bandai 等權利人；本專案作為技術移植與中文化示範。網頁模擬器為 [binjgb](https://github.com/binji/binjgb)。
