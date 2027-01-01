# 聖闘士星矢 黄金伝説完結編 — NES 反向工程對照表

以靜態反組譯（`tools/disasm_mmc1.py`）＋ FCEUX Lua 動態追蹤（MMC1 寫入、RAM、$0200 狀態、CHR bank）交叉驗證。原始 ROM：`聖鬥士星矢.nes`，SHA1 `f871d9b3dafddcdad5f2acd71044292e5169064e`。

## 硬體與向量

- iNES：Mapper 1（MMC1）、8 × 16 KiB PRG（128 KiB）、16 × 8 KiB CHR（128 KiB）、水平鏡像、無電池。
- 向量（固定 bank 7 末端 `$FFFA-$FFFF`）：NMI `$C000`（`JMP $D269`）、RESET `$C100`、IRQ `$C003`（`RTI`，硬體 IRQ 未使用）。
- MMC1 control 常見值 `$1E/$1D/$1C`：CHR 4 KiB 模式、PRG mode 3（`$8000-$BFFF` 可切換、`$C000-$FFFF` 固定 bank 7）、鏡像切換。
- `INC $FFFF` 是 MMC1 serial reset 技巧：`$FFFF` 內容 `$C0` → 寫入 `$C1`（bit7=1）重置移位暫存器。

| MMC1 暫存器 | CPU 範圍 | 本 ROM 寫入點 / 常式 |
|---|---|---|
| Control | `$8000-$9FFF` | `$8000`, `$9FFF`（`$C05A`, `$8948`, reset `$C127`） |
| CHR bank 0 | `$A000-$BFFF` | `$BFFF`（`$C078`） |
| CHR bank 1 | `$C000-$DFFF` | `$C000`, `$DFFF`（`$C096`, `$8033`, `$E580`） |
| PRG bank | `$E000-$FFFF` | `$E000`, `$FEFF`, `$FFFF`（`$C035`, `$C0B4`, `$E589`, `$E5B7`） |

固定 bank 7（約 12 KiB / 74% 為程式碼）為核心引擎：MMC1 helper、reset/NMI、主狀態機、OAM DMA、輸入、實體／粒子、戰鬥引擎、調色盤、CHR 對照表、文字寫入。可切換 bank 0–6 主要為資料（tilemap、tile-index 字串、調色盤、角色／關卡表格）＋少量場景程式（bank 0 約 3 KiB）。FCEUX 動態追蹤確認 7 個可切換 bank 全部使用，且每幀可能多次切換；16 個 CHR bank 亦全部使用。

## 主狀態機與關鍵 RAM

- Boot `$C100`：SEI → MMC1 reset → 關 PPU/IRQ → 等 2 vblank → control `$1E` → 清零 `$0000-$07FF` → `JMP $DA13`。
- Init `$DA13`：`$0200=0`、音效／實體清除（`$DB9C`）、切到 PRG bank 0、`$8B04`/`$8B1F`、CHR0=0 / CHR1=3。
- 主派發 `$DABF`：`LDA $0200; JSR $8960` + 內聯 9 項指標表 `$DAC2`（`$DAEB…$DB84`），`$8960` 為堆疊彈出間接跳轉慣用法。
- NMI `$C000 → $D269`：OAM DMA `$0700-$07FF → $4014`、捲動、粒子（`$8B50`，`$0440-$04E7` 8×21 byte）、手把讀取（`$8B1F` → `$020A`、邊緣 `$020B`）。

| RAM | 用途（動態驗證） |
|---|---|
| `$0200` | 主狀態（觀測 `00` 標題／選角／遊玩、`05` 標題、`07` 轉場、`FF` 標語／移動、`90` 過渡） |
| `$0201/$0202` | 子狀態／模式 |
| `$0203/$0204` | 16-bit 影格計數 |
| `$0209` | 捲動累加 |
| `$020A/$020B` | 目前按鍵／邊緣（bit0=A,1=B,2=SELECT,3=START,4=UP,5=DOWN,6=LEFT,7=RIGHT） |
| `$0440-$04E7` | 8 × 21 byte 粒子／星星實體表 |
| `$0700-$07FF` | OAM shadow buffer |

## 已逐幀確認的原作開場流程（FCEUX）

1. 標題星空（按 START）
2. 標題 LOGO：`GAME START` / `CONTINUE`（START 選 GAME START）
3. `GAME START !!` 聖域畫面（按 START）
4. 四人選角：セイヤ / シュウ / ヒュウガ / ジュン（方向鍵移動游標、START 確定；A 不會確定）
5. `CHARACTER POWER LEVEL DATA / SEVENSENSES 0000`，四人 COSMO/LIFE 099（按 START）
6. 橫向卷軸移動／戰場（HUD `セイヤ COSMO 099 LIFE 099`，地名如 `シリウス`）

## 已驗證的動作資料

- 第一動作關 `$02` 的世界指標位於固定 bank `$D0A2`，共有七頁；每頁是 16 欄 × 11 列地形與 64 bytes attribute。
- 地形 byte 是 metatile／碰撞索引，**不是敵人 HP 或座標**。完整位址、跳躍表與 metasprite 對照見 `docs/reverse/action_engine.md`。
- 文字為 **CHR 點陣 tile-index 字串**，非 Shift-JIS。NES 每 tile 是 8 bytes plane 0 後接 8 bytes plane 1；GB 則是每列兩個 plane 交錯，必須逐列重排，不能誤稱 plane 順序相反。
- 舊版曾把 bank 4/5 未引用區域猜成敵人表並填入零值；該資料已移除，不作為移植依據。

## DMG-01 移植的硬體落差（1:1 所需工作量）

- LR35902 與 6502 指令／旗標／時序不同，約 18–25 KiB 6502 程式須重寫。
- 畫面 256×224（4 調色盤 × 4 色）→ 160×144（4 階灰）；NES nametable 32×30 → GB 20×18。
- 精靈 64 → 40；APU 2 pulse + triangle + noise + DPCM → GB 2 pulse + wave + noise。
- MMC1 每幀多次切換 → GB 僅能於 vblank 切換 ROM bank；VRAM 僅 16 KiB，需 MBC5 bank 管理。
- 粗估 **8,000–20,000 行 GB C/組語 + ~128–256 KiB MBC5 ROM**，屬數月等級工程；路徑是逐段以 FCEUX 動態追蹤對照重寫，不能用轉換器一次完成。
