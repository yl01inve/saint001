# 開發交接文件（saint001 / Gameboy）

更新日期：2027-01-02  
目前分支：`Gameboy`（與 `origin/Gameboy` 同步於 `c62b9fe`）  
Demo 版本：`VER 20270101-P5-taurus-field`  
線上 Demo：https://yl01inve.github.io/saint001/web_demo/

## 專案核心規則（不可違反）

1. **遊戲為主、公版為輔**：所有事件、對話、數值、傷害、獎勵與過關條件一律以原 NES ROM（SHA-1 `f871d9b3dafddcdad5f2acd71044292e5169064e`）的反組譯與 FCEUX 實機追蹤為準；公版資料只用來統一台灣繁中譯名。
2. **不得造假或簡化替代**：禁止用隨機 AI、固定／猜測血量、出拳扣小宇宙、擊殺回血、自創 Boss 戰或自動跳宮來充數。
3. **全繁體中文化**：統一使用 `docs/localization/glossary.md`。
4. **必須是真正的 DMG ROM**：以 binjgb 執行並用 Playwright + WRAM 斷言驗證，不接受只編譯通過或假網頁模擬。
5. **憑證安全**：推送使用 `GIT_ASKPASS=/tmp/opencode/saint001-askpass.sh`，禁止把 token 寫入提交或 remote URL。

## 目前完成進度（非完整遊戲）

| 提交 | 內容 |
|---|---|
| `c9adc40` | 修正 6502 反組譯器；第一動作關七頁地形／1,232 bytes 碰撞、移動／捲軸／跳躍／出拳、四角色動畫 |
| `92c13db` | 第一關雙敵人槽位、48 幀出場間隔、原始移動／跳躍、接觸傷害、HP 20／每次 2 點受擊與死亡 |
| `423f586` | 白羊宮入口 `X≥$D0、Y=$40`、穆先生繁中事件、四指令、選戰鬥三段勸阻、兩次交談與聖衣修復、離宮地圖、上限 +100／第七感 +100、能力頁讀取實際隊伍數值、動作 HUD 改「宇宙／生命」 |
| `c62b9fe` | 抽出並接上金牛宮動作關 `$03`（八頁地形／1,408 bytes 碰撞／3,584 tiles）；固定 bank 保存地圖，bank 12 上傳 BG tiles；防止金牛宮誤進穆先生場景 |

**目前線上 Demo 驗證**：`20270101-P5-taurus-field` 已部署，ROM 下載 `200 / 262144 bytes`。  
**目前建置 ROM SHA-1**：`562ffb21c6b6adba1f27036982d729139ea242d7`（`build_gb/saint001.gb` 與 `docs/web_demo/saint001.gb` 一致）。

## ROM / Bank / VRAM 重要警告

**⚠️ `_CODE_7` 已接近上限！** 任何新程式碼都不要再塞進 `src_gb/field.c` 或 `src/gen/action_data.c`（兩者皆在 bank 7）。

| Area / Bank | 用量 | 上限 | 說明 |
|---|---:|---:|---|
| `_CODE` (fixed bank 0) | 6,451 bytes | 16,384 | `main.c`、`common_data.c`、`taurus_map.c` |
| `_CODE_1`..`_CODE_6` | 3,525–10,200 bytes | 16,384 | 開場／選角／狀態／舊 stage HUD |
| **`_CODE_7`** | **15,948 bytes** | **16,384** | **剩 436 bytes！** `field.c` + `action_data.c` |
| `_CODE_8` | 12,446 bytes | 16,384 | 白羊宮頁面 0–4 |
| `_CODE_9` | 12,014 bytes | 16,384 | 白羊宮頁面 5–9 |
| `_CODE_10` | 10,158 bytes | 16,384 | 白羊宮頁面 10–14 |
| `_CODE_11` | 1,225 bytes | 16,384 | `src_gb/temple.c` |
| `_CODE_12` | 1,262 bytes | 16,384 | `src/gen/taurus_data.c`（BG tiles） |
| banks 13–15 | 0 bytes | 16,384 | 空白可用；需要時也可把 `-Wl-yo16` 擴到 `-Wl-yo32` (512 KiB) |

- **VRAM（動作關）**：`256/256` tiles 已滿（HUD/數字 72 + 第一關 BG 82 + 角色/雜兵/projectile 102，`ACTION_PLAYER_BASE = 154`）。
- 金牛宮 BG 佔 78 tiles，合計 `72 + 78 = 150 <= 154`，剛好共用角色動畫不溢位。
- **bank 規則**：`field.c`（bank 7）每幀直接讀取地圖與碰撞指標，因此新增關卡的 map/collision 必須放固定 bank（或改用 banked helper 複製），**不能**把指標指向其他 switchable bank。

## 目前 WRAM 位址（以 `build_gb/saint001.map` 與測試實測為準）

```text
state         = 0xC10A   (0=stars,1=title,3=gamestart,6=party,7=status,8=field,9=pause,10=gameover,11=temple)
char_sel      = 0xC10D
frame         = 0xC10E   (16-bit)
party_cosmo   = 0xC110   (4 x uint8)
party_life    = 0xC114   (4 x uint8)
party_cosmo_max = 0xC118 (4 x uint16 LE)
party_life_max  = 0xC120 (4 x uint16 LE)
seventh_sense = 0xC128   (uint16 LE)
aries_cleared = 0xC12A
current_stage = 0xC12B   (0=Aries/$02, 1=Taurus/$03)

enemy0        = 0xC0B4   (active, action, x, y, jump, anim, ground, timer, attr, type, hp, cosmo_dmg, life_dmg, seventh)
enemy1        = 0xC0C2
player_x      = 0xC0D2
player_y      = 0xC0D3
world_x       = 0xC0E6   (uint16 LE)
```

重新編譯若新增全域變數，WRAM 位址可能位移；先查 `build_gb/saint001.map` 再更新測試。

## 建置與回歸測試指令

```bash
cd /root/saint001_gb
make                    # 建置 256 KiB MBC5 ROM
make assets             # 依序產生 temple -> gen_assets -> action -> taurus
make action-assets      # 只重產第一關資料
make temple-assets      # 只重產白羊宮資料
make taurus-assets      # 只重產金牛宮資料
make demo               # 複製到 docs/web_demo/saint001.gb

# 本機測試伺服器（若 8081 未啟動）
python3 -m http.server 8081 -d docs/web_demo

# 三組 Playwright + binjgb 測試
make test-action        # 開場、捲軸、跳躍、出拳、蹲下、暫停、跨頁
make test-combat        # HP 20 -> 18 -> ... -> 2 -> 0 -> action $D2
make test-temple        # 白羊宮四指令／兩次交談／修復／199 上限／SS 100／金牛宮進關捲軸
```

上次三組測試結果（`c62b9fe`）：皆通過，`browser errors: []`。

## 關鍵原作檔案與位置

- 原始 NES ROM：`/root/saint001_gb/聖鬥士星矢.nes`（SHA-1 `f871d9b3dafddcdad5f2acd71044292e5169064e`）
- MMC1 完整反組譯：`docs/reverse/prg_mmc1.asm`
- 動作核心反組譯：`docs/reverse/field_engine.asm`
- 動作引擎筆記：`docs/reverse/action_engine.md`
- 繁中術語表：`docs/localization/glossary.md`
- 白羊宮對照：`docs/localization/aries.md`（原作追蹤腳本：`tools/trace_aries.lua`）
- 金牛宮暫定對照：`docs/localization/taurus.md`
- 關卡指標表：fixed bank 7 `$CFFA`（`$02` → `$D0A2`, `$03` → `$D0B2`, `$04` → `$D0C4`, …）
- 宮殿主分派：fixed bank 7 `$E100` → `$F025`（四指令）→ `$F813` / `$F84D`（玩家攻擊）→ `$F936`（敵人攻擊與閃避）
- 獎勵常式：PRG bank 1 `$A75C`（`$A7AE` 第七感獎勵表）、`$A7FB-$A80C` / `$A877`（上限 +`$11`）

## 尚未完成模組

- **動作關**：其他敵人類型（綠衣兵、飛矛／弓箭手等）、生成頁表、隕石、落穴外地形傷害、第二關之後所有動作關。
- **系統**：**第七感 ↔ 小宇宙／生命 數值轉換介面**（能力頁目前僅顯示數值，尚不能加減轉換）、過宮後「繼續／密碼」選單與密碼編解碼。
- **宮殿與戰鬥**：金牛宮阿爾德巴朗事件與回合制戰鬥（詳見 `docs/localization/taurus.md`）、雙子宮〜雙魚宮、異次元空間、黃泉比良坂、六道輪迴、玫瑰之路、教皇廳、結局。
- **音效**：APU 音樂與音效尚未移植。

## 下一步建議順序（立即可執行）

1. **先完成金牛宮 FCEUX 自然追蹤**：
   - 在 `/tmp/opencode/saint_taurus_trace.lua`（或改寫成 `tools/trace_taurus.lua`）不要只在 frame 350 改 `$067D`；改為走完白羊宮或直接從 `templecomplete` 的存檔點自然進入第二關選角與過場（`やはり オレがでるぜ！`），確認真實 `$050E`／`$067D`／`$06CD` 與阿爾德巴朗宮殿畫面。
   - 記錄：初始雙方數值、兩次交談前後的傷害變化、魔鈴登場條件、過關獎勵。
2. **補齊「第七感 ↔ 小宇宙／生命」調整介面**（bank 13–15 或 bank 11）：
   - 原作必須在戰前把第七感轉成小宇宙／生命，否則金牛宮打不贏；這是回合制戰鬥的前提。
3. **重構銀行空間（必要時）**：
   - `_CODE_7` 只剩 436 bytes；把 `field.c` 或 `action_data.c` 拆分，或將後續新關卡／戰鬥引擎放在 bank 12–15（必要時 `-Wl-yo32`）。
4. **移植回合制戰鬥核心（`$E100` → `$F025` → `$F813` / `$F936`）與金牛宮阿爾德巴朗**：
   - 同步更新 `docs/localization/taurus.md`、產生中文素材、加入 `tools/taurus_test.js` 實測與 WRAM 斷言。
5. **依序推進後續宮殿、敵人類型、密碼與 APU 音樂**，每完成一個模組就跑測試、更新版本號、提交並推送。
