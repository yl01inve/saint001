; MMC1 bank-aware recursive-descent disassembly
; PRG: 8 x 16KiB   CHR: 16 x 8KiB   Mapper: 1
; Vectors: NMI=$C000  RESET=$C100  IRQ=$C003
; $8000-$BFFF = switchable PRG bank (bank 0..6)
; $C000-$FFFF = fixed PRG bank 7

; =============================================================
; ===== PRG bank 0  CPU $8000-$BFFF  code bytes 97/16384  entry points 2
; =============================================================


sub_0_8000:
  $8000: LDA       #$00                     ; A9 00
  $8002: STA       $0202                    ; 8D 02 02
  $8005: STA       $10                      ; 85 10
  $8007: LDA       #$10                     ; A9 10
  $8009: STA       $11                      ; 85 11
  $800B: LDA       #$1F                     ; A9 1F
  $800D: JSR       $8023                    ; 20 23 80
  $8010: JMP       $0440                    ; 4C 40 04
  $8013: LDA       #$00                     ; A9 00
  $8015: STA       $10                      ; 85 10
  $8017: LDA       #$14                     ; A9 14
  $8019: STA       $11                      ; 85 11
  $801B: LDA       #$1F                     ; A9 1F
  $801D: JSR       $8023                    ; 20 23 80
  $8020: JMP       $0440                    ; 4C 40 04

sub_0_8023:
  $8023: STA       $C000 ; MMC1 bank register ; 8D 00 C0
  $8026: LSR       A                        ; 4A
  $8027: STA       $C000 ; MMC1 bank register ; 8D 00 C0
  $802A: LSR       A                        ; 4A
  $802B: STA       $C000 ; MMC1 bank register ; 8D 00 C0
  $802E: LSR       A                        ; 4A
  $802F: STA       $C000 ; MMC1 bank register ; 8D 00 C0
  $8032: LSR       A                        ; 4A
  $8033: STA       $C000 ; MMC1 bank register ; 8D 00 C0
  $8036: LDA       $2002 ; PPUSTATUS        ; AD 02 20
  $8039: LDA       $11                      ; A5 11
  $803B: STA       $2006 ; PPUADDR          ; 8D 06 20
  $803E: LDA       $10                      ; A5 10
  $8040: STA       $2006 ; PPUADDR          ; 8D 06 20
  $8043: LDA       $2007 ; PPUDATA          ; AD 07 20
  $8046: LDA       #$00                     ; A9 00
  $8048: STA       $10                      ; 85 10
  $804A: LDA       #$04                     ; A9 04
  $804C: STA       $11                      ; 85 11
  $804E: LDY       #$40                     ; A0 40
  $8050: LDA       $2007 ; PPUDATA          ; AD 07 20
  $8053: STA       $10,Y                    ; 91 10
  $8055: INY                                ; C8
  $8056: BNE       $8050                    ; D0 F8
  $8058: INC       $11                      ; E6 11
  $805A: LDA       $11                      ; A5 11
  $805C: CMP       #$08                     ; C9 08
  $805E: BCC       $8050                    ; 90 F0
  $8060: RTS                                ; 60
  ; $8061: 16287 bytes data/unreferenced (15566 non-zero)
  ;   AD 00 02 29 03 20 60 89 39 8A 71 80 39 8A 77 80

; =============================================================
; ===== PRG bank 1  CPU $8000-$BFFF  code bytes 1102/16384  entry points 25
; =============================================================


sub_1_8000:
  $8000: JSR       $9211                    ; 20 11 92
  $8003: JSR       $926C                    ; 20 6C 92
  $8006: JSR       $8712                    ; 20 12 87
  $8009: JSR       $8841                    ; 20 41 88
  $800C: JSR       $8927                    ; 20 27 89
  $800F: JSR       $9130                    ; 20 30 91
  $8012: JSR       $927A                    ; 20 7A 92
  $8015: JSR       $930A                    ; 20 0A 93
  $8018: RTS                                ; 60
  ; $8019: 1785 bytes data/unreferenced (727 non-zero)
  ;   90 90 90 90 91 91 91 91 92 92 92 92 93 93 93 93

sub_1_8712:
  $8712: LDA       $02                      ; A5 02
  $8714: ASL       A                        ; 0A
  $8715: TAX                                ; AA
  $8716: LDA       $87DE,X                  ; BD DE 87
  $8719: STA       $14                      ; 85 14
  $871B: INX                                ; E8
  $871C: LDA       $87DE,X                  ; BD DE 87
  $871F: STA       $15                      ; 85 15
  $8721: JSR       $8734                    ; 20 34 87
  $8724: JSR       $875B                    ; 20 5B 87
  $8727: JSR       $8741                    ; 20 41 87
  $872A: JSR       $875B                    ; 20 5B 87
  $872D: JSR       $874E                    ; 20 4E 87
  $8730: JSR       $875B                    ; 20 5B 87
  $8733: RTS                                ; 60

sub_1_8734:
  $8734: LDX       #$9C                     ; A2 9C
  $8736: LDY       #$03                     ; A0 03
  $8738: STX       $16                      ; 86 16
  $873A: STY       $17                      ; 84 17
  $873C: LDX       #$C8                     ; A2 C8
  $873E: LDY       #$07                     ; A0 07
  $8740: RTS                                ; 60

sub_1_8741:
  $8741: LDX       #$9E                     ; A2 9E
  $8743: LDY       #$03                     ; A0 03
  $8745: STX       $16                      ; 86 16
  $8747: STY       $17                      ; 84 17
  $8749: LDX       #$D0                     ; A2 D0
  $874B: LDY       #$07                     ; A0 07
  $874D: RTS                                ; 60

sub_1_874E:
  $874E: LDX       #$A0                     ; A2 A0
  $8750: LDY       #$03                     ; A0 03
  $8752: STX       $16                      ; 86 16
  $8754: STY       $17                      ; 84 17
  $8756: LDX       #$D8                     ; A2 D8
  $8758: LDY       #$07                     ; A0 07
  $875A: RTS                                ; 60

sub_1_875B:
  $875B: STX       $12                      ; 86 12
  $875D: STY       $13                      ; 84 13
  $875F: LDY       #$00                     ; A0 00
  $8761: LDA       $14,Y                    ; B1 14
  $8763: CMP       #$FF                     ; C9 FF
  $8765: BEQ       $87DD                    ; F0 76
  $8767: STA       $31                      ; 85 31
  $8769: STA       $33                      ; 85 33
  $876B: INY                                ; C8
  $876C: LDA       $14,Y                    ; B1 14
  $876E: STA       $32                      ; 85 32
  $8770: CLC                                ; 18
  $8771: ADC       #$01                     ; 69 01
  $8773: STA       $34                      ; 85 34
  $8775: INY                                ; C8
  $8776: LDA       $14,Y                    ; B1 14
  $8778: STA       $36                      ; 85 36
  $877A: INY                                ; C8
  $877B: INY                                ; C8
  $877C: LDA       $45                      ; A5 45
  $877E: CMP       $32                      ; C5 32
  $8780: BNE       $878B                    ; D0 09
  $8782: LDA       $44                      ; A5 44
  $8784: CMP       $31                      ; C5 31
  $8786: BCC       $8761                    ; 90 D9
  $8788: JMP       $8795                    ; 4C 95 87
  $878B: LDA       $45                      ; A5 45
  $878D: CMP       $34                      ; C5 34
  $878F: BNE       $8761                    ; D0 D0
  $8791: LDA       $44                      ; A5 44
  $8793: BCS       $8761                    ; B0 CC

sub_1_8795:
  $8795: LDA       $31                      ; A5 31
  $8797: CMP       $039D                    ; CD 9D 03
  $879A: BEQ       $8761                    ; F0 C5
  $879C: CMP       $039F                    ; CD 9F 03
  $879F: BEQ       $8761                    ; F0 C0
  $87A1: CMP       $03A1                    ; CD A1 03
  $87A4: BEQ       $8761                    ; F0 BB
  $87A6: TAX                                ; AA
  $87A7: LDY       #$01                     ; A0 01
  $87A9: LDA       $12,Y                    ; B1 12
  $87AB: CMP       #$FE                     ; C9 FE
  $87AD: BNE       $87DD                    ; D0 2E
  $87AF: TXA                                ; 8A
  $87B0: STA       $16,Y                    ; 91 16
  $87B2: LDY       #$00                     ; A0 00
  $87B4: LDA       $36                      ; A5 36
  $87B6: STA       $12,Y                    ; 91 12
  $87B8: TYA                                ; 98
  $87B9: STA       $16,Y                    ; 91 16
  $87BB: INY                                ; C8
  $87BC: LDA       $02                      ; A5 02
  $87BE: CMP       #$10                     ; C9 10
  $87C0: BNE       $87C8                    ; D0 06
  $87C2: LDA       #$DC                     ; A9 DC
  $87C4: LDX       #$03                     ; A2 03
  $87C6: BNE       $87CC                    ; D0 04
  $87C8: LDA       #$D4                     ; A9 D4
  $87CA: LDX       #$04                     ; A2 04
  $87CC: STA       $12,Y                    ; 91 12
  $87CE: INY                                ; C8
  $87CF: LDA       #$02                     ; A9 02
  $87D1: STA       $12,Y                    ; 91 12
  $87D3: INY                                ; C8
  $87D4: LDA       #$FF                     ; A9 FF
  $87D6: STA       $12,Y                    ; 91 12
  $87D8: LDA       #$04                     ; A9 04
  $87DA: STX       $03A9                    ; 8E A9 03
  $87DD: RTS                                ; 60
  ; $87DE: 99 bytes data/unreferenced (84 non-zero)
  ;   0E 88 0E 88 0E 88 0E 88 0E 88 0E 88 0E 88 0E 88

sub_1_8841:
  $8841: JSR       $8734                    ; 20 34 87
  $8844: JSR       $8854                    ; 20 54 88
  $8847: JSR       $8741                    ; 20 41 87
  $884A: JSR       $8854                    ; 20 54 88
  $884D: JSR       $874E                    ; 20 4E 87
  $8850: JSR       $8854                    ; 20 54 88
  $8853: RTS                                ; 60

sub_1_8854:
  $8854: STX       $12                      ; 86 12
  $8856: STY       $13                      ; 84 13
  $8858: LDY       #$01                     ; A0 01
  $885A: LDA       $12,Y                    ; B1 12
  $885C: CMP       #$D4                     ; C9 D4
  $885E: BEQ       $8865                    ; F0 05
  $8860: CMP       #$DC                     ; C9 DC
  $8862: BEQ       $8865                    ; F0 01
  $8864: RTS                                ; 60
  $8865: INY                                ; C8
  $8866: LDA       $12,Y                    ; B1 12
  $8868: STA       $31                      ; 85 31
  $886A: LDA       #$04                     ; A9 04
  $886C: BIT       $31                      ; 24 31
  $886E: BEQ       $8880                    ; F0 10
  $8870: LDY       #$00                     ; A0 00
  $8872: LDA       $12,Y                    ; B1 12
  $8874: CLC                                ; 18
  $8875: ADC       #$01                     ; 69 01
  $8877: CMP       #$B0                     ; C9 B0
  $8879: BCS       $88F4                    ; B0 79
  $887B: STA       $12,Y                    ; 91 12
  $887D: JMP       $88B5                    ; 4C B5 88
  $8880: LDY       #$00                     ; A0 00
  $8882: LDA       $16,Y                    ; B1 16
  $8884: BEQ       $8897                    ; F0 11
  $8886: CLC                                ; 18
  $8887: ADC       #$01                     ; 69 01
  $8889: STA       $16,Y                    ; 91 16
  $888B: CMP       #$80                     ; C9 80
  $888D: BCC       $88B5                    ; 90 26
  $888F: LDY       #$02                     ; A0 02
  $8891: LDA       $12,Y                    ; B1 12
  $8893: ORA       #$04                     ; 09 04
  $8895: STA       $12,Y                    ; 91 12
  $8897: LDA       $4F                      ; A5 4F
  $8899: CMP       #$FF                     ; C9 FF
  $889B: BNE       $88B5                    ; D0 18
  $889D: LDY       #$03                     ; A0 03
  $889F: LDA       $12,Y                    ; B1 12
  $88A1: SEC                                ; 38
  $88A2: SBC       #$0A                     ; E9 0A
  $88A4: CMP       $3F                      ; C5 3F
  $88A6: BCS       $88B5                    ; B0 0D
  $88A8: CLC                                ; 18
  $88A9: ADC       #$14                     ; 69 14
  $88AB: CMP       $3F                      ; C5 3F
  $88AD: BCC       $88B5                    ; 90 06
  $88AF: LDA       #$01                     ; A9 01
  $88B1: LDY       #$00                     ; A0 00
  $88B3: STA       $16,Y                    ; 91 16

sub_1_88B5:
  $88B5: LDY       #$03                     ; A0 03
  $88B7: LDA       $12,Y                    ; B1 12
  $88B9: SEC                                ; 38
  $88BA: SBC       $43                      ; E5 43
  $88BC: STA       $12,Y                    ; 91 12
  $88BE: CMP       #$02                     ; C9 02
  $88C0: BCC       $88F4                    ; 90 32
  $88C2: CMP       #$F8                     ; C9 F8
  $88C4: BCS       $8864                    ; B0 9E
  $88C6: LDY       #$00                     ; A0 00
  $88C8: LDA       $12,Y                    ; B1 12
  $88CA: INY                                ; C8
  $88CB: INY                                ; C8
  $88CC: INY                                ; C8
  $88CD: INY                                ; C8
  $88CE: STA       $12,Y                    ; 91 12
  $88D0: LDY       #$05                     ; A0 05
  $88D2: LDA       $02                      ; A5 02
  $88D4: CMP       #$10                     ; C9 10
  $88D6: BNE       $88DD                    ; D0 05
  $88D8: LDA       #$DD                     ; A9 DD
  $88DA: JMP       $88DF                    ; 4C DF 88
  $88DD: LDA       #$D5                     ; A9 D5

sub_1_88DF:
  $88DF: STA       $12,Y                    ; 91 12
  $88E1: INY                                ; C8
  $88E2: LDA       #$02                     ; A9 02
  $88E4: STA       $12,Y                    ; 91 12
  $88E6: LDY       #$03                     ; A0 03
  $88E8: LDA       $12,Y                    ; B1 12
  $88EA: CLC                                ; 18
  $88EB: ADC       #$08                     ; 69 08
  $88ED: INY                                ; C8
  $88EE: INY                                ; C8
  $88EF: INY                                ; C8
  $88F0: INY                                ; C8
  $88F1: STA       $12,Y                    ; 91 12
  $88F3: RTS                                ; 60
  $88F4: LDY       #$00                     ; A0 00
  $88F6: LDA       #$F0                     ; A9 F0
  $88F8: STA       $12,Y                    ; 91 12
  $88FA: INY                                ; C8
  $88FB: LDA       #$FE                     ; A9 FE
  $88FD: STA       $12,Y                    ; 91 12
  $88FF: INY                                ; C8
  $8900: CPY       #$08                     ; C0 08
  $8902: BCC       $88F6                    ; 90 F2
  $8904: RTS                                ; 60

sub_1_8905:
  $8905: LDX       #$BA                     ; A2 BA
  $8907: LDY       #$03                     ; A0 03
  $8909: STX       $16                      ; 86 16
  $890B: STY       $17                      ; 84 17
  $890D: LDX       #$48                     ; A2 48
  $890F: LDY       #$07                     ; A0 07
  $8911: STX       $18                      ; 86 18
  $8913: STY       $19                      ; 84 19
  $8915: RTS                                ; 60

sub_1_8916:
  $8916: LDX       #$CA                     ; A2 CA
  $8918: LDY       #$03                     ; A0 03
  $891A: STX       $16                      ; 86 16
  $891C: STY       $17                      ; 84 17
  $891E: LDX       #$7C                     ; A2 7C
  $8920: LDY       #$07                     ; A0 07
  $8922: STX       $18                      ; 86 18
  $8924: STY       $19                      ; 84 19
  $8926: RTS                                ; 60

sub_1_8927:
  $8927: LDA       $58                      ; A5 58
  $8929: AND       #$0F                     ; 29 0F
  $892B: CMP       #$08                     ; C9 08
  $892D: BEQ       $893F                    ; F0 10
  $892F: CMP       #$09                     ; C9 09
  $8931: BEQ       $893F                    ; F0 0C
  $8933: CMP       #$0C                     ; C9 0C
  $8935: BEQ       $893F                    ; F0 08
  $8937: CMP       #$0D                     ; C9 0D
  $8939: BEQ       $893F                    ; F0 04
  $893B: CMP       #$0E                     ; C9 0E
  $893D: BNE       $8926                    ; D0 E7
  $893F: JSR       $8905                    ; 20 05 89
  $8942: JSR       $8948                    ; 20 48 89
  $8945: JSR       $8916                    ; 20 16 89

sub_1_8948:
  $8948: LDY       #$01                     ; A0 01
  $894A: LDA       $18,Y                    ; B1 18
  $894C: CMP       #$FE                     ; C9 FE
  $894E: BNE       $8926                    ; D0 D6
  $8950: LDA       $02                      ; A5 02
  $8952: ASL       A                        ; 0A
  $8953: TAX                                ; AA
  $8954: LDA       $89D2,X                  ; BD D2 89
  $8957: STA       $14                      ; 85 14
  $8959: INX                                ; E8
  $895A: LDA       $89D2,X                  ; BD D2 89
  $895D: STA       $15                      ; 85 15
  $895F: LDY       #$00                     ; A0 00
  $8961: LDA       $14,Y                    ; B1 14
  $8963: CMP       #$FF                     ; C9 FF
  $8965: BEQ       $8926                    ; F0 BF
  $8967: STA       $31                      ; 85 31
  $8969: INY                                ; C8
  $896A: LDA       $14,Y                    ; B1 14
  $896C: STA       $32                      ; 85 32
  $896E: INY                                ; C8
  $896F: LDA       $14,Y                    ; B1 14
  $8971: STA       $34                      ; 85 34
  $8973: INY                                ; C8
  $8974: INY                                ; C8
  $8975: LDA       $45                      ; A5 45
  $8977: CMP       $32                      ; C5 32
  $8979: BNE       $8961                    ; D0 E6
  $897B: LDA       $44                      ; A5 44
  $897D: AND       #$F8                     ; 29 F8
  $897F: CMP       $31                      ; C5 31
  $8981: BNE       $8961                    ; D0 DE
  $8983: LDA       $31                      ; A5 31
  $8985: CMP       $03A2                    ; CD A2 03
  $8988: BEQ       $89D1                    ; F0 47
  $898A: STA       $03A2                    ; 8D A2 03
  $898D: LDY       #$00                     ; A0 00
  $898F: TYA                                ; 98
  $8990: STA       $16,Y                    ; 91 16
  $8992: INY                                ; C8
  $8993: LDA       #$F8                     ; A9 F8
  $8995: STA       $16,Y                    ; 91 16
  $8997: LDA       #$FD                     ; A9 FD
  $8999: STA       $18,Y                    ; 91 18
  $899B: INY                                ; C8
  $899C: LDA       $34                      ; A5 34
  $899E: STA       $16,Y                    ; 91 16
  $89A0: INY                                ; C8
  $89A1: LDA       #$00                     ; A9 00
  $89A3: STA       $16,Y                    ; 91 16
  $89A5: INY                                ; C8
  $89A6: STA       $16,Y                    ; 91 16
  $89A8: INY                                ; C8
  $89A9: INY                                ; C8
  $89AA: INY                                ; C8
  $89AB: LDA       #$01                     ; A9 01
  $89AD: STA       $16,Y                    ; 91 16
  $89AF: INY                                ; C8
  $89B0: INY                                ; C8
  $89B1: LDA       $58                      ; A5 58
  $89B3: AND       #$0F                     ; 29 0F
  $89B5: STA       $16,Y                    ; 91 16
  $89B7: NOP                                ; EA
  $89B8: LDY       #$0C                     ; A0 0C
  $89BA: LDA       $03AE                    ; AD AE 03
  $89BD: STA       $16,Y                    ; 91 16
  $89BF: INY                                ; C8
  $89C0: LDA       $03AD                    ; AD AD 03
  $89C3: STA       $16,Y                    ; 91 16
  $89C5: INY                                ; C8
  $89C6: LDA       $03AC                    ; AD AC 03
  $89C9: STA       $16,Y                    ; 91 16
  $89CB: INY                                ; C8
  $89CC: LDA       $03AF                    ; AD AF 03
  $89CF: STA       $16,Y                    ; 91 16
  $89D1: RTS                                ; 60
  ; $89D2: 1886 bytes data/unreferenced (1758 non-zero)
  ;   0E 8A 0E 8A 0E 8A F6 89 0F 8A 0E 8A 28 8A 41 8A

sub_1_9130:
  $9130: LDA       $02                      ; A5 02
  $9132: CMP       #$0C                     ; C9 0C
  $9134: BCC       $91A2                    ; 90 6C
  $9136: CMP       #$10                     ; C9 10
  $9138: BNE       $9140                    ; D0 06
  $913A: LDX       $03                      ; A6 03
  $913C: CPX       #$01                     ; E0 01
  $913E: BEQ       $91A2                    ; F0 62
  $9140: SEC                                ; 38
  $9141: SBC       #$0C                     ; E9 0C
  $9143: TAY                                ; A8
  $9144: ASL       A                        ; 0A
  $9145: TAX                                ; AA
  $9146: LDA       $9207,X                  ; BD 07 92
  $9149: STA       $32                      ; 85 32
  $914B: INX                                ; E8
  $914C: LDA       $9207,X                  ; BD 07 92
  $914F: STA       $33                      ; 85 33
  $9151: TYA                                ; 98
  $9152: TAX                                ; AA
  $9153: LDA       $91D5,X                  ; BD D5 91
  $9156: BEQ       $91A2                    ; F0 4A
  $9158: CMP       $45                      ; C5 45
  $915A: BNE       $91A2                    ; D0 46
  $915C: LDA       $44                      ; A5 44
  $915E: CMP       $32                      ; C5 32
  $9160: BCC       $91A2                    ; 90 40
  $9162: LDA       $03A4                    ; AD A4 03
  $9165: BNE       $916C                    ; D0 05
  $9167: LDA       #$FF                     ; A9 FF
  $9169: STA       $03A4                    ; 8D A4 03
  $916C: TXA                                ; 8A
  $916D: ASL       A                        ; 0A
  $916E: TAX                                ; AA
  $916F: LDA       $91DB,X                  ; BD DB 91
  $9172: STA       $12                      ; 85 12
  $9174: INX                                ; E8
  $9175: LDA       $91DB,X                  ; BD DB 91
  $9178: STA       $13                      ; 85 13
  $917A: LDX       #$C0                     ; A2 C0
  $917C: LDY       #$07                     ; A0 07
  $917E: STX       $14                      ; 86 14
  $9180: STY       $15                      ; 84 15
  $9182: LDA       #$00                     ; A9 00
  $9184: STA       $26                      ; 85 26
  $9186: STA       $27                      ; 85 27
  $9188: LDA       $32                      ; A5 32
  $918A: SEC                                ; 38
  $918B: SBC       $44                      ; E5 44
  $918D: STA       $32                      ; 85 32
  $918F: JSR       $91A3                    ; 20 A3 91
  $9192: LDA       $32                      ; A5 32
  $9194: BEQ       $91A2                    ; F0 0C
  $9196: CMP       #$F8                     ; C9 F8
  $9198: BCS       $91A2                    ; B0 08
  $919A: CLC                                ; 18
  $919B: ADC       #$08                     ; 69 08
  $919D: STA       $32                      ; 85 32
  $919F: JSR       $91A3                    ; 20 A3 91
  $91A2: RTS                                ; 60

sub_1_91A3:
  $91A3: LDA       $33                      ; A5 33
  $91A5: STA       $31                      ; 85 31
  $91A7: LDA       #$04                     ; A9 04
  $91A9: STA       $28                      ; 85 28
  $91AB: LDY       $26                      ; A4 26
  $91AD: LDA       $12,Y                    ; B1 12
  $91AF: STA       $34                      ; 85 34
  $91B1: INC       $26                      ; E6 26
  $91B3: LDY       $27                      ; A4 27
  $91B5: LDA       $31                      ; A5 31
  $91B7: STA       $14,Y                    ; 91 14
  $91B9: CLC                                ; 18
  $91BA: ADC       #$08                     ; 69 08
  $91BC: STA       $31                      ; 85 31
  $91BE: INY                                ; C8
  $91BF: LDA       $34                      ; A5 34
  $91C1: STA       $14,Y                    ; 91 14
  $91C3: INY                                ; C8
  $91C4: LDA       #$03                     ; A9 03
  $91C6: STA       $14,Y                    ; 91 14
  $91C8: INY                                ; C8
  $91C9: LDA       $32                      ; A5 32
  $91CB: STA       $14,Y                    ; 91 14
  $91CD: INY                                ; C8
  $91CE: STY       $27                      ; 84 27
  $91D0: DEC       $28                      ; C6 28
  $91D2: BNE       $91AB                    ; D0 D7
  $91D4: RTS                                ; 60
  ; $91D5: 60 bytes data/unreferenced (60 non-zero)
  ;   0A 0A 0A 0A 0A 0A E7 91 EF 91 F7 91 E7 91 FF 91

sub_1_9211:
  $9211: LDA       $03                      ; A5 03
  $9213: CMP       #$01                     ; C9 01
  $9215: BEQ       $9223                    ; F0 0C
  $9217: LDA       $3C                      ; A5 3C
  $9219: AND       #$01                     ; 29 01
  $921B: TAY                                ; A8
  $921C: LDX       $30                      ; A6 30
  $921E: LDA       #$01                     ; A9 01
  $9220: JMP       $9229                    ; 4C 29 92
  $9223: LDA       $30                      ; A5 30
  $9225: LDX       #$02                     ; A2 02
  $9227: LDY       #$01                     ; A0 01

sub_1_9229:
  $9229: STA       $0387                    ; 8D 87 03
  $922C: STX       $0388                    ; 8E 88 03
  $922F: STY       $0389                    ; 8C 89 03
  $9232: LDA       $45                      ; A5 45
  $9234: TAY                                ; A8
  $9235: CMP       $7E                      ; C5 7E
  $9237: BNE       $9246                    ; D0 0D
  $9239: LDA       $74                      ; A5 74
  $923B: BEQ       $924C                    ; F0 0F
  $923D: LDA       $3C                      ; A5 3C
  $923F: AND       #$07                     ; 29 07
  $9241: BNE       $924C                    ; D0 09
  $9243: DEC       $74                      ; C6 74
  $9245: RTS                                ; 60
  $9246: STA       $7E                      ; 85 7E
  $9248: LDA       #$F8                     ; A9 F8
  $924A: STA       $74                      ; 85 74
  $924C: RTS                                ; 60
  ; $924D: 31 bytes data/unreferenced (30 non-zero)
  ;   A5 58 C9 0E F0 05 A9 06 4C 5A 92 A9 0A 85 31 EE

sub_1_926C:
  $926C: LDX       $4B                      ; A6 4B
  $926E: BEQ       $9279                    ; F0 09
  $9270: INX                                ; E8
  $9271: CPX       #$08                     ; E0 08
  $9273: BCC       $9277                    ; 90 02
  $9275: LDX       #$00                     ; A2 00
  $9277: STX       $4B                      ; 86 4B
  $9279: RTS                                ; 60

sub_1_927A:
  $927A: LDA       $02                      ; A5 02
  $927C: CMP       #$10                     ; C9 10
  $927E: BNE       $9292                    ; D0 12
  $9280: LDA       $3C                      ; A5 3C
  $9282: LDX       $03                      ; A6 03
  $9284: CPX       #$01                     ; E0 01
  $9286: BNE       $928E                    ; D0 06
  $9288: AND       #$07                     ; 29 07
  $928A: BEQ       $9299                    ; F0 0D
  $928C: BNE       $9292                    ; D0 04
  $928E: AND       #$1F                     ; 29 1F
  $9290: BEQ       $9299                    ; F0 07
  $9292: LDX       $7F                      ; A6 7F
  $9294: BEQ       $92DC                    ; F0 46
  $9296: DEX                                ; CA
  $9297: STX       $7F                      ; 86 7F
  $9299: LDA       $03                      ; A5 03
  $929B: ASL       A                        ; 0A
  $929C: TAX                                ; AA
  $929D: LDA       $5A,X                    ; B5 5A
  $929F: STA       $37                      ; 85 37
  $92A1: LDA       $59,X                    ; B5 59
  $92A3: STA       $31                      ; 85 31
  $92A5: SEC                                ; 38
  $92A6: SBC       #$02                     ; E9 02
  $92A8: AND       #$0F                     ; 29 0F
  $92AA: CMP       #$0A                     ; C9 0A
  $92AC: BCC       $92D2                    ; 90 24
  $92AE: SEC                                ; 38
  $92AF: SBC       #$06                     ; E9 06
  $92B1: STA       $32                      ; 85 32
  $92B3: LDA       $31                      ; A5 31
  $92B5: AND       #$F0                     ; 29 F0
  $92B7: SEC                                ; 38
  $92B8: SBC       #$10                     ; E9 10
  $92BA: CMP       #$A0                     ; C9 A0
  $92BC: BCC       $92D8                    ; 90 1A
  $92BE: SEC                                ; 38
  $92BF: SBC       #$60                     ; E9 60
  $92C1: STA       $31                      ; 85 31
  $92C3: DEC       $37                      ; C6 37
  $92C5: LDA       $37                      ; A5 37
  $92C7: CMP       #$0A                     ; C9 0A
  $92C9: BCS       $92DD                    ; B0 12
  $92CB: INX                                ; E8
  $92CC: STA       $59,X                    ; 95 59
  $92CE: DEX                                ; CA
  $92CF: JMP       $92D4                    ; 4C D4 92
  $92D2: STA       $32                      ; 85 32

sub_1_92D4:
  $92D4: LDA       $31                      ; A5 31
  $92D6: AND       #$F0                     ; 29 F0
  $92D8: ORA       $32                      ; 05 32
  $92DA: STA       $59,X                    ; 95 59
  $92DC: RTS                                ; 60
  $92DD: LDA       #$00                     ; A9 00
  $92DF: STA       $5A,X                    ; 95 5A
  $92E1: STA       $59,X                    ; 95 59

sub_1_92E3:
  $92E3: LDA       #$60                     ; A9 60
  $92E5: STA       $00                      ; 85 00
  $92E7: STA       $01                      ; 85 01
  $92E9: LDA       #$D0                     ; A9 D0
  $92EB: STA       $4D                      ; 85 4D
  $92ED: LDA       #$27                     ; A9 27
  $92EF: JSR       $C00A                    ; 20 0A C0
  $92F2: LDA       #$F0                     ; A9 F0
  $92F4: STA       $0730                    ; 8D 30 07
  $92F7: STA       $0738                    ; 8D 38 07
  $92FA: STA       $0740                    ; 8D 40 07
  $92FD: STA       $0774                    ; 8D 74 07
  $9300: STA       $0778                    ; 8D 78 07
  $9303: STA       $07A8                    ; 8D A8 07
  $9306: STA       $07AC                    ; 8D AC 07
  $9309: RTS                                ; 60

sub_1_930A:
  $930A: LDX       $80                      ; A6 80
  $930C: BEQ       $9362                    ; F0 54
  $930E: DEX                                ; CA
  $930F: STX       $80                      ; 86 80
  $9311: LDA       $03                      ; A5 03
  $9313: ASL       A                        ; 0A
  $9314: TAX                                ; AA
  $9315: INX                                ; E8
  $9316: LDA       $63,X                    ; B5 63
  $9318: STA       $37                      ; 85 37
  $931A: DEX                                ; CA
  $931B: LDA       $63,X                    ; B5 63
  $931D: STA       $31                      ; 85 31
  $931F: SEC                                ; 38
  $9320: SBC       #$01                     ; E9 01
  $9322: AND       #$0F                     ; 29 0F
  $9324: CMP       #$0A                     ; C9 0A
  $9326: BCC       $934C                    ; 90 24
  $9328: SEC                                ; 38
  $9329: SBC       #$06                     ; E9 06
  $932B: STA       $32                      ; 85 32
  $932D: LDA       $31                      ; A5 31
  $932F: AND       #$F0                     ; 29 F0
  $9331: SEC                                ; 38
  $9332: SBC       #$10                     ; E9 10
  $9334: CMP       #$A0                     ; C9 A0
  $9336: BCC       $9352                    ; 90 1A
  $9338: SEC                                ; 38
  $9339: SBC       #$60                     ; E9 60
  $933B: STA       $31                      ; 85 31
  $933D: DEC       $37                      ; C6 37
  $933F: LDA       $37                      ; A5 37
  $9341: CMP       #$0A                     ; C9 0A
  $9343: BCS       $9357                    ; B0 12
  $9345: INX                                ; E8
  $9346: STA       $63,X                    ; 95 63
  $9348: DEX                                ; CA
  $9349: JMP       $934E                    ; 4C 4E 93
  $934C: STA       $32                      ; 85 32

sub_1_934E:
  $934E: LDA       $31                      ; A5 31
  $9350: AND       #$F0                     ; 29 F0
  $9352: ORA       $32                      ; 05 32
  $9354: STA       $63,X                    ; 95 63
  $9356: RTS                                ; 60
  $9357: LDA       #$00                     ; A9 00
  $9359: INX                                ; E8
  $935A: STA       $63,X                    ; 95 63
  $935C: DEX                                ; CA
  $935D: STA       $63,X                    ; 95 63
  $935F: JMP       $92E3                    ; 4C E3 92
  $9362: RTS                                ; 60
  ; $9363: 11421 bytes data/unreferenced (10365 non-zero)
  ;   A5 00 C9 11 F0 23 C9 97 90 1F C9 98 B0 1B C6 57

; =============================================================
; ===== PRG bank 2  CPU $8000-$BFFF  code bytes 4/16384  entry points 1
; =============================================================


sub_2_8000:
  $8000: ORA       $01,X                    ; 01 01
  $8002: ORA       $01,X                    ; 01 01
  ; $8004: 16380 bytes data/unreferenced (12106 non-zero)
  ;   02 02 02 02 03 03 03 03 A0 A1 A4 02 A2 A3 02 A5

; =============================================================
; ===== PRG bank 3  CPU $8000-$BFFF  code bytes 6/16384  entry points 1
; =============================================================


sub_3_8000:
  $8000: ORA       $01,X                    ; 01 01
  $8002: ORA       $01,X                    ; 01 01
  $8004: ORA       $02,X                    ; 01 02
  ; $8006: 16378 bytes data/unreferenced (14120 non-zero)
  ;   02 02 02 03 03 03 03 A0 A1 A4 02 A2 A3 02 A5 A6

; =============================================================
; ===== PRG bank 4  CPU $8000-$BFFF  code bytes 4/16384  entry points 1
; =============================================================


sub_4_8000:
  $8000: LDA       $8D,Y                    ; B1 8D
  $8002: ASL       $92,X                    ; 16 92
  ; $8004: 16380 bytes data/unreferenced (16235 non-zero)
  ;   3B A8 3A AC A0 98 80 9C FB 9F AC A4 78 B0 5C B6

; =============================================================
; ===== PRG bank 5  CPU $8000-$BFFF  code bytes 1/16384  entry points 1
; =============================================================


sub_5_8000:
  $8000: BRK                                ; 00
  ; $8001: 16383 bytes data/unreferenced (16236 non-zero)
  ;   00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00

; =============================================================
; ===== PRG bank 6  CPU $8000-$BFFF  code bytes 11/16384  entry points 1
; =============================================================


sub_6_8000:
  $8000: LDA       $057D                    ; AD 7D 05
  $8003: AND       #$03                     ; 29 03
  $8005: JSR       $E6C4                    ; 20 C4 E6
  $8008: ASL       $E580                    ; 0E 80 E5
  ; $800B: 16373 bytes data/unreferenced (16062 non-zero)
  ;   87 74 89 60 01 01 01 01 01 01 01 AE AA AA AA AA

; =============================================================
; ===== PRG bank 7  CPU $C000-$FFFF  code bytes 12154/16384  entry points 236
; =============================================================

  $C000: JMP       $D269                    ; 4C 69 D2
  $C003: RTI                                ; 40
  ; $C004: 3 bytes data/unreferenced (3 non-zero)
  ;   4C 65 DB

sub_7_C007:
  $C007: JMP       $8B50                    ; 4C 50 8B

sub_7_C00A:
  $C00A: JMP       $DBB6                    ; 4C B6 DB

sub_7_C00D:
  $C00D: JMP       $DB9C                    ; 4C 9C DB

sub_7_C010:
  $C010: STA       $3B                      ; 85 3B
  $C012: PHA                                ; 48
  $C013: LDA       #$00                     ; A9 00
  $C015: STA       $3A                      ; 85 3A
  $C017: PLA                                ; 68
  $C018: PHA                                ; 48
  $C019: INC       $FFFF                    ; EE FF FF
  $C01C: STA       $C000 ; MMC1 bank register ; 8D 00 C0
  $C01F: LSR       A                        ; 4A
  $C020: STA       $C000 ; MMC1 bank register ; 8D 00 C0
  $C023: LSR       A                        ; 4A
  $C024: STA       $C000 ; MMC1 bank register ; 8D 00 C0
  $C027: LSR       A                        ; 4A
  $C028: STA       $C000 ; MMC1 bank register ; 8D 00 C0
  $C02B: LSR       A                        ; 4A
  $C02C: STA       $C000 ; MMC1 bank register ; 8D 00 C0
  $C02F: LDA       $3A                      ; A5 3A
  $C031: BNE       $C013                    ; D0 E0
  $C033: PLA                                ; 68
  $C034: RTS                                ; 60

sub_7_C035:
  $C035: STA       $3B                      ; 85 3B
  $C037: PHA                                ; 48
  $C038: LDA       #$00                     ; A9 00
  $C03A: STA       $3A                      ; 85 3A
  $C03C: PLA                                ; 68
  $C03D: PHA                                ; 48
  $C03E: INC       $FFFF                    ; EE FF FF
  $C041: STA       $E000 ; MMC1 bank register ; 8D 00 E0
  $C044: LSR       A                        ; 4A
  $C045: STA       $E000 ; MMC1 bank register ; 8D 00 E0
  $C048: LSR       A                        ; 4A
  $C049: STA       $E000 ; MMC1 bank register ; 8D 00 E0
  $C04C: LSR       A                        ; 4A
  $C04D: STA       $E000 ; MMC1 bank register ; 8D 00 E0
  $C050: LSR       A                        ; 4A
  $C051: STA       $E000 ; MMC1 bank register ; 8D 00 E0
  $C054: LDA       $3A                      ; A5 3A
  $C056: BNE       $C038                    ; D0 E0
  $C058: PLA                                ; 68
  $C059: RTS                                ; 60

sub_7_C05A:
  $C05A: LDX       #$00                     ; A2 00
  $C05C: STX       $041B                    ; 8E 1B 04
  $C05F: STA       $8000 ; MMC1 bank register ; 8D 00 80
  $C062: LSR       A                        ; 4A
  $C063: STA       $8000 ; MMC1 bank register ; 8D 00 80
  $C066: LSR       A                        ; 4A
  $C067: STA       $8000 ; MMC1 bank register ; 8D 00 80
  $C06A: LSR       A                        ; 4A
  $C06B: STA       $8000 ; MMC1 bank register ; 8D 00 80
  $C06E: LSR       A                        ; 4A
  $C06F: STA       $8000 ; MMC1 bank register ; 8D 00 80
  $C072: LDA       $041B                    ; AD 1B 04
  $C075: BNE       $C0D2                    ; D0 5B
  $C077: RTS                                ; 60

sub_7_C078:
  $C078: LDX       #$00                     ; A2 00
  $C07A: STX       $041B                    ; 8E 1B 04
  $C07D: STA       $BFFF                    ; 8D FF BF
  $C080: LSR       A                        ; 4A
  $C081: STA       $BFFF                    ; 8D FF BF
  $C084: LSR       A                        ; 4A
  $C085: STA       $BFFF                    ; 8D FF BF
  $C088: LSR       A                        ; 4A
  $C089: STA       $BFFF                    ; 8D FF BF
  $C08C: LSR       A                        ; 4A
  $C08D: STA       $BFFF                    ; 8D FF BF
  $C090: LDA       $041B                    ; AD 1B 04
  $C093: BNE       $C0D2                    ; D0 3D
  $C095: RTS                                ; 60

sub_7_C096:
  $C096: LDX       #$00                     ; A2 00
  $C098: STX       $041B                    ; 8E 1B 04
  $C09B: STA       $C000 ; MMC1 bank register ; 8D 00 C0
  $C09E: LSR       A                        ; 4A
  $C09F: STA       $C000 ; MMC1 bank register ; 8D 00 C0
  $C0A2: LSR       A                        ; 4A
  $C0A3: STA       $C000 ; MMC1 bank register ; 8D 00 C0
  $C0A6: LSR       A                        ; 4A
  $C0A7: STA       $C000 ; MMC1 bank register ; 8D 00 C0
  $C0AA: LSR       A                        ; 4A
  $C0AB: STA       $C000 ; MMC1 bank register ; 8D 00 C0
  $C0AE: LDA       $041B                    ; AD 1B 04
  $C0B1: BNE       $C0D2                    ; D0 1F
  $C0B3: RTS                                ; 60

sub_7_C0B4:
  $C0B4: LDX       #$00                     ; A2 00
  $C0B6: STX       $041B                    ; 8E 1B 04
  $C0B9: STA       $E000 ; MMC1 bank register ; 8D 00 E0
  $C0BC: LSR       A                        ; 4A
  $C0BD: STA       $E000 ; MMC1 bank register ; 8D 00 E0
  $C0C0: LSR       A                        ; 4A
  $C0C1: STA       $E000 ; MMC1 bank register ; 8D 00 E0
  $C0C4: LSR       A                        ; 4A
  $C0C5: STA       $E000 ; MMC1 bank register ; 8D 00 E0
  $C0C8: LSR       A                        ; 4A
  $C0C9: STA       $E000 ; MMC1 bank register ; 8D 00 E0
  $C0CC: LDA       $041B                    ; AD 1B 04
  $C0CF: BNE       $C0D2                    ; D0 01
  $C0D1: RTS                                ; 60
  $C0D2: RTS                                ; 60
  ; $C0D3: 45 bytes data/unreferenced (33 non-zero)
  ;   2E 28 28 28 28 28 28 31 28 28 28 28 28 35 28 28
  $C100: SEI                                ; 78
  $C101: INC       $FFFF                    ; EE FF FF
  $C104: CLD                                ; D8
  $C105: LDY       #$00                     ; A0 00
  $C107: STY       $2000 ; PPUCTRL          ; 8C 00 20
  $C10A: STY       $2001 ; PPUMASK          ; 8C 01 20
  $C10D: STY       $4010                    ; 8C 10 40
  $C110: LDX       #$FF                     ; A2 FF
  $C112: TXS                                ; 9A
  $C113: LDA       $2002 ; PPUSTATUS        ; AD 02 20
  $C116: BPL       $C113                    ; 10 FB
  $C118: LDA       $2002 ; PPUSTATUS        ; AD 02 20
  $C11B: BMI       $C118                    ; 30 FB
  $C11D: LDA       $2002 ; PPUSTATUS        ; AD 02 20
  $C120: BPL       $C11D                    ; 10 FB
  $C122: JSR       $C154                    ; 20 54 C1
  $C125: LDA       #$1E                     ; A9 1E
  $C127: JSR       $C05A                    ; 20 5A C0
  $C12A: LDA       #$00                     ; A9 00
  $C12C: STA       $4010                    ; 8D 10 40
  $C12F: STA       $4015                    ; 8D 15 40
  $C132: LDA       #$40                     ; A9 40
  $C134: STA       $4017 ; JOY2             ; 8D 17 40
  $C137: LDA       #$00                     ; A9 00
  $C139: STA       $12                      ; 85 12
  $C13B: STA       $13                      ; 85 13
  $C13D: LDX       #$07                     ; A2 07
  $C13F: LDY       #$00                     ; A0 00
  $C141: STA       $12,Y                    ; 91 12
  $C143: INY                                ; C8
  $C144: BNE       $C141                    ; D0 FB
  $C146: INC       $13                      ; E6 13
  $C148: DEX                                ; CA
  $C149: BNE       $C13F                    ; D0 F4
  $C14B: LDA       #$50                     ; A9 50
  $C14D: STA       $00                      ; 85 00
  $C14F: STA       $01                      ; 85 01
  $C151: JMP       $DA13                    ; 4C 13 DA

sub_7_C154:
  $C154: LDA       #$00                     ; A9 00
  $C156: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $C159: STA       $2001 ; PPUMASK          ; 8D 01 20
  $C15C: RTS                                ; 60
  ; $C15D: 6 bytes data/unreferenced (6 non-zero)
  ;   C8 C8 C8 C8 C8 60

sub_7_C163:
  $C163: LSR       A                        ; 4A

sub_7_C164:
  $C164: LSR       A                        ; 4A
  $C165: LSR       A                        ; 4A
  $C166: LSR       A                        ; 4A
  $C167: LSR       A                        ; 4A
  $C168: RTS                                ; 60
  ; $C169: 23 bytes data/unreferenced (23 non-zero)
  ;   FE 80 83 F4 DA 81 82 80 84 85 86 83 FF FF FF FF
  $C180: LDA       #$10                     ; A9 10
  $C182: STA       $77                      ; 85 77
  $C184: LDA       #$80                     ; A9 80
  $C186: BIT       $2002 ; PPUSTATUS        ; 2C 02 20
  $C189: BEQ       $C184                    ; F0 F9
  $C18B: LDA       #$00                     ; A9 00
  $C18D: STA       $0386                    ; 8D 86 03
  $C190: LDA       $00                      ; A5 00
  $C192: CMP       #$10                     ; C9 10
  $C194: BEQ       $C20E                    ; F0 78
  $C196: CMP       #$90                     ; C9 90
  $C198: BEQ       $C211                    ; F0 77
  $C19A: JSR       $CAE1                    ; 20 E1 CA
  $C19D: LDA       #$10                     ; A9 10
  $C19F: STA       $77                      ; 85 77
  $C1A1: JSR       $CC77                    ; 20 77 CC
  $C1A4: JSR       $CECC                    ; 20 CC CE
  $C1A7: JSR       $D7F2                    ; 20 F2 D7
  $C1AA: JSR       $CA7E                    ; 20 7E CA
  $C1AD: JSR       $D79B                    ; 20 9B D7
  $C1B0: JSR       $C4E4                    ; 20 E4 C4
  $C1B3: LDA       #$20                     ; A9 20
  $C1B5: STA       $00                      ; 85 00
  $C1B7: STA       $01                      ; 85 01
  $C1B9: LDA       #$90                     ; A9 90
  $C1BB: STA       $77                      ; 85 77
  $C1BD: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $C1C0: STA       $0200                    ; 8D 00 02
  $C1C3: LDA       $0200                    ; AD 00 02
  $C1C6: BNE       $C1C3                    ; D0 FB
  $C1C8: LDA       #$FF                     ; A9 FF
  $C1CA: STA       $0200                    ; 8D 00 02
  $C1CD: JMP       $C214                    ; 4C 14 C2
  $C1D0: LDA       #$80                     ; A9 80
  $C1D2: BIT       $2002 ; PPUSTATUS        ; 2C 02 20
  $C1D5: BEQ       $C1D0                    ; F0 F9
  $C1D7: LDA       #$1E                     ; A9 1E
  $C1D9: JSR       $C05A                    ; 20 5A C0
  $C1DC: LDA       $01                      ; A5 01
  $C1DE: CMP       #$10                     ; C9 10
  $C1E0: BEQ       $C201                    ; F0 1F
  $C1E2: JSR       $D5DA                    ; 20 DA D5
  $C1E5: LDA       #$20                     ; A9 20
  $C1E7: JSR       $D39E                    ; 20 9E D3
  $C1EA: JMP       $C214                    ; 4C 14 C2
  $C1ED: LDA       $0100                    ; AD 00 01
  $C1F0: STA       $067D                    ; 8D 7D 06
  $C1F3: LDA       $0101                    ; AD 01 01
  $C1F6: STA       $06CD                    ; 8D CD 06
  $C1F9: LDA       #$1E                     ; A9 1E
  $C1FB: JSR       $C05A                    ; 20 5A C0
  $C1FE: JMP       $C20E                    ; 4C 0E C2
  $C201: LDA       #$01                     ; A9 01
  $C203: JSR       $C035                    ; 20 35 C0
  $C206: JSR       $959D                    ; 20 9D 95
  $C209: LDA       #$03                     ; A9 03
  $C20B: JSR       $C035                    ; 20 35 C0
  $C20E: JSR       $C458                    ; 20 58 C4
  $C211: JSR       $D442                    ; 20 42 D4
  $C214: LDA       $77                      ; A5 77
  $C216: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $C219: LDA       $78                      ; A5 78
  $C21B: STA       $2001 ; PPUMASK          ; 8D 01 20
  $C21E: LDA       $00                      ; A5 00
  $C220: STA       $01                      ; 85 01
  $C222: CMP       #$3D                     ; C9 3D
  $C224: BNE       $C229                    ; D0 03
  $C226: JMP       $E100                    ; 4C 00 E1
  $C229: LDA       $44                      ; A5 44
  $C22B: TAX                                ; AA
  $C22C: SEC                                ; 38
  $C22D: SBC       $7D                      ; E5 7D
  $C22F: STA       $43                      ; 85 43
  $C231: STX       $7D                      ; 86 7D
  $C233: LDA       $00                      ; A5 00
  $C235: BNE       $C23A                    ; D0 03
  $C237: JMP       $C3FC                    ; 4C FC C3
  $C23A: TAX                                ; AA
  $C23B: CMP       #$15                     ; C9 15
  $C23D: BCC       $C242                    ; 90 03
  $C23F: JMP       $C2F5                    ; 4C F5 C2
  $C242: CMP       #$11                     ; C9 11
  $C244: BNE       $C2A9                    ; D0 63
  $C246: JSR       $C4E4                    ; 20 E4 C4
  $C249: LDA       $02                      ; A5 02
  $C24B: BEQ       $C275                    ; F0 28
  $C24D: LDY       $58                      ; A4 58
  $C24F: LDA       #$08                     ; A9 08
  $C251: BIT       $3D                      ; 24 3D
  $C253: BEQ       $C262                    ; F0 0D
  $C255: CPY       #$BE                     ; C0 BE
  $C257: BEQ       $C275                    ; F0 1C
  $C259: LDA       #$6A                     ; A9 6A
  $C25B: JSR       $DBB6                    ; 20 B6 DB
  $C25E: LDX       #$BE                     ; A2 BE
  $C260: BNE       $C273                    ; D0 11
  $C262: LDA       #$04                     ; A9 04
  $C264: BIT       $3D                      ; 24 3D
  $C266: BEQ       $C275                    ; F0 0D
  $C268: CPY       #$CE                     ; C0 CE
  $C26A: BEQ       $C275                    ; F0 09
  $C26C: LDA       #$6A                     ; A9 6A
  $C26E: JSR       $DBB6                    ; 20 B6 DB
  $C271: LDX       #$CE                     ; A2 CE
  $C273: STX       $58                      ; 86 58
  $C275: LDA       #$10                     ; A9 10
  $C277: BIT       $3D                      ; 24 3D
  $C279: BEQ       $C2A9                    ; F0 2E
  $C27B: LDA       $05                      ; A5 05
  $C27D: BNE       $C2AD                    ; D0 2E
  $C27F: LDA       $02                      ; A5 02
  $C281: BEQ       $C2B8                    ; F0 35
  $C283: LDA       $58                      ; A5 58
  $C285: CMP       #$C8                     ; C9 C8
  $C287: BCC       $C2B8                    ; 90 2F
  $C289: STA       $05                      ; 85 05
  $C28B: LDA       #$6B                     ; A9 6B
  $C28D: JSR       $DBB6                    ; 20 B6 DB
  $C290: LDA       #$00                     ; A9 00
  $C292: JSR       $C0B4                    ; 20 B4 C0
  $C295: JSR       $AE18                    ; 20 18 AE
  $C298: LDA       #$12                     ; A9 12
  $C29A: STA       $00                      ; 85 00
  $C29C: STA       $01                      ; 85 01
  $C29E: LDA       #$23                     ; A9 23
  $C2A0: STA       $15                      ; 85 15
  $C2A2: LDA       #$08                     ; A9 08
  $C2A4: STA       $14                      ; 85 14
  $C2A6: JMP       $C3FC                    ; 4C FC C3
  $C2A9: LDA       #$00                     ; A9 00
  $C2AB: STA       $05                      ; 85 05
  $C2AD: LDA       #$01                     ; A9 01
  $C2AF: JSR       $C035                    ; 20 35 C0
  $C2B2: JSR       $9363                    ; 20 63 93
  $C2B5: JMP       $C3FC                    ; 4C FC C3
  $C2B8: LDA       #$00                     ; A9 00
  $C2BA: STA       $04                      ; 85 04
  $C2BC: JSR       $CA94                    ; 20 94 CA
  $C2BF: LDA       #$3D                     ; A9 3D
  $C2C1: STA       $00                      ; 85 00
  $C2C3: STA       $01                      ; 85 01
  $C2C5: JSR       $C154                    ; 20 54 C1
  $C2C8: LDX       #$FF                     ; A2 FF
  $C2CA: TXS                                ; 9A
  $C2CB: JMP       $E100                    ; 4C 00 E1

sub_7_C2CE:
  $C2CE: LDA       #$00                     ; A9 00
  $C2D0: JSR       $C035                    ; 20 35 C0
  $C2D3: JSR       $B3E2                    ; 20 E2 B3
  $C2D6: RTS                                ; 60

sub_7_C2D7:
  $C2D7: LDA       #$03                     ; A9 03
  $C2D9: JSR       $C035                    ; 20 35 C0
  $C2DC: JSR       $9B93                    ; 20 93 9B
  $C2DF: JSR       $96B4                    ; 20 B4 96
  $C2E2: JSR       $9761                    ; 20 61 97
  $C2E5: JSR       $A442                    ; 20 42 A4
  $C2E8: JSR       $A22C                    ; 20 2C A2
  $C2EB: RTS                                ; 60

sub_7_C2EC:
  $C2EC: LDA       #$01                     ; A9 01
  $C2EE: JSR       $C035                    ; 20 35 C0
  $C2F1: JSR       $95FB                    ; 20 FB 95
  $C2F4: RTS                                ; 60
  $C2F5: CMP       #$20                     ; C9 20
  $C2F7: BNE       $C33C                    ; D0 43
  $C2F9: STA       $01                      ; 85 01
  $C2FB: LDA       $4D                      ; A5 4D
  $C2FD: STA       $4E                      ; 85 4E
  $C2FF: JSR       $C4E4                    ; 20 E4 C4
  $C302: LDA       $0386                    ; AD 86 03
  $C305: BNE       $C339                    ; D0 32
  $C307: JSR       $C2CE                    ; 20 CE C2
  $C30A: JSR       $B6D0                    ; 20 D0 B6
  $C30D: LDA       #$01                     ; A9 01
  $C30F: JSR       $C035                    ; 20 35 C0
  $C312: JSR       $969D                    ; 20 9D 96
  $C315: LDA       $00                      ; A5 00
  $C317: BEQ       $C339                    ; F0 20
  $C319: JSR       $8000 ; MMC1 bank register ; 20 00 80
  $C31C: LDA       $01                      ; A5 01
  $C31E: CMP       #$60                     ; C9 60
  $C320: BEQ       $C339                    ; F0 17
  $C322: JSR       $C52F                    ; 20 2F C5
  $C325: LDA       #$03                     ; A9 03
  $C327: JSR       $C035                    ; 20 35 C0
  $C32A: JSR       $AAE4                    ; 20 E4 AA
  $C32D: JSR       $B94B                    ; 20 4B B9
  $C330: JSR       $C2D7                    ; 20 D7 C2
  $C333: JSR       $CECC                    ; 20 CC CE
  $C336: JSR       $C2EC                    ; 20 EC C2
  $C339: JMP       $C3FC                    ; 4C FC C3
  $C33C: AND       #$F0                     ; 29 F0
  $C33E: CMP       #$30                     ; C9 30
  $C340: BEQ       $C346                    ; F0 04
  $C342: CMP       #$40                     ; C9 40
  $C344: BNE       $C360                    ; D0 1A
  $C346: JSR       $C4E4                    ; 20 E4 C4
  $C349: LDA       #$10                     ; A9 10
  $C34B: BIT       $3D                      ; 24 3D
  $C34D: BEQ       $C35A                    ; F0 0B
  $C34F: LDA       #$50                     ; A9 50
  $C351: STA       $00                      ; 85 00
  $C353: STA       $01                      ; 85 01
  $C355: LDA       #$05                     ; A9 05
  $C357: JMP       $DA15                    ; 4C 15 DA
  $C35A: JSR       $C659                    ; 20 59 C6
  $C35D: JMP       $C3FC                    ; 4C FC C3
  $C360: CMP       #$60                     ; C9 60
  $C362: BNE       $C3AE                    ; D0 4A
  $C364: LDA       $4F                      ; A5 4F
  $C366: CMP       #$F0                     ; C9 F0
  $C368: BCS       $C36E                    ; B0 04
  $C36A: CMP       #$80                     ; C9 80
  $C36C: BCS       $C37C                    ; B0 0E
  $C36E: LDA       $3C                      ; A5 3C
  $C370: AND       #$01                     ; 29 01
  $C372: BNE       $C37C                    ; D0 08
  $C374: LDA       $40                      ; A5 40
  $C376: CMP       #$A0                     ; C9 A0
  $C378: BCS       $C37C                    ; B0 02
  $C37A: INC       $40                      ; E6 40
  $C37C: LDX       $4D                      ; A6 4D
  $C37E: LDA       $3C                      ; A5 3C
  $C380: AND       #$0F                     ; 29 0F
  $C382: BNE       $C38E                    ; D0 0A
  $C384: INX                                ; E8
  $C385: CPX       #$E0                     ; E0 E0
  $C387: BCC       $C38E                    ; 90 05
  $C389: LDA       #$FF                     ; A9 FF
  $C38B: JMP       $C2BA                    ; 4C BA C2
  $C38E: STX       $4D                      ; 86 4D
  $C390: STX       $4E                      ; 86 4E
  $C392: LDA       #$03                     ; A9 03
  $C394: JSR       $C035                    ; 20 35 C0
  $C397: JSR       $B94B                    ; 20 4B B9
  $C39A: JSR       $C2CE                    ; 20 CE C2
  $C39D: LDA       #$01                     ; A9 01
  $C39F: JSR       $C035                    ; 20 35 C0
  $C3A2: JSR       $8841                    ; 20 41 88
  $C3A5: JSR       $C2D7                    ; 20 D7 C2
  $C3A8: JSR       $C2EC                    ; 20 EC C2
  $C3AB: JMP       $C3FC                    ; 4C FC C3
  $C3AE: CMP       #$70                     ; C9 70
  $C3B0: BNE       $C3B8                    ; D0 06
  $C3B2: JSR       $C538                    ; 20 38 C5
  $C3B5: JMP       $C3FC                    ; 4C FC C3
  $C3B8: CPX       #$91                     ; E0 91
  $C3BA: BNE       $C3BF                    ; D0 03
  $C3BC: JMP       $C2AD                    ; 4C AD C2
  $C3BF: CPX       #$92                     ; E0 92
  $C3C1: BNE       $C3F1                    ; D0 2E
  $C3C3: LDA       $57                      ; A5 57
  $C3C5: BEQ       $C3CC                    ; F0 05
  $C3C7: DEC       $57                      ; C6 57
  $C3C9: JMP       $C2AD                    ; 4C AD C2
  $C3CC: JSR       $C4E4                    ; 20 E4 C4
  $C3CF: LDA       #$80                     ; A9 80
  $C3D1: BIT       $3D                      ; 24 3D
  $C3D3: BEQ       $C3EE                    ; F0 19
  $C3D5: LDA       #$6F                     ; A9 6F
  $C3D7: JSR       $D39E                    ; 20 9E D3
  $C3DA: LDA       #$F0                     ; A9 F0
  $C3DC: STA       $0764                    ; 8D 64 07
  $C3DF: STA       $0768                    ; 8D 68 07
  $C3E2: STA       $076C                    ; 8D 6C 07
  $C3E5: STA       $0770                    ; 8D 70 07
  $C3E8: INC       $00                      ; E6 00
  $C3EA: LDA       #$10                     ; A9 10
  $C3EC: STA       $57                      ; 85 57
  $C3EE: JMP       $C2AD                    ; 4C AD C2
  $C3F1: CPX       #$93                     ; E0 93
  $C3F3: BCC       $C3FC                    ; 90 07
  $C3F5: CPX       #$99                     ; E0 99
  $C3F7: BCS       $C3FC                    ; B0 03
  $C3F9: JMP       $C2AD                    ; 4C AD C2
  $C3FC: JSR       $CB96                    ; 20 96 CB
  $C3FF: JSR       $CAA1                    ; 20 A1 CA
  $C402: INC       $3C                      ; E6 3C
  $C404: LDA       #$01                     ; A9 01
  $C406: JSR       $C035                    ; 20 35 C0
  $C409: JSR       $924D                    ; 20 4D 92
  $C40C: LDA       #$03                     ; A9 03
  $C40E: JSR       $C035                    ; 20 35 C0
  $C411: LDA       $3C                      ; A5 3C
  $C413: AND       #$01                     ; 29 01
  $C415: CLC                                ; 18
  $C416: ADC       #$01                     ; 69 01
  $C418: STA       $30                      ; 85 30
  $C41A: LDX       $038D                    ; AE 8D 03
  $C41D: BEQ       $C420                    ; F0 01
  $C41F: DEX                                ; CA
  $C420: STX       $038D                    ; 8E 8D 03
  $C423: LDA       #$00                     ; A9 00
  $C425: JSR       $C035                    ; 20 35 C0
  $C428: JSR       $8B50                    ; 20 50 8B
  $C42B: INC       $48                      ; E6 48
  $C42D: LDA       $0200                    ; AD 00 02
  $C430: BNE       $C42B                    ; D0 F9
  $C432: LDA       #$FF                     ; A9 FF
  $C434: STA       $0200                    ; 8D 00 02
  $C437: LDA       $77                      ; A5 77
  $C439: AND       #$7F                     ; 29 7F
  $C43B: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $C43E: LDA       $75                      ; A5 75
  $C440: JSR       $C010                    ; 20 10 C0
  $C443: JMP       $C21E                    ; 4C 1E C2
  $C446: LDA       #$80                     ; A9 80
  $C448: BIT       $2002 ; PPUSTATUS        ; 2C 02 20
  $C44B: BEQ       $C446                    ; F0 F9
  $C44D: NOP                                ; EA
  $C44E: NOP                                ; EA
  $C44F: NOP                                ; EA
  $C450: LDA       #$80                     ; A9 80
  $C452: BIT       $2002 ; PPUSTATUS        ; 2C 02 20
  $C455: BNE       $C450                    ; D0 F9
  $C457: RTS                                ; 60

sub_7_C458:
  $C458: LDX       #$00                     ; A2 00
  $C45A: LDA       $058C,X                  ; BD 8C 05
  $C45D: STA       $0110,X                  ; 9D 10 01
  $C460: INX                                ; E8
  $C461: CPX       #$14                     ; E0 14
  $C463: BNE       $C45A                    ; D0 F5
  $C465: LDA       $05AA                    ; AD AA 05
  $C468: STA       $0130                    ; 8D 30 01
  $C46B: LDA       $05AB                    ; AD AB 05
  $C46E: STA       $0131                    ; 8D 31 01
  $C471: LDA       $05AC                    ; AD AC 05
  $C474: STA       $0132                    ; 8D 32 01
  $C477: LDA       $067D                    ; AD 7D 06
  $C47A: STA       $0133                    ; 8D 33 01
  $C47D: LDA       $06CD                    ; AD CD 06
  $C480: STA       $0134                    ; 8D 34 01
  $C483: LDX       #$00                     ; A2 00
  $C485: LDA       $0587,X                  ; BD 87 05
  $C488: STA       $0135,X                  ; 9D 35 01
  $C48B: INX                                ; E8
  $C48C: CPX       #$04                     ; E0 04
  $C48E: BNE       $C485                    ; D0 F5
  $C490: RTS                                ; 60
  ; $C491: 83 bytes data/unreferenced (80 non-zero)
  ;   A0 02 B1 16 C9 86 B0 4A A0 05 B1 16 C9 A8 90 42

sub_7_C4E4:
  $C4E4: LDX       #$01                     ; A2 01
  $C4E6: STX       $4016 ; JOY1             ; 8E 16 40
  $C4E9: DEX                                ; CA
  $C4EA: STX       $4016 ; JOY1             ; 8E 16 40
  $C4ED: LDX       #$08                     ; A2 08
  $C4EF: LDA       $4016 ; JOY1             ; AD 16 40
  $C4F2: STA       $31                      ; 85 31
  $C4F4: LSR       A                        ; 4A
  $C4F5: ORA       $31                      ; 05 31
  $C4F7: ROR       A                        ; 6A
  $C4F8: ROL       $3D                      ; 26 3D
  $C4FA: DEX                                ; CA
  $C4FB: BNE       $C4EF                    ; D0 F2
  $C4FD: LDX       #$01                     ; A2 01
  $C4FF: STX       $4017 ; JOY2             ; 8E 17 40
  $C502: DEX                                ; CA
  $C503: STX       $4017 ; JOY2             ; 8E 17 40
  $C506: LDX       #$08                     ; A2 08
  $C508: LDA       $4017 ; JOY2             ; AD 17 40
  $C50B: STA       $31                      ; 85 31
  $C50D: LSR       A                        ; 4A
  $C50E: ORA       $31                      ; 05 31
  $C510: ROR       A                        ; 6A
  $C511: ROL       $3E                      ; 26 3E
  $C513: DEX                                ; CA
  $C514: BNE       $C508                    ; D0 F2
  $C516: RTS                                ; 60

sub_7_C517:
  $C517: LDA       #$00                     ; A9 00
  $C519: LDX       #$08                     ; A2 08
  $C51B: LSR       $0380                    ; 4E 80 03
  $C51E: BCC       $C524                    ; 90 04
  $C520: CLC                                ; 18
  $C521: ADC       $0381                    ; 6D 81 03
  $C524: ROR       A                        ; 6A
  $C525: ROR       $0382                    ; 6E 82 03
  $C528: DEX                                ; CA
  $C529: BNE       $C51B                    ; D0 F0
  $C52B: STA       $0383                    ; 8D 83 03
  $C52E: RTS                                ; 60

sub_7_C52F:
  $C52F: LDA       #$01                     ; A9 01
  $C531: JSR       $C035                    ; 20 35 C0
  $C534: JSR       $8616                    ; 20 16 86
  $C537: RTS                                ; 60

sub_7_C538:
  $C538: LDA       $00                      ; A5 00
  $C53A: CMP       #$71                     ; C9 71
  $C53C: BNE       $C54B                    ; D0 0D
  $C53E: DEC       $57                      ; C6 57
  $C540: BNE       $C545                    ; D0 03
  $C542: INC       $00                      ; E6 00
  $C544: RTS                                ; 60
  $C545: LDX       #$0C                     ; A2 0C
  $C547: JSR       $C7B6                    ; 20 B6 C7
  $C54A: RTS                                ; 60
  $C54B: CMP       #$72                     ; C9 72
  $C54D: BNE       $C575                    ; D0 26
  $C54F: LDA       #$03                     ; A9 03
  $C551: JSR       $C035                    ; 20 35 C0
  $C554: LDA       #$00                     ; A9 00
  $C556: STA       $03                      ; 85 03
  $C558: STA       $57                      ; 85 57
  $C55A: INC       $3F                      ; E6 3F
  $C55C: JSR       $B94B                    ; 20 4B B9
  $C55F: LDA       $3F                      ; A5 3F
  $C561: CMP       #$65                     ; C9 65
  $C563: BCC       $C544                    ; 90 DF
  $C565: LDA       #$20                     ; A9 20
  $C567: STA       $4D                      ; 85 4D
  $C569: STA       $4E                      ; 85 4E
  $C56B: JSR       $B94B                    ; 20 4B B9
  $C56E: LDA       #$03                     ; A9 03
  $C570: STA       $57                      ; 85 57
  $C572: INC       $00                      ; E6 00
  $C574: RTS                                ; 60
  $C575: CMP       #$74                     ; C9 74
  $C577: BNE       $C582                    ; D0 09
  $C579: DEC       $57                      ; C6 57
  $C57B: BNE       $C544                    ; D0 C7
  $C57D: INC       $00                      ; E6 00
  $C57F: INC       $01                      ; E6 01
  $C581: RTS                                ; 60
  $C582: CMP       #$75                     ; C9 75
  $C584: BNE       $C544                    ; D0 BE
  $C586: INC       $57                      ; E6 57
  $C588: LDA       $57                      ; A5 57
  $C58A: CMP       #$08                     ; C9 08
  $C58C: BCS       $C599                    ; B0 0B
  $C58E: LDA       #$01                     ; A9 01
  $C590: JSR       $C035                    ; 20 35 C0
  $C593: LDX       #$0A                     ; A2 0A
  $C595: JSR       $C7B6                    ; 20 B6 C7
  $C598: RTS                                ; 60
  $C599: CMP       #$10                     ; C9 10
  $C59B: BCS       $C5A8                    ; B0 0B
  $C59D: LDA       #$03                     ; A9 03
  $C59F: JSR       $C035                    ; 20 35 C0
  $C5A2: LDX       #$08                     ; A2 08
  $C5A4: JSR       $C7B6                    ; 20 B6 C7
  $C5A7: RTS                                ; 60
  $C5A8: CMP       #$60                     ; C9 60
  $C5AA: BCS       $C5C3                    ; B0 17
  $C5AC: LDA       #$01                     ; A9 01
  $C5AE: JSR       $C035                    ; 20 35 C0
  $C5B1: LDX       #$00                     ; A2 00
  $C5B3: STA       $4D                      ; 85 4D
  $C5B5: STA       $4E                      ; 85 4E
  $C5B7: JSR       $C7B6                    ; 20 B6 C7
  $C5BA: LDA       #$03                     ; A9 03
  $C5BC: JSR       $C035                    ; 20 35 C0
  $C5BF: JSR       $B94B                    ; 20 4B B9
  $C5C2: RTS                                ; 60
  $C5C3: LDA       #$80                     ; A9 80
  $C5C5: STA       $00                      ; 85 00
  $C5C7: LDA       #$20                     ; A9 20
  $C5C9: STA       $57                      ; 85 57
  $C5CB: RTS                                ; 60
  ; $C5CC: 141 bytes data/unreferenced (136 non-zero)
  ;   A5 4E 18 69 01 C9 50 D0 0C A9 00 85 4D A5 40 38

sub_7_C659:
  $C659: LDA       #$03                     ; A9 03
  $C65B: JSR       $C035                    ; 20 35 C0
  $C65E: LDA       $00                      ; A5 00
  $C660: CMP       #$31                     ; C9 31
  $C662: BNE       $C6BA                    ; D0 56
  $C664: LDA       #$01                     ; A9 01
  $C666: STA       $03                      ; 85 03
  $C668: DEC       $3F                      ; C6 3F
  $C66A: LDA       $3F                      ; A5 3F
  $C66C: CMP       #$80                     ; C9 80
  $C66E: BNE       $C67A                    ; D0 0A
  $C670: LDA       #$30                     ; A9 30
  $C672: STA       $4D                      ; 85 4D
  $C674: STA       $4E                      ; 85 4E
  $C676: LDA       #$00                     ; A9 00
  $C678: STA       $49                      ; 85 49
  $C67A: LDA       $4D                      ; A5 4D
  $C67C: CMP       #$30                     ; C9 30
  $C67E: BNE       $C69E                    ; D0 1E
  $C680: LDX       $49                      ; A6 49
  $C682: CPX       #$30                     ; E0 30
  $C684: BCC       $C68E                    ; 90 08
  $C686: LDA       #$10                     ; A9 10
  $C688: STA       $4D                      ; 85 4D
  $C68A: STA       $4E                      ; 85 4E
  $C68C: BNE       $C69E                    ; D0 10
  $C68E: INX                                ; E8
  $C68F: STX       $49                      ; 86 49
  $C691: DEX                                ; CA
  $C692: LDA       $C771,X                  ; BD 71 C7
  $C695: STA       $31                      ; 85 31
  $C697: LDA       $40                      ; A5 40
  $C699: SEC                                ; 38
  $C69A: SBC       $31                      ; E5 31
  $C69C: STA       $40                      ; 85 40
  $C69E: JSR       $B94B                    ; 20 4B B9
  $C6A1: LDA       $3F                      ; A5 3F
  $C6A3: BNE       $C6B5                    ; D0 10
  $C6A5: LDX       #$04                     ; A2 04
  $C6A7: LDY       #$07                     ; A0 07
  $C6A9: STX       $18                      ; 86 18
  $C6AB: STY       $19                      ; 84 19
  $C6AD: JSR       $A647                    ; 20 47 A6
  $C6B0: INC       $00                      ; E6 00
  $C6B2: JMP       $C6BE                    ; 4C BE C6
  $C6B5: CMP       #$C0                     ; C9 C0
  $C6B7: BCC       $C6BE                    ; 90 05
  $C6B9: RTS                                ; 60
  $C6BA: CMP       #$32                     ; C9 32
  $C6BC: BNE       $C6E7                    ; D0 29
  $C6BE: JSR       $CA5C                    ; 20 5C CA
  $C6C1: LDA       #$12                     ; A9 12
  $C6C3: STA       $26                      ; 85 26
  $C6C5: LDX       #$70                     ; A2 70
  $C6C7: LDA       #$02                     ; A9 02
  $C6C9: JSR       $C710                    ; 20 10 C7
  $C6CC: JSR       $CA5C                    ; 20 5C CA
  $C6CF: LDA       $28                      ; A5 28
  $C6D1: LDY       #$00                     ; A0 00
  $C6D3: STA       $16,Y                    ; 91 16
  $C6D5: INY                                ; C8
  $C6D6: LDA       $16,Y                    ; B1 16
  $C6D8: BNE       $C6E2                    ; D0 08
  $C6DA: JSR       $A647                    ; 20 47 A6
  $C6DD: INC       $00                      ; E6 00
  $C6DF: JMP       $C6EE                    ; 4C EE C6
  $C6E2: CMP       #$C0                     ; C9 C0
  $C6E4: BCC       $C6EE                    ; 90 08
  $C6E6: RTS                                ; 60
  $C6E7: CMP       #$33                     ; C9 33
  $C6E9: BEQ       $C6EE                    ; F0 03
  $C6EB: JMP       $C7A1                    ; 4C A1 C7
  $C6EE: JSR       $CA6D                    ; 20 6D CA
  $C6F1: LDA       #$13                     ; A9 13
  $C6F3: STA       $26                      ; 85 26
  $C6F5: LDX       #$B0                     ; A2 B0
  $C6F7: LDA       #$03                     ; A9 03
  $C6F9: JSR       $C710                    ; 20 10 C7
  $C6FC: JSR       $CA6D                    ; 20 6D CA
  $C6FF: LDA       $28                      ; A5 28
  $C701: LDY       #$00                     ; A0 00
  $C703: STA       $16,Y                    ; 91 16
  $C705: INY                                ; C8
  $C706: LDA       $16,Y                    ; B1 16
  $C708: BNE       $C70F                    ; D0 05
  $C70A: JSR       $A647                    ; 20 47 A6
  $C70D: INC       $00                      ; E6 00
  $C70F: RTS                                ; 60

sub_7_C710:
  $C710: STA       $34                      ; 85 34
  $C712: STX       $31                      ; 86 31
  $C714: LDY       #$01                     ; A0 01
  $C716: LDA       $16,Y                    ; B1 16
  $C718: SEC                                ; 38
  $C719: SBC       #$01                     ; E9 01
  $C71B: STA       $16,Y                    ; 91 16
  $C71D: STA       $35                      ; 85 35
  $C71F: CMP       $31                      ; C5 31
  $C721: BNE       $C72F                    ; D0 0C
  $C723: LDA       #$30                     ; A9 30
  $C725: LDY       #$00                     ; A0 00
  $C727: STA       $16,Y                    ; 91 16
  $C729: LDY       #$03                     ; A0 03
  $C72B: LDA       #$00                     ; A9 00
  $C72D: STA       $16,Y                    ; 91 16
  $C72F: LDY       #$00                     ; A0 00
  $C731: LDA       $16,Y                    ; B1 16
  $C733: CMP       #$30                     ; C9 30
  $C735: BNE       $C75D                    ; D0 26
  $C737: LDY       #$03                     ; A0 03
  $C739: LDA       $16,Y                    ; B1 16
  $C73B: CMP       #$30                     ; C9 30
  $C73D: BCC       $C748                    ; 90 09
  $C73F: LDA       #$10                     ; A9 10
  $C741: LDY       #$00                     ; A0 00
  $C743: STA       $16,Y                    ; 91 16
  $C745: JMP       $C75D                    ; 4C 5D C7
  $C748: CLC                                ; 18
  $C749: ADC       #$01                     ; 69 01
  $C74B: STA       $16,Y                    ; 91 16
  $C74D: TAX                                ; AA
  $C74E: DEX                                ; CA
  $C74F: LDA       $C771,X                  ; BD 71 C7
  $C752: STA       $31                      ; 85 31
  $C754: LDY       #$02                     ; A0 02
  $C756: LDA       $16,Y                    ; B1 16
  $C758: SEC                                ; 38
  $C759: SBC       $31                      ; E5 31
  $C75B: STA       $16,Y                    ; 91 16
  $C75D: LDY       #$00                     ; A0 00
  $C75F: LDA       $16,Y                    ; B1 16
  $C761: STA       $28                      ; 85 28
  $C763: LDA       #$00                     ; A9 00
  $C765: STA       $27                      ; 85 27
  $C767: LDY       #$02                     ; A0 02
  $C769: LDA       $16,Y                    ; B1 16
  $C76B: STA       $36                      ; 85 36
  $C76D: JSR       $B987                    ; 20 87 B9
  $C770: RTS                                ; 60
  ; $C771: 48 bytes data/unreferenced (42 non-zero)
  ;   08 07 06 05 04 04 04 04 03 03 03 03 02 02 02 02
  $C7A1: CMP       #$35                     ; C9 35
  $C7A3: BEQ       $C7A8                    ; F0 03
  $C7A5: JMP       $C8D4                    ; 4C D4 C8
  $C7A8: LDA       $3C                      ; A5 3C
  $C7AA: LSR       A                        ; 4A
  $C7AB: LSR       A                        ; 4A
  $C7AC: LSR       A                        ; 4A
  $C7AD: AND       #$06                     ; 29 06
  $C7AF: TAX                                ; AA
  $C7B0: JSR       $C7B6                    ; 20 B6 C7
  $C7B3: JMP       $C812                    ; 4C 12 C8

sub_7_C7B6:
  $C7B6: LDA       #$01                     ; A9 01
  $C7B8: JSR       $C035                    ; 20 35 C0
  $C7BB: LDA       $979E,X                  ; BD 9E 97
  $C7BE: STA       $12                      ; 85 12
  $C7C0: INX                                ; E8
  $C7C1: LDA       $979E,X                  ; BD 9E 97
  $C7C4: STA       $13                      ; 85 13
  $C7C6: LDX       #$00                     ; A2 00
  $C7C8: LDY       #$00                     ; A0 00
  $C7CA: LDA       $12,Y                    ; B1 12
  $C7CC: STA       $26                      ; 85 26
  $C7CE: INY                                ; C8
  $C7CF: LDA       $12,Y                    ; B1 12
  $C7D1: STA       $31                      ; 85 31
  $C7D3: LDA       $03BC                    ; AD BC 03
  $C7D6: CLC                                ; 18
  $C7D7: ADC       $31                      ; 65 31
  $C7D9: STA       $0748,X                  ; 9D 48 07
  $C7DC: INX                                ; E8
  $C7DD: INY                                ; C8
  $C7DE: LDA       $12,Y                    ; B1 12
  $C7E0: STA       $0748,X                  ; 9D 48 07
  $C7E3: CMP       #$FE                     ; C9 FE
  $C7E5: BNE       $C7EE                    ; D0 07
  $C7E7: DEX                                ; CA
  $C7E8: LDA       #$F0                     ; A9 F0
  $C7EA: STA       $0748,X                  ; 9D 48 07
  $C7ED: INX                                ; E8
  $C7EE: INX                                ; E8
  $C7EF: INY                                ; C8
  $C7F0: LDA       $12,Y                    ; B1 12
  $C7F2: STA       $0748,X                  ; 9D 48 07
  $C7F5: INX                                ; E8
  $C7F6: INY                                ; C8
  $C7F7: LDA       $12,Y                    ; B1 12
  $C7F9: STA       $31                      ; 85 31
  $C7FB: LDA       $03BB                    ; AD BB 03
  $C7FE: CLC                                ; 18
  $C7FF: ADC       $31                      ; 65 31
  $C801: STA       $0748,X                  ; 9D 48 07
  $C804: INX                                ; E8
  $C805: INY                                ; C8
  $C806: DEC       $26                      ; C6 26
  $C808: LDA       $26                      ; A5 26
  $C80A: BNE       $C7CF                    ; D0 C3
  $C80C: LDA       #$03                     ; A9 03
  $C80E: JSR       $C035                    ; 20 35 C0
  $C811: RTS                                ; 60
  $C812: LDA       $3C                      ; A5 3C
  $C814: AND       #$01                     ; 29 01
  $C816: BNE       $C81B                    ; D0 03
  $C818: DEC       $03BB                    ; CE BB 03
  $C81B: LDA       $03BB                    ; AD BB 03
  $C81E: CMP       #$98                     ; C9 98
  $C820: BCS       $C830                    ; B0 0E
  $C822: LDA       #$00                     ; A9 00
  $C824: STA       $03                      ; 85 03
  $C826: DEC       $3F                      ; C6 3F
  $C828: JSR       $B94B                    ; 20 4B B9
  $C82B: LDA       $03BB                    ; AD BB 03
  $C82E: CMP       #$90                     ; C9 90
  $C830: BCS       $C8AA                    ; B0 78
  $C832: LDX       $03CC                    ; AE CC 03
  $C835: CPX       #$60                     ; E0 60
  $C837: BCS       $C848                    ; B0 0F
  $C839: INX                                ; E8
  $C83A: INX                                ; E8
  $C83B: STX       $03CC                    ; 8E CC 03
  $C83E: LDX       #$C2                     ; A2 C2
  $C840: LDY       #$C9                     ; A0 C9
  $C842: JSR       $C88D                    ; 20 8D C8
  $C845: JMP       $C8AA                    ; 4C AA C8
  $C848: CMP       #$70                     ; C9 70
  $C84A: BCC       $C856                    ; 90 0A
  $C84C: LDX       #$DB                     ; A2 DB
  $C84E: LDY       #$C9                     ; A0 C9
  $C850: JSR       $C88D                    ; 20 8D C8
  $C853: JMP       $C8AA                    ; 4C AA C8
  $C856: CMP       #$64                     ; C9 64
  $C858: BCC       $C84C                    ; 90 F2
  $C85A: CMP       #$6C                     ; C9 6C
  $C85C: BCS       $C862                    ; B0 04
  $C85E: CMP       #$68                     ; C9 68
  $C860: BCS       $C883                    ; B0 21
  $C862: LDX       #$F1                     ; A2 F1
  $C864: LDY       #$C9                     ; A0 C9
  $C866: JSR       $C88D                    ; 20 8D C8
  $C869: JSR       $CA6D                    ; 20 6D CA
  $C86C: LDA       #$10                     ; A9 10
  $C86E: STA       $03D3                    ; 8D D3 03
  $C871: JSR       $A908                    ; 20 08 A9
  $C874: LDA       $03BB                    ; AD BB 03
  $C877: CMP       #$6F                     ; C9 6F
  $C879: BNE       $C8AA                    ; D0 2F
  $C87B: LDA       #$2A                     ; A9 2A
  $C87D: JSR       $DBB6                    ; 20 B6 DB
  $C880: JMP       $C8AA                    ; 4C AA C8
  $C883: LDX       #$0A                     ; A2 0A
  $C885: LDY       #$CA                     ; A0 CA
  $C887: JSR       $C88D                    ; 20 8D C8
  $C88A: JMP       $C8AA                    ; 4C AA C8

sub_7_C88D:
  $C88D: STX       $12                      ; 86 12
  $C88F: STY       $13                      ; 84 13
  $C891: LDA       #$43                     ; A9 43
  $C893: STA       $34                      ; 85 34
  $C895: STA       $03D1                    ; 8D D1 03
  $C898: LDA       #$10                     ; A9 10
  $C89A: STA       $29                      ; 85 29
  $C89C: STA       $35                      ; 85 35
  $C89E: LDA       $03CC                    ; AD CC 03
  $C8A1: STA       $36                      ; 85 36
  $C8A3: JSR       $CA6D                    ; 20 6D CA
  $C8A6: JSR       $BAD3                    ; 20 D3 BA
  $C8A9: RTS                                ; 60
  $C8AA: JSR       $9A77                    ; 20 77 9A
  $C8AD: JSR       $A250                    ; 20 50 A2
  $C8B0: LDA       $03BB                    ; AD BB 03
  $C8B3: CMP       #$65                     ; C9 65
  $C8B5: BNE       $C8D3                    ; D0 1C
  $C8B7: INC       $00                      ; E6 00
  $C8B9: LDX       #$00                     ; A2 00
  $C8BB: LDA       #$F0                     ; A9 F0
  $C8BD: STA       $07A8,X                  ; 9D A8 07
  $C8C0: INX                                ; E8
  $C8C1: LDA       #$FE                     ; A9 FE
  $C8C3: STA       $07A8,X                  ; 9D A8 07
  $C8C6: LDX       #$04                     ; A2 04
  $C8C8: LDA       #$F0                     ; A9 F0
  $C8CA: STA       $07A8,X                  ; 9D A8 07
  $C8CD: INX                                ; E8
  $C8CE: LDA       #$FE                     ; A9 FE
  $C8D0: STA       $07A8,X                  ; 9D A8 07
  $C8D3: RTS                                ; 60
  $C8D4: CMP       #$36                     ; C9 36
  $C8D6: BEQ       $C8DB                    ; F0 03
  $C8D8: JMP       $C95D                    ; 4C 5D C9
  $C8DB: LDA       $3F                      ; A5 3F
  $C8DD: CMP       #$8F                     ; C9 8F
  $C8DF: BCC       $C8E6                    ; 90 05
  $C8E1: LDX       #$08                     ; A2 08
  $C8E3: JMP       $C8F1                    ; 4C F1 C8
  $C8E6: CMP       #$8B                     ; C9 8B
  $C8E8: BCC       $C8EF                    ; 90 05
  $C8EA: LDX       #$0A                     ; A2 0A
  $C8EC: JMP       $C8F1                    ; 4C F1 C8
  $C8EF: LDX       #$0C                     ; A2 0C
  $C8F1: JSR       $C7B6                    ; 20 B6 C7
  $C8F4: DEC       $3F                      ; C6 3F
  $C8F6: LDA       $3F                      ; A5 3F
  $C8F8: CMP       #$78                     ; C9 78
  $C8FA: BNE       $C906                    ; D0 0A
  $C8FC: LDA       #$30                     ; A9 30
  $C8FE: STA       $4D                      ; 85 4D
  $C900: STA       $4E                      ; 85 4E
  $C902: LDA       #$00                     ; A9 00
  $C904: STA       $49                      ; 85 49
  $C906: LDA       $4D                      ; A5 4D
  $C908: CMP       #$30                     ; C9 30
  $C90A: BNE       $C92B                    ; D0 1F
  $C90C: LDX       $49                      ; A6 49
  $C90E: CPX       #$30                     ; E0 30
  $C910: BCC       $C91B                    ; 90 09
  $C912: LDA       #$10                     ; A9 10
  $C914: STA       $4D                      ; 85 4D
  $C916: STA       $4E                      ; 85 4E
  $C918: JMP       $C92B                    ; 4C 2B C9
  $C91B: INX                                ; E8
  $C91C: STX       $49                      ; 86 49
  $C91E: DEX                                ; CA
  $C91F: LDA       $C771,X                  ; BD 71 C7
  $C922: STA       $31                      ; 85 31
  $C924: LDA       $40                      ; A5 40
  $C926: SEC                                ; 38
  $C927: SBC       $31                      ; E5 31
  $C929: STA       $40                      ; 85 40
  $C92B: LDA       $3F                      ; A5 3F
  $C92D: CMP       #$4E                     ; C9 4E
  $C92F: BNE       $C934                    ; D0 03
  $C931: JSR       $BC0A                    ; 20 0A BC
  $C934: CMP       #$44                     ; C9 44
  $C936: BNE       $C953                    ; D0 1B
  $C938: LDA       #$00                     ; A9 00
  $C93A: STA       $4B                      ; 85 4B
  $C93C: STA       $4D                      ; 85 4D
  $C93E: STA       $4E                      ; 85 4E
  $C940: INC       $00                      ; E6 00
  $C942: LDA       #$10                     ; A9 10
  $C944: STA       $57                      ; 85 57
  $C946: LDA       #$F0                     ; A9 F0
  $C948: LDX       #$00                     ; A2 00
  $C94A: STA       $0730,X                  ; 9D 30 07
  $C94D: INX                                ; E8
  $C94E: LDA       #$FE                     ; A9 FE
  $C950: STA       $0730,X                  ; 9D 30 07
  $C953: JSR       $B94B                    ; 20 4B B9
  $C956: JSR       $9A3F                    ; 20 3F 9A
  $C959: JSR       $A250                    ; 20 50 A2
  $C95C: RTS                                ; 60
  $C95D: CMP       #$37                     ; C9 37
  $C95F: BNE       $C99D                    ; D0 3C
  $C961: LDA       $57                      ; A5 57
  $C963: BEQ       $C96E                    ; F0 09
  $C965: DEC       $57                      ; C6 57
  $C967: LDX       #$26                     ; A2 26
  $C969: LDY       #$CA                     ; A0 CA
  $C96B: JMP       $C999                    ; 4C 99 C9
  $C96E: LDA       $03CC                    ; AD CC 03
  $C971: CMP       #$88                     ; C9 88
  $C973: BCS       $C984                    ; B0 0F
  $C975: INC       $03CC                    ; EE CC 03
  $C978: LDA       #$D0                     ; A9 D0
  $C97A: STA       $03CA                    ; 8D CA 03
  $C97D: LDX       #$3C                     ; A2 3C
  $C97F: LDY       #$CA                     ; A0 CA
  $C981: JMP       $C999                    ; 4C 99 C9
  $C984: INC       $00                      ; E6 00
  $C986: LDA       #$00                     ; A9 00
  $C988: STA       $03CA                    ; 8D CA 03
  $C98B: LDA       #$40                     ; A9 40
  $C98D: STA       $42                      ; 85 42
  $C98F: LDA       #$10                     ; A9 10
  $C991: STA       $4D                      ; 85 4D
  $C993: STA       $4E                      ; 85 4E
  $C995: LDX       #$4F                     ; A2 4F
  $C997: LDY       #$CA                     ; A0 CA
  $C999: JSR       $C88D                    ; 20 8D C8
  $C99C: RTS                                ; 60
  $C99D: CMP       #$38                     ; C9 38
  $C99F: BNE       $C9BB                    ; D0 1A
  $C9A1: INC       $3F                      ; E6 3F
  $C9A3: LDA       $3F                      ; A5 3F
  $C9A5: CMP       #$60                     ; C9 60
  $C9A7: BCC       $C9B7                    ; 90 0E
  $C9A9: LDA       #$40                     ; A9 40
  $C9AB: STA       $00                      ; 85 00
  $C9AD: LDA       #$20                     ; A9 20
  $C9AF: STA       $4D                      ; 85 4D
  $C9B1: STA       $4E                      ; 85 4E
  $C9B3: LDA       #$03                     ; A9 03
  $C9B5: STA       $57                      ; 85 57
  $C9B7: JSR       $B94B                    ; 20 4B B9
  $C9BA: RTS                                ; 60
  $C9BB: AND       #$F0                     ; 29 F0
  $C9BD: CMP       #$40                     ; C9 40
  $C9BF: BNE       $C9BA                    ; D0 F9
  $C9C1: RTS                                ; 60
  ; $C9C2: 154 bytes data/unreferenced (137 non-zero)
  ;   08 30 00 05 31 08 00 32 08 08 33 08 10 34 10 01

sub_7_CA5C:
  $CA5C: LDX       #$BA                     ; A2 BA
  $CA5E: LDY       #$03                     ; A0 03
  $CA60: STX       $16                      ; 86 16
  $CA62: STY       $17                      ; 84 17
  $CA64: LDX       #$48                     ; A2 48
  $CA66: LDY       #$07                     ; A0 07
  $CA68: STX       $18                      ; 86 18
  $CA6A: STY       $19                      ; 84 19
  $CA6C: RTS                                ; 60

sub_7_CA6D:
  $CA6D: LDX       #$CA                     ; A2 CA
  $CA6F: LDY       #$03                     ; A0 03
  $CA71: STX       $16                      ; 86 16
  $CA73: STY       $17                      ; 84 17
  $CA75: LDX       #$7C                     ; A2 7C
  $CA77: LDY       #$07                     ; A0 07
  $CA79: STX       $18                      ; 86 18
  $CA7B: STY       $19                      ; 84 19
  $CA7D: RTS                                ; 60

sub_7_CA7E:
  $CA7E: LDA       #$01                     ; A9 01
  $CA80: JSR       $C035                    ; 20 35 C0
  $CA83: LDA       $03                      ; A5 03
  $CA85: ASL       A                        ; 0A
  $CA86: TAX                                ; AA
  $CA87: LDA       $9F46,X                  ; BD 46 9F
  $CA8A: STA       $0392                    ; 8D 92 03
  $CA8D: LDA       $9F47,X                  ; BD 47 9F
  $CA90: STA       $0393                    ; 8D 93 03
  $CA93: RTS                                ; 60

sub_7_CA94:
  $CA94: LDA       #$01                     ; A9 01
  $CA96: JSR       $C035                    ; 20 35 C0
  $CA99: JSR       $951F                    ; 20 1F 95
  $CA9C: LDA       #$03                     ; A9 03
  $CA9E: JMP       $C035                    ; 4C 35 C0

sub_7_CAA1:
  $CAA1: LDY       #$00                     ; A0 00
  $CAA3: LDA       $77                      ; A5 77
  $CAA5: AND       #$FE                     ; 29 FE
  $CAA7: TAX                                ; AA
  $CAA8: LDA       #$40                     ; A9 40
  $CAAA: BIT       $2002 ; PPUSTATUS        ; 2C 02 20
  $CAAD: BEQ       $CAA8                    ; F0 F9
  $CAAF: STY       $2005 ; PPUSCROLL        ; 8C 05 20
  $CAB2: STY       $2005 ; PPUSCROLL        ; 8C 05 20
  $CAB5: STX       $2000 ; PPUCTRL          ; 8E 00 20
  $CAB8: LDA       #$01                     ; A9 01
  $CABA: JMP       $C010                    ; 4C 10 C0
  ; $CABD: 36 bytes data/unreferenced (36 non-zero)
  ;   0F 0F 0F 0F 0F 0F 0F 0F 0F 0F 0F 0F 13 13 11 0F

sub_7_CAE1:
  $CAE1: LDA       #$01                     ; A9 01
  $CAE3: JSR       $C035                    ; 20 35 C0
  $CAE6: JSR       $9720                    ; 20 20 97
  $CAE9: LDX       #$00                     ; A2 00
  $CAEB: LDA       $9F46,X                  ; BD 46 9F
  $CAEE: STA       $0394                    ; 8D 94 03
  $CAF1: STA       $0396                    ; 8D 96 03
  $CAF4: STA       $0398                    ; 8D 98 03
  $CAF7: INX                                ; E8
  $CAF8: LDA       $9F46,X                  ; BD 46 9F

sub_7_CAFB:
  $CAFB: STA       $0395                    ; 8D 95 03
  $CAFE: STA       $0397                    ; 8D 97 03
  $CB01: STA       $0399                    ; 8D 99 03

sub_7_CB04:
  $CB04: LDX       $02                      ; A6 02
  $CB06: LDA       $CACF,X                  ; BD CF CA
  $CB09: JSR       $C078                    ; 20 78 C0
  $CB0C: LDX       $02                      ; A6 02
  $CB0E: LDA       $CABD,X                  ; BD BD CA
  $CB11: STA       $75                      ; 85 75
  $CB13: JSR       $C096                    ; 20 96 C0
  $CB16: LDA       $02                      ; A5 02
  $CB18: CMP       #$10                     ; C9 10
  $CB1A: BCS       $CB20                    ; B0 04
  $CB1C: LDA       #$02                     ; A9 02
  $CB1E: BNE       $CB22                    ; D0 02
  $CB20: LDA       #$03                     ; A9 03
  $CB22: JSR       $C035                    ; 20 35 C0
  $CB25: JSR       $D5C1                    ; 20 C1 D5
  $CB28: LDA       #$FF                     ; A9 FF
  $CB2A: STA       $0200                    ; 8D 00 02
  $CB2D: LDX       #$00                     ; A2 00
  $CB2F: LDA       #$FE                     ; A9 FE
  $CB31: STA       $0700,X                  ; 9D 00 07
  $CB34: INX                                ; E8
  $CB35: BNE       $CB31                    ; D0 FA
  $CB37: LDA       #$40                     ; A9 40
  $CB39: STA       $0707                    ; 8D 07 07
  $CB3C: STA       $3F                      ; 85 3F
  $CB3E: LDA       #$80                     ; A9 80
  $CB40: LDX       $02                      ; A6 02
  $CB42: CPX       #$0E                     ; E0 0E
  $CB44: BNE       $CB49                    ; D0 03
  $CB46: SEC                                ; 38
  $CB47: SBC       #$20                     ; E9 20
  $CB49: STA       $0704                    ; 8D 04 07
  $CB4C: STA       $40                      ; 85 40
  $CB4E: LDA       #$40                     ; A9 40
  $CB50: STA       $42                      ; 85 42
  $CB52: STA       $0706                    ; 8D 06 07
  $CB55: LDX       #$00                     ; A2 00
  $CB57: STX       $3D                      ; 86 3D
  $CB59: STX       $3E                      ; 86 3E
  $CB5B: STX       $0705                    ; 8E 05 07
  $CB5E: STX       $0386                    ; 8E 86 03
  $CB61: STX       $03A3                    ; 8E A3 03
  $CB64: DEX                                ; CA
  $CB65: STX       $74                      ; 86 74
  $CB67: JSR       $CB96                    ; 20 96 CB

sub_7_CB6A:
  $CB6A: LDA       #$04                     ; A9 04
  $CB6C: STA       $26                      ; 85 26
  $CB6E: LDA       $02                      ; A5 02
  $CB70: CMP       #$11                     ; C9 11
  $CB72: BEQ       $CB78                    ; F0 04
  $CB74: CMP       #$0C                     ; C9 0C
  $CB76: BCS       $CB7C                    ; B0 04
  $CB78: LDA       #$04                     ; A9 04
  $CB7A: BNE       $CB83                    ; D0 07
  $CB7C: SEC                                ; 38
  $CB7D: SBC       #$0C                     ; E9 0C
  $CB7F: TAX                                ; AA
  $CB80: LDA       $CB91,X                  ; BD 91 CB
  $CB83: STA       $31                      ; 85 31
  $CB85: LDA       $31                      ; A5 31
  $CB87: JSR       $DBB6                    ; 20 B6 DB
  $CB8A: INC       $31                      ; E6 31
  $CB8C: DEC       $26                      ; C6 26
  $CB8E: BNE       $CB85                    ; D0 F5
  $CB90: RTS                                ; 60
  ; $CB91: 5 bytes data/unreferenced (5 non-zero)
  ;   0C 10 08 04 14

sub_7_CB96:
  $CB96: LDA       #$AE                     ; A9 AE
  $CB98: STA       $0700                    ; 8D 00 07
  $CB9B: LDA       #$40                     ; A9 40
  $CB9D: STA       $0703                    ; 8D 03 07
  $CBA0: LDA       #$03                     ; A9 03
  $CBA2: STA       $0701                    ; 8D 01 07
  $CBA5: LDA       #$20                     ; A9 20
  $CBA7: STA       $0702                    ; 8D 02 07
  $CBAA: RTS                                ; 60
  ; $CBAB: 23 bytes data/unreferenced (23 non-zero)
  ;   8C 98 9C 96 98 FF 95 92 8F 8E FF 9C 8E 9F 8E 97

sub_7_CBC2:
  $CBC2: STA       $2006 ; PPUADDR          ; 8D 06 20
  $CBC5: STY       $2006 ; PPUADDR          ; 8C 06 20
  $CBC8: LDA       $CBAB,X                  ; BD AB CB
  $CBCB: CMP       #$FF                     ; C9 FF
  $CBCD: BEQ       $CBD6                    ; F0 07
  $CBCF: STA       $2007 ; PPUDATA          ; 8D 07 20
  $CBD2: INX                                ; E8
  $CBD3: JMP       $CBC8                    ; 4C C8 CB
  $CBD6: INX                                ; E8
  $CBD7: RTS                                ; 60
  ; $CBD8: 115 bytes data/unreferenced (115 non-zero)
  ;   E2 CB F7 CB 0C CC 21 CC 36 CC AE AA AA AA AF 01

sub_7_CC4B:
  $CC4B: LDY       #$00                     ; A0 00
  $CC4D: LDA       #$22                     ; A9 22
  $CC4F: LDX       #$C1                     ; A2 C1
  $CC51: JSR       $CC63                    ; 20 63 CC
  $CC54: LDA       #$22                     ; A9 22
  $CC56: LDX       #$E1                     ; A2 E1
  $CC58: JSR       $CC63                    ; 20 63 CC
  $CC5B: LDA       #$23                     ; A9 23
  $CC5D: LDX       #$01                     ; A2 01
  $CC5F: JSR       $CC63                    ; 20 63 CC
  $CC62: RTS                                ; 60

sub_7_CC63:
  $CC63: STA       $2006 ; PPUADDR          ; 8D 06 20
  $CC66: STX       $2006 ; PPUADDR          ; 8E 06 20
  $CC69: LDX       #$00                     ; A2 00
  $CC6B: LDA       $1E,Y                    ; B1 1E
  $CC6D: STA       $2007 ; PPUDATA          ; 8D 07 20
  $CC70: INY                                ; C8
  $CC71: INX                                ; E8
  $CC72: CPX       #$07                     ; E0 07
  $CC74: BCC       $CC6B                    ; 90 F5
  $CC76: RTS                                ; 60

sub_7_CC77:
  $CC77: LDA       #$00                     ; A9 00
  $CC79: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $CC7C: JSR       $CDDA                    ; 20 DA CD
  $CC7F: JSR       $CDE8                    ; 20 E8 CD
  $CC82: LDA       #$22                     ; A9 22
  $CC84: LDY       #$E9                     ; A0 E9
  $CC86: LDX       #$00                     ; A2 00
  $CC88: JSR       $CBC2                    ; 20 C2 CB
  $CC8B: LDA       #$23                     ; A9 23
  $CC8D: LDY       #$2A                     ; A0 2A
  $CC8F: JSR       $CBC2                    ; 20 C2 CB
  $CC92: LDA       $02                      ; A5 02
  $CC94: BEQ       $CC9D                    ; F0 07
  $CC96: LDA       #$23                     ; A9 23
  $CC98: LDY       #$63                     ; A0 63
  $CC9A: JSR       $CBC2                    ; 20 C2 CB
  $CC9D: LDA       $03                      ; A5 03
  $CC9F: ASL       A                        ; 0A
  $CCA0: TAX                                ; AA
  $CCA1: LDA       $CBD8,X                  ; BD D8 CB
  $CCA4: STA       $1E                      ; 85 1E
  $CCA6: INX                                ; E8
  $CCA7: LDA       $CBD8,X                  ; BD D8 CB
  $CCAA: STA       $1F                      ; 85 1F
  $CCAC: JSR       $CC4B                    ; 20 4B CC
  $CCAF: LDA       #$80                     ; A9 80
  $CCB1: BIT       $2002 ; PPUSTATUS        ; 2C 02 20
  $CCB4: BNE       $CCAF                    ; D0 F9
  $CCB6: LDA       #$80                     ; A9 80
  $CCB8: BIT       $2002 ; PPUSTATUS        ; 2C 02 20
  $CCBB: BEQ       $CCB6                    ; F0 F9
  $CCBD: JSR       $CDCB                    ; 20 CB CD
  $CCC0: JSR       $D8C7                    ; 20 C7 D8
  $CCC3: LDY       #$00                     ; A0 00
  $CCC5: LDA       #$0F                     ; A9 0F
  $CCC7: STA       $2007 ; PPUDATA          ; 8D 07 20
  $CCCA: LDA       $1E,Y                    ; B1 1E
  $CCCC: STA       $2007 ; PPUDATA          ; 8D 07 20
  $CCCF: INY                                ; C8
  $CCD0: LDA       $1E,Y                    ; B1 1E
  $CCD2: STA       $2007 ; PPUDATA          ; 8D 07 20
  $CCD5: INY                                ; C8
  $CCD6: LDA       $1E,Y                    ; B1 1E
  $CCD8: STA       $2007 ; PPUDATA          ; 8D 07 20
  $CCDB: INY                                ; C8
  $CCDC: CPY       #$09                     ; C0 09
  $CCDE: BCC       $CCC5                    ; 90 E5
  $CCE0: JSR       $D8A9                    ; 20 A9 D8
  $CCE3: LDA       #$04                     ; A9 04
  $CCE5: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $CCE8: LDA       #$00                     ; A9 00
  $CCEA: STA       $2001 ; PPUMASK          ; 8D 01 20
  $CCED: JSR       $CED3                    ; 20 D3 CE
  $CCF0: LDY       #$00                     ; A0 00
  $CCF2: JSR       $D19A                    ; 20 9A D1
  $CCF5: JSR       $D1B6                    ; 20 B6 D1
  $CCF8: LDX       #$62                     ; A2 62
  $CCFA: LDY       #$03                     ; A0 03
  $CCFC: STX       $24                      ; 86 24
  $CCFE: STY       $25                      ; 84 25
  $CD00: LDX       #$02                     ; A2 02
  $CD02: LDY       #$02                     ; A0 02
  $CD04: STX       $1C                      ; 86 1C
  $CD06: STY       $1D                      ; 84 1D
  $CD08: LDA       #$00                     ; A9 00
  $CD0A: STA       $2C                      ; 85 2C
  $CD0C: STA       $2E                      ; 85 2E
  $CD0E: STA       $2F                      ; 85 2F
  $CD10: LDA       $2E                      ; A5 2E
  $CD12: LDX       #$20                     ; A2 20
  $CD14: STX       $2006 ; PPUADDR          ; 8E 06 20
  $CD17: STA       $2006 ; PPUADDR          ; 8D 06 20
  $CD1A: LDA       #$00                     ; A9 00
  $CD1C: STA       $2D                      ; 85 2D
  $CD1E: LDY       $2C                      ; A4 2C
  $CD20: LDA       $1E,Y                    ; B1 1E
  $CD22: STA       $10                      ; 85 10
  $CD24: LDY       $2F                      ; A4 2F
  $CD26: STA       $1C,Y                    ; 91 1C
  $CD28: INC       $2F                      ; E6 2F
  $CD2A: LDA       #$00                     ; A9 00
  $CD2C: STA       $11                      ; 85 11
  $CD2E: ASL       $10                      ; 06 10
  $CD30: ROL       $11                      ; 26 11
  $CD32: ASL       $10                      ; 06 10
  $CD34: ROL       $11                      ; 26 11
  $CD36: LDA       $22                      ; A5 22
  $CD38: CLC                                ; 18
  $CD39: ADC       $10                      ; 65 10
  $CD3B: STA       $1A                      ; 85 1A
  $CD3D: LDA       $23                      ; A5 23
  $CD3F: ADC       $11                      ; 65 11
  $CD41: STA       $1B                      ; 85 1B
  $CD43: LDY       #$00                     ; A0 00
  $CD45: LDA       $1A,Y                    ; B1 1A
  $CD47: STA       $2007 ; PPUDATA          ; 8D 07 20
  $CD4A: INY                                ; C8
  $CD4B: LDA       $1A,Y                    ; B1 1A
  $CD4D: LDY       $2D                      ; A4 2D
  $CD4F: STA       $24,Y                    ; 91 24
  $CD51: INY                                ; C8
  $CD52: STY       $2D                      ; 84 2D
  $CD54: LDY       #$02                     ; A0 02
  $CD56: LDA       $1A,Y                    ; B1 1A
  $CD58: STA       $2007 ; PPUDATA          ; 8D 07 20
  $CD5B: INY                                ; C8
  $CD5C: LDA       $1A,Y                    ; B1 1A
  ; $CD5E: 109 bytes data/unreferenced (104 non-zero)
  ;   A4 2D 91 24 C8 84 2D A6 2C E8 86 2C A5 2D C9 16

sub_7_CDCB:
  $CDCB: LDA       $02                      ; A5 02
  $CDCD: ASL       A                        ; 0A
  $CDCE: TAX                                ; AA
  $CDCF: LDA       $CDFD,X                  ; BD FD CD
  $CDD2: STA       $1E                      ; 85 1E
  $CDD4: LDA       $CDFE,X                  ; BD FE CD
  $CDD7: STA       $1F                      ; 85 1F
  $CDD9: RTS                                ; 60

sub_7_CDDA:
  $CDDA: LDX       #$00                     ; A2 00
  $CDDC: LDA       #$22                     ; A9 22
  $CDDE: STA       $2006 ; PPUADDR          ; 8D 06 20
  $CDE1: LDA       #$C0                     ; A9 C0
  $CDE3: STA       $2006 ; PPUADDR          ; 8D 06 20
  $CDE6: BNE       $CDF4                    ; D0 0C

sub_7_CDE8:
  $CDE8: LDX       #$00                     ; A2 00
  $CDEA: LDA       #$26                     ; A9 26
  $CDEC: STA       $2006 ; PPUADDR          ; 8D 06 20
  $CDEF: LDA       #$C0                     ; A9 C0
  $CDF1: STA       $2006 ; PPUADDR          ; 8D 06 20
  $CDF4: LDA       #$01                     ; A9 01
  $CDF6: STA       $2007 ; PPUDATA          ; 8D 07 20
  $CDF9: INX                                ; E8
  $CDFA: BNE       $CDF6                    ; D0 FA
  $CDFC: RTS                                ; 60
  ; $CDFD: 207 bytes data/unreferenced (187 non-zero)
  ;   21 CE 2A CE 33 CE 3C CE 45 CE 4E CE 57 CE 60 CE

sub_7_CECC:
  $CECC: LDA       $44                      ; A5 44
  $CECE: AND       #$06                     ; 29 06
  $CED0: BEQ       $CEEA                    ; F0 18
  $CED2: RTS                                ; 60

sub_7_CED3:
  $CED3: LDA       $02                      ; A5 02
  $CED5: CMP       #$10                     ; C9 10
  $CED7: BEQ       $CEE1                    ; F0 08
  $CED9: CMP       #$11                     ; C9 11
  $CEDB: BEQ       $CEE5                    ; F0 08
  $CEDD: LDA       #$02                     ; A9 02
  $CEDF: BNE       $CEE7                    ; D0 06
  $CEE1: LDA       #$03                     ; A9 03
  $CEE3: BNE       $CEE7                    ; D0 02
  $CEE5: LDA       #$01                     ; A9 01
  $CEE7: JMP       $C0B4                    ; 4C B4 C0
  $CEEA: JSR       $CED3                    ; 20 D3 CE
  $CEED: LDA       $45                      ; A5 45
  $CEEF: CLC                                ; 18
  $CEF0: ADC       #$01                     ; 69 01
  $CEF2: ASL       A                        ; 0A
  $CEF3: TAY                                ; A8
  $CEF4: JSR       $D19A                    ; 20 9A D1
  $CEF7: LDA       $44                      ; A5 44
  $CEF9: JSR       $C164                    ; 20 64 C1
  $CEFC: STA       $0380                    ; 8D 80 03
  $CEFF: LDA       #$0B                     ; A9 0B
  $CF01: STA       $0381                    ; 8D 81 03
  $CF04: JSR       $C517                    ; 20 17 C5
  $CF07: LDA       $0382                    ; AD 82 03
  $CF0A: CLC                                ; 18
  $CF0B: ADC       $1E                      ; 65 1E
  $CF0D: STA       $1E                      ; 85 1E
  $CF0F: BCC       $CF13                    ; 90 02
  $CF11: INC       $1F                      ; E6 1F
  $CF13: JSR       $CFC8                    ; 20 C8 CF
  $CF16: LDX       #$0B                     ; A2 0B
  $CF18: LDY       #$00                     ; A0 00
  $CF1A: LDA       $1E,Y                    ; B1 1E
  $CF1C: STA       $24,Y                    ; 91 24
  $CF1E: INY                                ; C8
  $CF1F: DEX                                ; CA
  $CF20: BNE       $CF1A                    ; D0 F8
  $CF22: JSR       $D1B6                    ; 20 B6 D1
  $CF25: LDX       #$00                     ; A2 00
  $CF27: STX       $2C                      ; 86 2C
  $CF29: STX       $2D                      ; 86 2D
  $CF2B: LDY       $2C                      ; A4 2C
  $CF2D: LDA       $1E,Y                    ; B1 1E
  $CF2F: STA       $10                      ; 85 10
  $CF31: LDA       #$00                     ; A9 00
  $CF33: STA       $11                      ; 85 11
  $CF35: ASL       $10                      ; 06 10
  $CF37: ROL       $11                      ; 26 11
  $CF39: ASL       $10                      ; 06 10
  $CF3B: ROL       $11                      ; 26 11
  $CF3D: LDA       $22                      ; A5 22
  $CF3F: CLC                                ; 18
  $CF40: ADC       $10                      ; 65 10
  $CF42: STA       $1A                      ; 85 1A
  $CF44: LDA       $23                      ; A5 23
  $CF46: ADC       $11                      ; 65 11
  $CF48: STA       $1B                      ; 85 1B
  $CF4A: LDA       $44                      ; A5 44
  $CF4C: LSR       A                        ; 4A
  $CF4D: LSR       A                        ; 4A
  $CF4E: LSR       A                        ; 4A
  $CF4F: AND       #$01                     ; 29 01
  $CF51: TAY                                ; A8
  $CF52: LDX       $2D                      ; A6 2D
  $CF54: LDA       $1A,Y                    ; B1 1A
  $CF56: STA       $0362,X                  ; 9D 62 03
  $CF59: INY                                ; C8
  $CF5A: INY                                ; C8
  $CF5B: INX                                ; E8
  $CF5C: LDA       $1A,Y                    ; B1 1A
  $CF5E: STA       $0362,X                  ; 9D 62 03
  $CF61: INX                                ; E8
  $CF62: STX       $2D                      ; 86 2D
  $CF64: INC       $2C                      ; E6 2C
  $CF66: LDA       $2C                      ; A5 2C
  $CF68: CMP       #$0B                     ; C9 0B
  $CF6A: BCC       $CF2B                    ; 90 BF
  $CF6C: SEC                                ; 38
  $CF6D: LDA       $20                      ; A5 20
  $CF6F: SBC       #$40                     ; E9 40
  $CF71: STA       $20                      ; 85 20
  $CF73: BCS       $CF77                    ; B0 02
  $CF75: DEC       $21                      ; C6 21
  $CF77: JSR       $CF7B                    ; 20 7B CF
  $CF7A: RTS                                ; 60

sub_7_CF7B:
  $CF7B: LDA       $44                      ; A5 44
  $CF7D: AND       #$1E                     ; 29 1E
  $CF7F: BEQ       $CF82                    ; F0 01
  $CF81: RTS                                ; 60
  $CF82: LDX       #$78                     ; A2 78
  $CF84: LDY       #$03                     ; A0 03
  $CF86: STX       $24                      ; 86 24
  $CF88: STY       $25                      ; 84 25
  $CF8A: LDA       $44                      ; A5 44
  $CF8C: JSR       $C163                    ; 20 63 C1
  $CF8F: TAY                                ; A8
  $CF90: LDA       $20,Y                    ; B1 20
  $CF92: STA       $0378                    ; 8D 78 03
  $CF95: JSR       $CFC0                    ; 20 C0 CF
  $CF98: STA       $0379                    ; 8D 79 03
  $CF9B: JSR       $CFC0                    ; 20 C0 CF
  $CF9E: STA       $037A                    ; 8D 7A 03
  $CFA1: JSR       $CFC0                    ; 20 C0 CF
  $CFA4: STA       $037B                    ; 8D 7B 03
  $CFA7: JSR       $CFC0                    ; 20 C0 CF
  $CFAA: STA       $037C                    ; 8D 7C 03
  $CFAD: JSR       $CFC0                    ; 20 C0 CF
  $CFB0: STA       $037D                    ; 8D 7D 03
  $CFB3: JSR       $CFC0                    ; 20 C0 CF
  $CFB6: STA       $037E                    ; 8D 7E 03
  $CFB9: JSR       $CFC0                    ; 20 C0 CF
  $CFBC: STA       $037F                    ; 8D 7F 03
  $CFBF: RTS                                ; 60

sub_7_CFC0:
  $CFC0: TYA                                ; 98
  $CFC1: CLC                                ; 18
  $CFC2: ADC       #$08                     ; 69 08
  $CFC4: TAY                                ; A8
  $CFC5: LDA       $20,Y                    ; B1 20
  $CFC7: RTS                                ; 60

sub_7_CFC8:
  $CFC8: LDA       #$01                     ; A9 01
  $CFCA: BIT       $45                      ; 24 45
  $CFCC: BEQ       $CFD5                    ; F0 07
  $CFCE: LDX       #$02                     ; A2 02
  $CFD0: LDY       #$02                     ; A0 02
  $CFD2: JMP       $CFD9                    ; 4C D9 CF
  $CFD5: LDX       #$B2                     ; A2 B2
  $CFD7: LDY       #$02                     ; A0 02
  $CFD9: STX       $24                      ; 86 24
  $CFDB: STY       $25                      ; 84 25
  $CFDD: LDA       $44                      ; A5 44
  $CFDF: JSR       $C164                    ; 20 64 C1
  $CFE2: STA       $0380                    ; 8D 80 03
  $CFE5: LDA       #$0B                     ; A9 0B
  $CFE7: STA       $0381                    ; 8D 81 03
  $CFEA: JSR       $C517                    ; 20 17 C5
  $CFED: LDA       $24                      ; A5 24
  $CFEF: CLC                                ; 18
  $CFF0: ADC       $0382                    ; 6D 82 03
  $CFF3: STA       $24                      ; 85 24
  $CFF5: BCC       $CFF9                    ; 90 02
  $CFF7: INC       $25                      ; E6 25
  $CFF9: RTS                                ; 60
  ; $CFFA: 122 bytes data/unreferenced (118 non-zero)
  ;   88 D0 94 D0 A2 D0 B2 D0 C4 D0 D8 D0 EE D0 06 D1

sub_7_D074:
  $D074: AND       $86,X                    ; 21 86
  $D076: ORA       $87,Y                    ; 11 87
  $D078: ORA       $88,X                    ; 01 88
  $D07A: SBC       $88,Y                    ; F1 88
  $D07C: AND       $85,Y                    ; 31 85
  $D07E: SBC       $89,X                    ; E1 89
  $D080: CMP       $8A,Y                    ; D1 8A
  $D082: ORA       $87,Y                    ; 11 87
  $D084: CMP       $8B,X                    ; C1 8B
  $D086: LDA       $8C,Y                    ; B1 8C
  $D088: BRK                                ; 00
  ; $D089: 250 bytes data/unreferenced (237 non-zero)
  ;   88 20 95 90 8E 00 88 F0 88 40 84 00 88 40 93 A0

sub_7_D183:
  $D183: BCC       $D1B5                    ; 90 30
  $D185: STY       $10,X                    ; 94 10
  $D187: STX       $60,Y                    ; 96 60
  $D189: STA       $C0,Y                    ; 91 C0
  ; $D18B: 15 bytes data/unreferenced (15 non-zero)
  ;   8B D0 8A 10 87 30 94 10 96 B0 8C F0 88 40 84

sub_7_D19A:
  $D19A: LDA       $02                      ; A5 02
  $D19C: ASL       A                        ; 0A
  $D19D: TAX                                ; AA
  $D19E: LDA       $CFFA,X                  ; BD FA CF
  $D1A1: STA       $22                      ; 85 22
  $D1A3: LDA       $CFFB,X                  ; BD FB CF
  $D1A6: STA       $23                      ; 85 23
  $D1A8: LDA       $22,Y                    ; B1 22
  $D1AA: STA       $1E                      ; 85 1E
  $D1AC: STA       $20                      ; 85 20
  $D1AE: INY                                ; C8
  $D1AF: LDA       $22,Y                    ; B1 22
  $D1B1: STA       $1F                      ; 85 1F
  $D1B3: STA       $21                      ; 85 21
  $D1B5: RTS                                ; 60

sub_7_D1B6:
  $D1B6: LDA       $02                      ; A5 02
  $D1B8: CMP       #$0C                     ; C9 0C
  $D1BA: BCS       $D1C3                    ; B0 07
  $D1BC: LDX       #$00                     ; A2 00
  $D1BE: LDA       #$80                     ; A9 80
  $D1C0: JMP       $D1CF                    ; 4C CF D1
  $D1C3: SEC                                ; 38
  $D1C4: SBC       #$0C                     ; E9 0C
  $D1C6: ASL       A                        ; 0A
  $D1C7: TAY                                ; A8
  $D1C8: LDA       $D1D4,Y                  ; B9 D4 D1
  $D1CB: TAX                                ; AA
  $D1CC: LDA       $D1D5,Y                  ; B9 D5 D1
  $D1CF: STX       $22                      ; 86 22
  $D1D1: STA       $23                      ; 85 23
  $D1D3: RTS                                ; 60
  ; $D1D4: 104 bytes data/unreferenced (103 non-zero)
  ;   C0 96 20 A4 80 B1 00 80 01 80 19 80 A6 02 D0 01

sub_7_D23C:
  $D23C: ASL       $29                      ; 06 29
  ; $D23E: 15 bytes data/unreferenced (15 non-zero)
  ;   0F 85 35 E6 36 A5 36 C9 0A 90 09 A9 99 8D AA

sub_7_D24D:
  $D24D: ORA       $8D                      ; 05 8D
  ; $D24F: 16 bytes data/unreferenced (16 non-zero)
  ;   AB 05 60 A5 36 0A 0A 0A 0A 05 35 8D AB 05 A5 34

sub_7_D25F:
  $D25F: ASL       A                        ; 0A
  $D260: ASL       A                        ; 0A
  $D261: ASL       A                        ; 0A
  $D262: ASL       A                        ; 0A
  $D263: ORA       $33                      ; 05 33
  $D265: STA       $05AA                    ; 8D AA 05
  $D268: RTS                                ; 60
  $D269: PHA                                ; 48
  $D26A: TXA                                ; 8A
  $D26B: PHA                                ; 48
  $D26C: TYA                                ; 98
  $D26D: PHA                                ; 48
  $D26E: LDA       #$01                     ; A9 01
  $D270: STA       $3A                      ; 85 3A
  $D272: INC       $FFFF                    ; EE FF FF
  $D275: LDA       $2002 ; PPUSTATUS        ; AD 02 20
  $D278: LDA       #$00                     ; A9 00
  $D27A: STA       $2003 ; OAMADDR          ; 8D 03 20
  $D27D: LDA       #$07                     ; A9 07
  $D27F: STA       $4014 ; OAMDMA           ; 8D 14 40
  $D282: LDA       $01                      ; A5 01
  $D284: CMP       #$50                     ; C9 50
  $D286: BNE       $D28B                    ; D0 03
  $D288: JMP       $DABC                    ; 4C BC DA
  $D28B: LDY       #$00                     ; A0 00
  $D28D: STY       $0200                    ; 8C 00 02
  $D290: CMP       #$3D                     ; C9 3D
  $D292: BNE       $D297                    ; D0 03
  $D294: JMP       $E000 ; MMC1 bank register ; 4C 00 E0
  $D297: LDA       $00                      ; A5 00
  $D299: BNE       $D29E                    ; D0 03
  $D29B: JMP       $D382                    ; 4C 82 D3
  $D29E: CMP       #$12                     ; C9 12
  $D2A0: BNE       $D2AC                    ; D0 0A
  $D2A2: JSR       $D543                    ; 20 43 D5
  $D2A5: INC       $00                      ; E6 00
  $D2A7: INC       $01                      ; E6 01
  $D2A9: JMP       $D367                    ; 4C 67 D3
  $D2AC: CMP       #$13                     ; C9 13
  $D2AE: BNE       $D2B6                    ; D0 06
  $D2B0: JSR       $D42D                    ; 20 2D D4
  $D2B3: JMP       $D367                    ; 4C 67 D3
  $D2B6: CMP       #$20                     ; C9 20
  $D2B8: BNE       $D2C3                    ; D0 09
  $D2BA: JSR       $D7F2                    ; 20 F2 D7
  $D2BD: JSR       $D988                    ; 20 88 D9
  $D2C0: JMP       $D367                    ; 4C 67 D3
  $D2C3: CMP       #$34                     ; C9 34
  $D2C5: BNE       $D2CD                    ; D0 06
  $D2C7: JSR       $D73B                    ; 20 3B D7
  $D2CA: JMP       $D367                    ; 4C 67 D3
  $D2CD: AND       #$F0                     ; 29 F0
  $D2CF: CMP       #$40                     ; C9 40
  $D2D1: BNE       $D2EC                    ; D0 19
  $D2D3: LDA       #$01                     ; A9 01
  $D2D5: JSR       $C0B4                    ; 20 B4 C0
  $D2D8: JSR       $8C19                    ; 20 19 8C
  $D2DB: LDA       #$03                     ; A9 03
  $D2DD: JSR       $C0B4                    ; 20 B4 C0
  $D2E0: LDA       $00                      ; A5 00
  $D2E2: CMP       #$50                     ; C9 50
  $D2E4: BNE       $D2CA                    ; D0 E4
  $D2E6: JSR       $C154                    ; 20 54 C1
  $D2E9: JMP       $C14B                    ; 4C 4B C1
  $D2EC: CMP       #$60                     ; C9 60
  $D2EE: BNE       $D2F8                    ; D0 08
  $D2F0: LDA       #$01                     ; A9 01
  $D2F2: JSR       $C0B4                    ; 20 B4 C0
  $D2F5: JSR       $9D69                    ; 20 69 9D
  $D2F8: LDX       $00                      ; A6 00
  $D2FA: CPX       #$70                     ; E0 70
  $D2FC: BNE       $D304                    ; D0 06
  $D2FE: JSR       $D3BF                    ; 20 BF D3
  $D301: JMP       $D367                    ; 4C 67 D3
  $D304: CPX       #$73                     ; E0 73
  $D306: BEQ       $D30C                    ; F0 04
  $D308: CMP       #$80                     ; C9 80
  $D30A: BNE       $D31C                    ; D0 10
  $D30C: LDA       #$01                     ; A9 01
  $D30E: JSR       $C0B4                    ; 20 B4 C0
  $D311: JSR       $8C19                    ; 20 19 8C
  $D314: LDA       #$03                     ; A9 03
  $D316: JSR       $C0B4                    ; 20 B4 C0
  $D319: JMP       $D367                    ; 4C 67 D3
  $D31C: CPX       #$91                     ; E0 91
  $D31E: BNE       $D32B                    ; D0 0B
  $D320: JSR       $D42D                    ; 20 2D D4
  $D323: LDA       #$F0                     ; A9 F0
  $D325: STA       $07FC                    ; 8D FC 07
  $D328: JMP       $D367                    ; 4C 67 D3
  $D32B: CPX       #$93                     ; E0 93
  $D32D: BNE       $D339                    ; D0 0A
  $D32F: LDX       #$22                     ; A2 22
  $D331: LDY       #$E8                     ; A0 E8
  $D333: JSR       $D55E                    ; 20 5E D5
  $D336: JMP       $D367                    ; 4C 67 D3
  $D339: CPX       #$94                     ; E0 94
  $D33B: BNE       $D341                    ; D0 04
  $D33D: LDY       #$08                     ; A0 08
  $D33F: BNE       $D34F                    ; D0 0E
  $D341: CPX       #$95                     ; E0 95
  $D343: BNE       $D349                    ; D0 04
  $D345: LDY       #$28                     ; A0 28
  $D347: BNE       $D34F                    ; D0 06
  $D349: CPX       #$96                     ; E0 96
  $D34B: BNE       $D355                    ; D0 08
  $D34D: LDY       #$48                     ; A0 48
  $D34F: JSR       $D571                    ; 20 71 D5
  $D352: JMP       $D367                    ; 4C 67 D3
  $D355: CPX       #$98                     ; E0 98
  $D357: BNE       $D367                    ; D0 0E
  $D359: LDY       #$23                     ; A0 23
  $D35B: JSR       $D53D                    ; 20 3D D5
  $D35E: LDX       #$95                     ; A2 95
  $D360: LDY       #$D5                     ; A0 D5
  $D362: JSR       $D511                    ; 20 11 D5
  $D365: INC       $00                      ; E6 00
  $D367: LDA       #$01                     ; A9 01
  $D369: BIT       $45                      ; 24 45
  $D36B: BEQ       $D374                    ; F0 07
  $D36D: LDA       $77                      ; A5 77
  $D36F: ORA       #$01                     ; 09 01
  $D371: JMP       $D378                    ; 4C 78 D3
  $D374: LDA       $77                      ; A5 77
  $D376: AND       #$FE                     ; 29 FE
  $D378: STA       $77                      ; 85 77
  $D37A: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $D37D: LDA       $78                      ; A5 78
  $D37F: STA       $2001 ; PPUMASK          ; 8D 01 20
  $D382: LDX       $44                      ; A6 44
  $D384: STX       $2005 ; PPUSCROLL        ; 8E 05 20
  $D387: LDX       $46                      ; A6 46
  $D389: STX       $2005 ; PPUSCROLL        ; 8E 05 20
  $D38C: LDA       #$40                     ; A9 40
  $D38E: BIT       $2002 ; PPUSTATUS        ; 2C 02 20
  $D391: BNE       $D38C                    ; D0 F9
  $D393: LDA       $3B                      ; A5 3B
  $D395: JSR       $C0B4                    ; 20 B4 C0
  $D398: PLA                                ; 68
  $D399: TAY                                ; A8
  $D39A: PLA                                ; 68
  $D39B: TAX                                ; AA
  $D39C: PLA                                ; 68
  $D39D: RTI                                ; 40

sub_7_D39E:
  $D39E: PHA                                ; 48
  $D39F: JSR       $DB9C                    ; 20 9C DB
  $D3A2: PLA                                ; 68
  $D3A3: PHA                                ; 48
  $D3A4: JSR       $DBB6                    ; 20 B6 DB
  $D3A7: PLA                                ; 68
  $D3A8: CLC                                ; 18
  $D3A9: ADC       #$01                     ; 69 01
  $D3AB: PHA                                ; 48
  $D3AC: JSR       $DBB6                    ; 20 B6 DB
  $D3AF: PLA                                ; 68
  $D3B0: CLC                                ; 18
  $D3B1: ADC       #$01                     ; 69 01
  $D3B3: PHA                                ; 48
  $D3B4: JSR       $DBB6                    ; 20 B6 DB
  $D3B7: PLA                                ; 68
  $D3B8: CLC                                ; 18
  $D3B9: ADC       #$01                     ; 69 01
  $D3BB: JSR       $DBB6                    ; 20 B6 DB
  $D3BE: RTS                                ; 60

sub_7_D3BF:
  $D3BF: LDA       $3C                      ; A5 3C
  $D3C1: AND       #$01                     ; 29 01
  $D3C3: BNE       $D3E7                    ; D0 22
  $D3C5: DEC       $57                      ; C6 57
  $D3C7: LDX       $57                      ; A6 57
  $D3C9: BNE       $D3E7                    ; D0 1C
  $D3CB: JSR       $D73B                    ; 20 3B D7
  $D3CE: LDA       #$80                     ; A9 80
  $D3D0: STA       $57                      ; 85 57
  $D3D2: LDA       #$1C                     ; A9 1C
  $D3D4: JSR       $D39E                    ; 20 9E D3
  $D3D7: LDA       #$70                     ; A9 70
  $D3D9: STA       $03BB                    ; 8D BB 03
  $D3DC: LDA       #$00                     ; A9 00
  $D3DE: STA       $3F                      ; 85 3F
  $D3E0: LDA       #$40                     ; A9 40
  $D3E2: STA       $42                      ; 85 42
  $D3E4: JMP       $D406                    ; 4C 06 D4
  $D3E7: LDX       $57                      ; A6 57
  $D3E9: CPX       #$60                     ; E0 60
  $D3EB: BNE       $D3FE                    ; D0 11
  $D3ED: JSR       $C154                    ; 20 54 C1
  $D3F0: JSR       $D5DC                    ; 20 DC D5
  $D3F3: LDA       $77                      ; A5 77
  $D3F5: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $D3F8: LDA       $78                      ; A5 78
  $D3FA: STA       $2001 ; PPUMASK          ; 8D 01 20
  $D3FD: RTS                                ; 60
  $D3FE: BCS       $D40D                    ; B0 0D
  $D400: LDA       #$02                     ; A9 02
  $D402: BIT       $3C                      ; 24 3C
  $D404: BEQ       $D41A                    ; F0 14
  $D406: LDX       #$2F                     ; A2 2F
  $D408: LDY       #$D7                     ; A0 D7
  $D40A: JMP       $D6E6                    ; 4C E6 D6
  $D40D: LDA       #$02                     ; A9 02
  $D40F: BIT       $3C                      ; 24 3C
  $D411: BEQ       $D41A                    ; F0 07
  $D413: LDX       #$BA                     ; A2 BA
  $D415: LDY       #$CE                     ; A0 CE
  $D417: JMP       $D6E6                    ; 4C E6 D6
  $D41A: JSR       $D8C7                    ; 20 C7 D8
  $D41D: LDA       #$20                     ; A9 20
  $D41F: LDX       #$00                     ; A2 00
  $D421: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D424: INX                                ; E8
  $D425: CPX       #$10                     ; E0 10
  $D427: BCC       $D421                    ; 90 F8
  $D429: JSR       $D8BD                    ; 20 BD D8
  $D42C: RTS                                ; 60

sub_7_D42D:
  $D42D: LDA       #$F0                     ; A9 F0
  $D42F: STA       $07FC                    ; 8D FC 07
  $D432: LDA       #$01                     ; A9 01
  $D434: JSR       $C0B4                    ; 20 B4 C0
  $D437: LDA       #$0D                     ; A9 0D
  $D439: JSR       $8D5A                    ; 20 5A 8D
  $D43C: LDA       #$03                     ; A9 03
  $D43E: JSR       $C0B4                    ; 20 B4 C0
  $D441: RTS                                ; 60

sub_7_D442:
  $D442: INC       $00                      ; E6 00
  $D444: LDA       $02                      ; A5 02
  $D446: CMP       #$0C                     ; C9 0C
  $D448: BCC       $D44C                    ; 90 02
  $D44A: LDA       #$0C                     ; A9 0C
  $D44C: STA       $06                      ; 85 06
  $D44E: LDA       $00                      ; A5 00
  $D450: CMP       #$91                     ; C9 91
  $D452: BNE       $D464                    ; D0 10
  $D454: LDA       #$00                     ; A9 00
  $D456: JSR       $C0B4                    ; 20 B4 C0
  $D459: JSR       $AE18                    ; 20 18 AE
  $D45C: LDA       #$23                     ; A9 23
  $D45E: STA       $15                      ; 85 15
  $D460: LDA       #$08                     ; A9 08
  $D462: STA       $14                      ; 85 14
  $D464: JSR       $DB9C                    ; 20 9C DB
  $D467: JSR       $D5C1                    ; 20 C1 D5
  $D46A: LDA       #$6D                     ; A9 6D
  $D46C: JSR       $DBB6                    ; 20 B6 DB
  $D46F: LDA       #$6E                     ; A9 6E
  $D471: JSR       $DBB6                    ; 20 B6 DB
  $D474: LDA       #$00                     ; A9 00
  $D476: STA       $44                      ; 85 44
  $D478: STA       $2005 ; PPUSCROLL        ; 8D 05 20
  $D47B: STA       $46                      ; 85 46
  $D47D: STA       $2005 ; PPUSCROLL        ; 8D 05 20
  $D480: STA       $03AA                    ; 8D AA 03
  $D483: LDA       #$BE                     ; A9 BE
  $D485: STA       $58                      ; 85 58
  $D487: LDA       #$00                     ; A9 00
  $D489: JSR       $C078                    ; 20 78 C0
  $D48C: LDA       #$0D                     ; A9 0D
  $D48E: STA       $75                      ; 85 75
  $D490: JSR       $C096                    ; 20 96 C0
  $D493: LDA       #$03                     ; A9 03
  $D495: JSR       $C0B4                    ; 20 B4 C0
  $D498: LDA       #$20                     ; A9 20
  $D49A: STA       $2006 ; PPUADDR          ; 8D 06 20
  $D49D: LDA       #$00                     ; A9 00
  $D49F: STA       $2006 ; PPUADDR          ; 8D 06 20
  $D4A2: LDX       #$D1                     ; A2 D1
  $D4A4: LDY       #$92                     ; A0 92
  $D4A6: STX       $12                      ; 86 12
  $D4A8: STY       $13                      ; 84 13
  $D4AA: LDX       #$04                     ; A2 04
  $D4AC: LDY       #$00                     ; A0 00
  $D4AE: LDA       $12,Y                    ; B1 12
  $D4B0: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D4B3: INY                                ; C8
  $D4B4: BNE       $D4AE                    ; D0 F8
  $D4B6: INC       $13                      ; E6 13
  $D4B8: DEX                                ; CA
  $D4B9: BNE       $D4AE                    ; D0 F3
  $D4BB: LDA       #$23                     ; A9 23
  $D4BD: STA       $2006 ; PPUADDR          ; 8D 06 20
  $D4C0: LDA       #$C0                     ; A9 C0
  $D4C2: STA       $2006 ; PPUADDR          ; 8D 06 20
  $D4C5: LDX       #$00                     ; A2 00
  $D4C7: LDA       $9291,X                  ; BD 91 92
  $D4CA: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D4CD: INX                                ; E8
  $D4CE: CPX       #$40                     ; E0 40
  $D4D0: BCC       $D4C7                    ; 90 F5
  $D4D2: JSR       $D8C7                    ; 20 C7 D8
  $D4D5: LDX       #$00                     ; A2 00
  $D4D7: LDA       #$0F                     ; A9 0F
  $D4D9: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D4DC: LDA       $D5A9,X                  ; BD A9 D5
  $D4DF: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D4E2: INX                                ; E8
  $D4E3: LDA       $D5A9,X                  ; BD A9 D5
  $D4E6: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D4E9: INX                                ; E8
  $D4EA: LDA       $D5A9,X                  ; BD A9 D5
  $D4ED: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D4F0: INX                                ; E8
  $D4F1: CPX       #$18                     ; E0 18
  $D4F3: BCC       $D4D7                    ; 90 E2
  $D4F5: JSR       $D8BD                    ; 20 BD D8
  $D4F8: JSR       $D575                    ; 20 75 D5
  $D4FB: JSR       $CB96                    ; 20 96 CB
  $D4FE: JSR       $D78E                    ; 20 8E D7
  $D501: STA       $57                      ; 85 57
  $D503: LDA       $00                      ; A5 00
  $D505: CMP       #$91                     ; C9 91
  $D507: BEQ       $D52B                    ; F0 22
  $D509: LDA       $02                      ; A5 02
  $D50B: BNE       $D52E                    ; D0 21
  $D50D: LDX       #$88                     ; A2 88
  $D50F: LDY       #$D5                     ; A0 D5

sub_7_D511:
  $D511: STX       $12                      ; 86 12
  $D513: STY       $13                      ; 84 13
  $D515: LDA       #$23                     ; A9 23
  $D517: STA       $2006 ; PPUADDR          ; 8D 06 20
  $D51A: LDA       #$08                     ; A9 08
  $D51C: STA       $2006 ; PPUADDR          ; 8D 06 20
  $D51F: LDY       #$00                     ; A0 00
  $D521: LDA       $12,Y                    ; B1 12
  $D523: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D526: INY                                ; C8
  $D527: CPY       #$0D                     ; C0 0D
  $D529: BCC       $D521                    ; 90 F6
  $D52B: JSR       $D52F                    ; 20 2F D5
  $D52E: RTS                                ; 60

sub_7_D52F:
  $D52F: LDY       #$22                     ; A0 22
  $D531: LDA       #$EE                     ; A9 EE
  $D533: JSR       $D54D                    ; 20 4D D5
  $D536: LDY       #$23                     ; A0 23
  $D538: LDA       #$2E                     ; A9 2E
  $D53A: JSR       $D54D                    ; 20 4D D5

sub_7_D53D:
  $D53D: LDA       #$4E                     ; A9 4E
  $D53F: JSR       $D54D                    ; 20 4D D5
  $D542: RTS                                ; 60

sub_7_D543:
  $D543: LDY       #$23                     ; A0 23
  $D545: LDA       #$0E                     ; A9 0E
  $D547: JSR       $D54D                    ; 20 4D D5
  $D54A: JMP       $D52F                    ; 4C 2F D5

sub_7_D54D:
  $D54D: STY       $2006 ; PPUADDR          ; 8C 06 20
  $D550: STA       $2006 ; PPUADDR          ; 8D 06 20
  $D553: LDX       #$05                     ; A2 05
  $D555: LDA       #$01                     ; A9 01
  $D557: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D55A: DEX                                ; CA
  $D55B: BNE       $D557                    ; D0 FA
  $D55D: RTS                                ; 60

sub_7_D55E:
  $D55E: STX       $2006 ; PPUADDR          ; 8E 06 20
  $D561: STY       $2006 ; PPUADDR          ; 8C 06 20
  $D564: LDX       #$13                     ; A2 13
  $D566: LDA       #$01                     ; A9 01
  $D568: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D56B: DEX                                ; CA
  $D56C: BNE       $D568                    ; D0 FA
  $D56E: INC       $00                      ; E6 00
  $D570: RTS                                ; 60

sub_7_D571:
  $D571: LDX       #$23                     ; A2 23
  $D573: BNE       $D55E                    ; D0 E9

sub_7_D575:
  $D575: LDX       #$00                     ; A2 00
  $D577: LDA       #$F0                     ; A9 F0
  $D579: STA       $0700,X                  ; 9D 00 07
  $D57C: INX                                ; E8
  $D57D: LDA       #$FE                     ; A9 FE
  $D57F: STA       $0700,X                  ; 9D 00 07
  $D582: INX                                ; E8
  $D583: INX                                ; E8
  $D584: INX                                ; E8
  $D585: BNE       $D577                    ; D0 F0
  $D587: RTS                                ; 60
  ; $D588: 57 bytes data/unreferenced (56 non-zero)
  ;   90 8A 96 8E 01 9C 9D 8A 9B 9D 01 40 40 90 8A 96

sub_7_D5C1:
  $D5C1: LDA       #$90                     ; A9 90
  $D5C3: STA       $77                      ; 85 77
  $D5C5: LDA       #$18                     ; A9 18
  $D5C7: STA       $78                      ; 85 78
  $D5C9: JSR       $D78E                    ; 20 8E D7
  $D5CC: LDA       #$01                     ; A9 01
  $D5CE: JSR       $C035                    ; 20 35 C0
  $D5D1: JSR       $98BA                    ; 20 BA 98
  $D5D4: LDA       #$02                     ; A9 02
  $D5D6: JSR       $C035                    ; 20 35 C0
  $D5D9: RTS                                ; 60

sub_7_D5DA:
  $D5DA: INC       $00                      ; E6 00

sub_7_D5DC:
  $D5DC: JSR       $D5C1                    ; 20 C1 D5
  $D5DF: LDA       #$10                     ; A9 10
  $D5E1: STA       $4D                      ; 85 4D
  $D5E3: STA       $4E                      ; 85 4E
  $D5E5: STA       $03BA                    ; 8D BA 03
  $D5E8: STA       $03CA                    ; 8D CA 03
  $D5EB: LDX       #$01                     ; A2 01
  $D5ED: STX       $42                      ; 86 42
  $D5EF: INX                                ; E8
  $D5F0: STX       $03C1                    ; 8E C1 03
  $D5F3: INX                                ; E8
  $D5F4: STX       $03D1                    ; 8E D1 03
  $D5F7: LDA       #$80                     ; A9 80
  $D5F9: STA       $40                      ; 85 40
  $D5FB: STA       $03BC                    ; 8D BC 03
  $D5FE: STA       $03CC                    ; 8D CC 03
  $D601: LDA       #$F8                     ; A9 F8
  $D603: STA       $3F                      ; 85 3F
  $D605: STA       $03BB                    ; 8D BB 03
  $D608: STA       $03CB                    ; 8D CB 03
  $D60B: JSR       $C154                    ; 20 54 C1
  $D60E: LDA       #$03                     ; A9 03
  $D610: JSR       $C0B4                    ; 20 B4 C0
  $D613: LDA       #$11                     ; A9 11
  $D615: STA       $75                      ; 85 75
  $D617: JSR       $C096                    ; 20 96 C0
  $D61A: LDA       #$19                     ; A9 19
  $D61C: JSR       $C078                    ; 20 78 C0
  $D61F: LDX       #$0B                     ; A2 0B
  $D621: LDY       #$D7                     ; A0 D7
  $D623: STX       $12                      ; 86 12
  $D625: STY       $13                      ; 84 13
  $D627: JSR       $D6EA                    ; 20 EA D6
  $D62A: LDX       #$00                     ; A2 00
  $D62C: LDA       #$0F                     ; A9 0F
  $D62E: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D631: LDA       $D723,X                  ; BD 23 D7
  $D634: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D637: INX                                ; E8
  $D638: LDA       $D723,X                  ; BD 23 D7
  $D63B: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D63E: INX                                ; E8
  $D63F: LDA       $D723,X                  ; BD 23 D7
  $D642: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D645: INX                                ; E8
  $D646: CPX       #$0C                     ; E0 0C
  $D648: BCC       $D62C                    ; 90 E2
  $D64A: JSR       $D8BD                    ; 20 BD D8
  $D64D: LDX       #$61                     ; A2 61
  $D64F: LDY       #$8D                     ; A0 8D
  $D651: STX       $14                      ; 86 14
  $D653: STY       $15                      ; 84 15
  $D655: LDX       #$A1                     ; A2 A1
  $D657: LDY       #$91                     ; A0 91
  $D659: STX       $12                      ; 86 12
  $D65B: STY       $13                      ; 84 13
  $D65D: LDA       #$20                     ; A9 20
  $D65F: STA       $2006 ; PPUADDR          ; 8D 06 20
  $D662: LDA       #$00                     ; A9 00
  $D664: STA       $2006 ; PPUADDR          ; 8D 06 20
  $D667: LDY       #$00                     ; A0 00
  $D669: STY       $2C                      ; 84 2C
  $D66B: LDX       #$00                     ; A2 00
  $D66D: LDY       $2C                      ; A4 2C
  $D66F: LDA       $12,Y                    ; B1 12
  $D671: STA       $10                      ; 85 10
  $D673: LDA       #$00                     ; A9 00
  $D675: STA       $11                      ; 85 11
  $D677: ASL       $10                      ; 06 10
  $D679: ROL       $11                      ; 26 11
  $D67B: ASL       $10                      ; 06 10
  $D67D: ROL       $11                      ; 26 11
  $D67F: LDA       $14                      ; A5 14
  $D681: CLC                                ; 18
  $D682: ADC       $10                      ; 65 10
  $D684: STA       $1A                      ; 85 1A
  $D686: LDA       $15                      ; A5 15
  $D688: ADC       $11                      ; 65 11
  $D68A: STA       $1B                      ; 85 1B
  $D68C: LDY       #$00                     ; A0 00
  $D68E: LDA       $1A,Y                    ; B1 1A
  $D690: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D693: INY                                ; C8
  $D694: LDA       $1A,Y                    ; B1 1A
  $D696: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D699: INY                                ; C8
  $D69A: LDA       $1A,Y                    ; B1 1A
  $D69C: STA       $0202,X                  ; 9D 02 02
  $D69F: INY                                ; C8
  $D6A0: INX                                ; E8
  $D6A1: LDA       $1A,Y                    ; B1 1A
  $D6A3: STA       $0202,X                  ; 9D 02 02
  $D6A6: INY                                ; C8
  $D6A7: INX                                ; E8
  $D6A8: INC       $2C                      ; E6 2C
  $D6AA: CPX       #$20                     ; E0 20
  $D6AC: BCC       $D66D                    ; 90 BF
  $D6AE: LDX       #$00                     ; A2 00
  $D6B0: LDA       $0202,X                  ; BD 02 02
  $D6B3: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D6B6: INX                                ; E8
  $D6B7: LDA       $0202,X                  ; BD 02 02
  $D6BA: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D6BD: INX                                ; E8
  $D6BE: CPX       #$20                     ; E0 20
  $D6C0: BCC       $D6B0                    ; 90 EE
  $D6C2: LDY       $2C                      ; A4 2C
  $D6C4: CPY       #$F0                     ; C0 F0
  $D6C6: BCC       $D66B                    ; 90 A3
  $D6C8: LDA       #$23                     ; A9 23
  $D6CA: STA       $2006 ; PPUADDR          ; 8D 06 20
  $D6CD: LDA       #$C0                     ; A9 C0
  $D6CF: STA       $2006 ; PPUADDR          ; 8D 06 20
  $D6D2: LDX       #$00                     ; A2 00
  $D6D4: LDA       $9161,X                  ; BD 61 91
  $D6D7: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D6DA: INX                                ; E8
  $D6DB: CPX       #$40                     ; E0 40
  $D6DD: BCC       $D6D4                    ; 90 F5
  $D6DF: JSR       $D575                    ; 20 75 D5
  $D6E2: JSR       $CB96                    ; 20 96 CB
  $D6E5: RTS                                ; 60
  $D6E6: STX       $12                      ; 86 12
  $D6E8: STY       $13                      ; 84 13

sub_7_D6EA:
  $D6EA: JSR       $D8C7                    ; 20 C7 D8
  $D6ED: LDY       #$00                     ; A0 00
  $D6EF: LDA       #$0F                     ; A9 0F
  $D6F1: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D6F4: LDA       $12,Y                    ; B1 12
  $D6F6: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D6F9: INY                                ; C8
  $D6FA: LDA       $12,Y                    ; B1 12
  $D6FC: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D6FF: INY                                ; C8
  $D700: LDA       $12,Y                    ; B1 12
  $D702: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D705: INY                                ; C8
  $D706: CPY       #$0C                     ; C0 0C
  $D708: BCC       $D6EF                    ; 90 E5
  $D70A: RTS                                ; 60
  ; $D70B: 21 bytes data/unreferenced (21 non-zero)
  ;   20 32 21 20 32 17 20 21 17 10 11 16 20 27 06 20

sub_7_D720:
  $D720: ORA       $27,X                    ; 01 27
  $D722: JSR       $2720                    ; 20 20 27
  $D725: ASL       $15                      ; 06 15
  ; $D727: 20 bytes data/unreferenced (20 non-zero)
  ;   27 0B 20 27 01 2B 27 0F 21 12 01 21 12 07 31 01

sub_7_D73B:
  $D73B: LDX       #$0B                     ; A2 0B
  $D73D: LDY       #$D7                     ; A0 D7
  $D73F: STX       $12                      ; 86 12
  $D741: STY       $13                      ; 84 13
  $D743: JSR       $D8D2                    ; 20 D2 D8
  $D746: LDX       #$00                     ; A2 00
  $D748: LDA       #$0F                     ; A9 0F
  $D74A: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D74D: LDA       $D717,X                  ; BD 17 D7
  $D750: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D753: INX                                ; E8
  $D754: LDA       $D717,X                  ; BD 17 D7
  $D757: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D75A: INX                                ; E8
  $D75B: LDA       $D717,X                  ; BD 17 D7
  $D75E: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D761: INX                                ; E8
  $D762: CPX       #$0C                     ; E0 0C
  $D764: BCC       $D748                    ; 90 E2
  $D766: JSR       $D8BD                    ; 20 BD D8
  $D769: LDA       #$00                     ; A9 00
  $D76B: JSR       $C078                    ; 20 78 C0
  $D76E: LDA       #$80                     ; A9 80
  $D770: STA       $03BC                    ; 8D BC 03
  $D773: STA       $40                      ; 85 40
  $D775: LDA       #$F8                     ; A9 F8
  $D777: STA       $03BB                    ; 8D BB 03
  $D77A: STA       $3F                      ; 85 3F
  $D77C: LDA       #$00                     ; A9 00
  $D77E: STA       $03CC                    ; 8D CC 03
  $D781: LDA       #$20                     ; A9 20
  $D783: STA       $03CB                    ; 8D CB 03
  $D786: LDA       #$43                     ; A9 43
  $D788: STA       $03D1                    ; 8D D1 03
  $D78B: INC       $00                      ; E6 00
  $D78D: RTS                                ; 60

sub_7_D78E:
  $D78E: LDA       #$00                     ; A9 00
  $D790: STA       $46                      ; 85 46
  $D792: STA       $47                      ; 85 47
  $D794: STA       $44                      ; 85 44
  $D796: STA       $45                      ; 85 45
  $D798: STA       $7D                      ; 85 7D
  $D79A: RTS                                ; 60

sub_7_D79B:
  $D79B: JSR       $C154                    ; 20 54 C1
  $D79E: LDA       #$80                     ; A9 80
  $D7A0: BIT       $2002 ; PPUSTATUS        ; 2C 02 20
  $D7A3: BEQ       $D79E                    ; F0 F9
  $D7A5: JSR       $D8D2                    ; 20 D2 D8
  $D7A8: LDX       $0392                    ; AE 92 03
  $D7AB: LDY       $0393                    ; AC 93 03
  $D7AE: JSR       $D7D5                    ; 20 D5 D7
  $D7B1: LDX       $0394                    ; AE 94 03
  $D7B4: LDY       $0395                    ; AC 95 03
  $D7B7: JSR       $D7D5                    ; 20 D5 D7
  $D7BA: LDX       $0396                    ; AE 96 03
  $D7BD: LDY       $0397                    ; AC 97 03
  $D7C0: JSR       $D7D5                    ; 20 D5 D7
  $D7C3: LDX       $0398                    ; AE 98 03
  $D7C6: LDY       $0399                    ; AC 99 03
  $D7C9: JSR       $D7D5                    ; 20 D5 D7
  $D7CC: JSR       $D8BD                    ; 20 BD D8
  $D7CF: LDA       $77                      ; A5 77
  $D7D1: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $D7D4: RTS                                ; 60

sub_7_D7D5:
  $D7D5: STX       $24                      ; 86 24
  $D7D7: STY       $25                      ; 84 25
  $D7D9: LDY       #$00                     ; A0 00
  $D7DB: LDA       #$0F                     ; A9 0F
  $D7DD: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D7E0: LDA       $24,Y                    ; B1 24
  $D7E2: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D7E5: INY                                ; C8
  $D7E6: LDA       $24,Y                    ; B1 24
  $D7E8: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D7EB: INY                                ; C8
  $D7EC: LDA       $24,Y                    ; B1 24
  $D7EE: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D7F1: RTS                                ; 60

sub_7_D7F2:
  $D7F2: LDA       $44                      ; A5 44
  $D7F4: AND       #$06                     ; 29 06
  $D7F6: BEQ       $D80B                    ; F0 13
  $D7F8: LDA       #$00                     ; A9 00
  $D7FA: STA       $03A3                    ; 8D A3 03
  $D7FD: LDA       #$01                     ; A9 01
  $D7FF: JSR       $C0B4                    ; 20 B4 C0
  $D802: JSR       $9915                    ; 20 15 99
  $D805: LDA       #$03                     ; A9 03
  $D807: JSR       $C0B4                    ; 20 B4 C0
  $D80A: RTS                                ; 60
  $D80B: LDA       $03A3                    ; AD A3 03
  $D80E: BNE       $D7FD                    ; D0 ED
  $D810: LDA       #$FF                     ; A9 FF
  $D812: STA       $03A3                    ; 8D A3 03
  $D815: LDA       $77                      ; A5 77
  $D817: ORA       #$04                     ; 09 04
  $D819: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $D81C: LDA       $45                      ; A5 45
  $D81E: CLC                                ; 18
  $D81F: ADC       #$01                     ; 69 01
  $D821: AND       #$01                     ; 29 01
  $D823: ASL       A                        ; 0A
  $D824: ASL       A                        ; 0A
  $D825: CLC                                ; 18
  $D826: ADC       #$20                     ; 69 20
  $D828: STA       $2006 ; PPUADDR          ; 8D 06 20
  $D82B: LDA       $44                      ; A5 44
  $D82D: LSR       A                        ; 4A
  $D82E: LSR       A                        ; 4A
  $D82F: LSR       A                        ; 4A
  $D830: STA       $2006 ; PPUADDR          ; 8D 06 20
  $D833: LDY       #$00                     ; A0 00
  $D835: LDA       $0362,Y                  ; B9 62 03
  $D838: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D83B: INY                                ; C8
  $D83C: CPY       #$16                     ; C0 16
  $D83E: BCC       $D835                    ; 90 F5
  $D840: JSR       $D844                    ; 20 44 D8
  $D843: RTS                                ; 60

sub_7_D844:
  $D844: LDA       $44                      ; A5 44
  $D846: AND       #$1E                     ; 29 1E
  $D848: BEQ       $D84B                    ; F0 01
  $D84A: RTS                                ; 60
  $D84B: LDA       $45                      ; A5 45
  $D84D: CLC                                ; 18
  $D84E: ADC       #$01                     ; 69 01
  $D850: AND       #$01                     ; 29 01
  $D852: ASL       A                        ; 0A
  $D853: ASL       A                        ; 0A
  $D854: CLC                                ; 18
  $D855: ADC       #$23                     ; 69 23
  $D857: TAX                                ; AA
  $D858: LDA       $44                      ; A5 44
  $D85A: JSR       $C163                    ; 20 63 C1
  $D85D: CLC                                ; 18
  $D85E: ADC       #$C0                     ; 69 C0
  $D860: LDY       $77                      ; A4 77
  $D862: STY       $2000 ; PPUCTRL          ; 8C 00 20
  $D865: STX       $2006 ; PPUADDR          ; 8E 06 20
  $D868: STA       $2006 ; PPUADDR          ; 8D 06 20
  $D86B: LDY       $0378                    ; AC 78 03
  $D86E: STY       $2007 ; PPUDATA          ; 8C 07 20
  $D871: LDY       $0379                    ; AC 79 03
  $D874: JSR       $D89C                    ; 20 9C D8
  $D877: LDY       $037A                    ; AC 7A 03
  $D87A: JSR       $D89C                    ; 20 9C D8
  $D87D: LDY       $037B                    ; AC 7B 03
  $D880: JSR       $D89C                    ; 20 9C D8
  $D883: LDY       $037C                    ; AC 7C 03
  $D886: JSR       $D89C                    ; 20 9C D8
  $D889: LDY       $037D                    ; AC 7D 03
  $D88C: JSR       $D89C                    ; 20 9C D8
  $D88F: LDY       $037E                    ; AC 7E 03
  $D892: JSR       $D89C                    ; 20 9C D8
  $D895: LDY       $037F                    ; AC 7F 03
  $D898: JSR       $D89C                    ; 20 9C D8
  $D89B: RTS                                ; 60

sub_7_D89C:
  $D89C: STX       $2006 ; PPUADDR          ; 8E 06 20
  $D89F: CLC                                ; 18
  $D8A0: ADC       #$08                     ; 69 08
  $D8A2: STA       $2006 ; PPUADDR          ; 8D 06 20
  $D8A5: STY       $2007 ; PPUDATA          ; 8C 07 20
  $D8A8: RTS                                ; 60

sub_7_D8A9:
  $D8A9: LDA       #$0F                     ; A9 0F
  $D8AB: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D8AE: LDA       #$10                     ; A9 10
  $D8B0: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D8B3: LDA       #$11                     ; A9 11
  $D8B5: STA       $2007 ; PPUDATA          ; 8D 07 20
  $D8B8: LDA       #$16                     ; A9 16

sub_7_D8BA:
  $D8BA: STA       $2007 ; PPUDATA          ; 8D 07 20

sub_7_D8BD:
  $D8BD: JSR       $D8C7                    ; 20 C7 D8
  $D8C0: STY       $2006 ; PPUADDR          ; 8C 06 20
  $D8C3: STY       $2006 ; PPUADDR          ; 8C 06 20
  $D8C6: RTS                                ; 60

sub_7_D8C7:
  $D8C7: LDY       #$00                     ; A0 00
  $D8C9: LDX       #$3F                     ; A2 3F
  $D8CB: STX       $2006 ; PPUADDR          ; 8E 06 20
  $D8CE: STY       $2006 ; PPUADDR          ; 8C 06 20
  $D8D1: RTS                                ; 60

sub_7_D8D2:
  $D8D2: LDY       #$10                     ; A0 10
  $D8D4: BNE       $D8C9                    ; D0 F3
  $D8D6: ORA       #$07                     ; 09 07
  $D8D8: ASL       $06                      ; 06 06
  $D8DA: ORA       $05                      ; 05 05
  ; $D8DC: 57 bytes data/unreferenced (51 non-zero)
  ;   04 04 04 04 03 03 03 02 02 02 01 01 00 00 00 00

sub_7_D915:
  $D915: BRK                                ; 00
  ; $D916: 114 bytes data/unreferenced (95 non-zero)
  ;   01 00 00 00 00 00 00 FF FF FF FF FE FE FE FE FE

sub_7_D988:
  $D988: LDA       #$10                     ; A9 10
  $D98A: BIT       $3D                      ; 24 3D
  $D98C: BNE       $D995                    ; D0 07
  $D98E: LDA       #$00                     ; A9 00
  $D990: STA       $05                      ; 85 05
  $D992: JMP       $D9B4                    ; 4C B4 D9
  $D995: LDX       $05                      ; A6 05
  $D997: BNE       $D9B4                    ; D0 1B
  $D999: LDA       #$FF                     ; A9 FF
  $D99B: STA       $05                      ; 85 05
  $D99D: JSR       $CB6A                    ; 20 6A CB
  $D9A0: LDX       #$00                     ; A2 00
  $D9A2: LDA       $0386                    ; AD 86 03
  $D9A5: BNE       $D9B1                    ; D0 0A
  $D9A7: JSR       $DB9C                    ; 20 9C DB
  $D9AA: LDA       #$63                     ; A9 63
  $D9AC: JSR       $DBB6                    ; 20 B6 DB
  $D9AF: LDX       #$FF                     ; A2 FF
  $D9B1: STX       $0386                    ; 8E 86 03
  $D9B4: LDA       $FFDE                    ; AD DE FF
  $D9B7: BNE       $D9BA                    ; D0 01
  $D9B9: RTS                                ; 60
  $D9BA: LDA       #$08                     ; A9 08
  $D9BC: BIT       $3E                      ; 24 3E
  $D9BE: BEQ       $D9D6                    ; F0 16
  $D9C0: LDX       $03                      ; A6 03
  $D9C2: LDA       $6D,X                    ; B5 6D
  $D9C4: JSR       $C164                    ; 20 64 C1
  $D9C7: BEQ       $D9D6                    ; F0 0D
  $D9C9: TAY                                ; A8
  $D9CA: DEY                                ; 88
  $D9CB: LDA       $03                      ; A5 03
  $D9CD: ASL       A                        ; 0A
  $D9CE: TAX                                ; AA
  $D9CF: TYA                                ; 98
  $D9D0: STA       $64,X                    ; 95 64
  $D9D2: LDA       #$99                     ; A9 99
  $D9D4: STA       $63,X                    ; 95 63
  $D9D6: LDA       #$04                     ; A9 04
  $D9D8: BIT       $3E                      ; 24 3E
  $D9DA: BEQ       $D9F1                    ; F0 15
  $D9DC: LDX       $03                      ; A6 03
  $D9DE: LDA       $6D,X                    ; B5 6D
  $D9E0: AND       #$0F                     ; 29 0F
  $D9E2: BEQ       $D9F1                    ; F0 0D
  $D9E4: TAY                                ; A8
  $D9E5: DEY                                ; 88
  $D9E6: LDA       $03                      ; A5 03
  $D9E8: ASL       A                        ; 0A
  $D9E9: TAX                                ; AA
  $D9EA: TYA                                ; 98
  $D9EB: STA       $5A,X                    ; 95 5A
  $D9ED: LDA       #$99                     ; A9 99
  $D9EF: STA       $59,X                    ; 95 59
  $D9F1: LDA       #$80                     ; A9 80
  $D9F3: BIT       $3E                      ; 24 3E
  $D9F5: BEQ       $DA12                    ; F0 1B
  $D9F7: LDA       #$01                     ; A9 01
  $D9F9: JSR       $C0B4                    ; 20 B4 C0
  $D9FC: LDA       #$00                     ; A9 00
  $D9FE: STA       $04                      ; 85 04
  $DA00: JSR       $951F                    ; 20 1F 95
  $DA03: LDA       #$3D                     ; A9 3D
  $DA05: STA       $00                      ; 85 00
  $DA07: STA       $01                      ; 85 01
  $DA09: JSR       $C154                    ; 20 54 C1
  $DA0C: LDX       #$FF                     ; A2 FF
  $DA0E: TXS                                ; 9A
  $DA0F: JMP       $E100                    ; 4C 00 E1
  $DA12: RTS                                ; 60
  $DA13: LDA       #$00                     ; A9 00
  $DA15: STA       $0200                    ; 8D 00 02
  $DA18: JSR       $DB9C                    ; 20 9C DB
  $DA1B: LDA       #$00                     ; A9 00
  $DA1D: STA       $0201                    ; 8D 01 02
  $DA20: LDA       #$00                     ; A9 00
  $DA22: JSR       $C0B4                    ; 20 B4 C0
  $DA25: LDX       #$FF                     ; A2 FF
  $DA27: TXS                                ; 9A
  $DA28: JSR       $8B04                    ; 20 04 8B
  $DA2B: JSR       $8B1F                    ; 20 1F 8B
  $DA2E: LDA       #$00                     ; A9 00
  $DA30: STA       $020B                    ; 8D 0B 02
  $DA33: LDA       $0201                    ; AD 01 02
  $DA36: JSR       $8960                    ; 20 60 89
  $DA39: AND       $5CDA,X                  ; 3D DA 5C
  ; $DA3C: 59 bytes data/unreferenced (55 non-zero)
  ;   DA 20 2E 89 20 00 80 A9 00 20 78 C0 A9 03 20 96

sub_7_DA77:
  $DA77: LDA       #$00                     ; A9 00
  $DA79: JSR       $C078                    ; 20 78 C0
  $DA7C: LDA       #$01                     ; A9 01
  $DA7E: JSR       $C096                    ; 20 96 C0
  $DA81: JSR       $DAB6                    ; 20 B6 DA
  $DA84: LDA       $0200                    ; AD 00 02
  $DA87: JSR       $887B                    ; 20 7B 88
  $DA8A: JSR       $8AFB                    ; 20 FB 8A
  $DA8D: JMP       $DA8D                    ; 4C 8D DA
  $DA90: LDX       #$00                     ; A2 00
  $DA92: STX       $02                      ; 86 02
  $DA94: STX       $3D                      ; 86 3D
  $DA96: STX       $57                      ; 86 57
  $DA98: DEX                                ; CA
  $DA99: STX       $05                      ; 86 05
  $DA9B: LDY       #$10                     ; A0 10
  $DA9D: STY       $00                      ; 84 00
  $DA9F: STY       $01                      ; 84 01
  $DAA1: JMP       $C1D0                    ; 4C D0 C1
  $DAA4: LDX       #$00                     ; A2 00
  $DAA6: STX       $3D                      ; 86 3D
  $DAA8: STX       $57                      ; 86 57
  $DAAA: DEX                                ; CA
  $DAAB: STX       $05                      ; 86 05
  $DAAD: LDA       #$10                     ; A9 10
  $DAAF: STA       $00                      ; 85 00
  $DAB1: STA       $01                      ; 85 01
  $DAB3: JMP       $C1ED                    ; 4C ED C1

sub_7_DAB6:
  $DAB6: JSR       $DB9C                    ; 20 9C DB
  $DAB9: JMP       $8937                    ; 4C 37 89
  $DABC: LDA       $0200                    ; AD 00 02
  $DABF: JSR       $8960                    ; 20 60 89
  ; $DAC2: 23 bytes data/unreferenced (23 non-zero)
  ;   EB DA EB DA EB DA EB DA 04 DB 27 DB 7C DB 7C DB
  $DAD9: JSR       $8B50                    ; 20 50 8B
  $DADC: JSR       $8B1F                    ; 20 1F 8B
  $DADF: JSR       $8B0F                    ; 20 0F 8B
  $DAE2: LDA       $2002 ; PPUSTATUS        ; AD 02 20
  $DAE5: PLA                                ; 68
  $DAE6: TAY                                ; A8
  $DAE7: PLA                                ; 68
  $DAE8: TAX                                ; AA
  $DAE9: PLA                                ; 68
  $DAEA: RTI                                ; 40
  ; $DAEB: 168 bytes data/unreferenced (161 non-zero)
  ;   A9 00 20 48 89 20 61 80 A2 00 8E 02 02 20 92 88

sub_7_DB93:
  $DB93: JSR       $8892                    ; 20 92 88
  $DB96: JSR       $B0AB                    ; 20 AB B0
  $DB99: JMP       $DAD9                    ; 4C D9 DA

sub_7_DB9C:
  $DB9C: LDY       #$00                     ; A0 00
  $DB9E: STY       $4015                    ; 8C 15 40
  $DBA1: STY       $04F0                    ; 8C F0 04
  $DBA4: STY       $04EF                    ; 8C EF 04
  $DBA7: LDA       #$FF                     ; A9 FF
  $DBA9: STA       $0440,Y                  ; 99 40 04
  $DBAC: TYA                                ; 98
  $DBAD: CLC                                ; 18
  $DBAE: ADC       #$15                     ; 69 15
  $DBB0: TAY                                ; A8
  $DBB1: CMP       #$A8                     ; C9 A8
  $DBB3: BNE       $DBA7                    ; D0 F2
  $DBB5: RTS                                ; 60

sub_7_DBB6:
  $DBB6: STA       $0E                      ; 85 0E
  $DBB8: TXA                                ; 8A
  $DBB9: PHA                                ; 48
  $DBBA: TYA                                ; 98
  $DBBB: PHA                                ; 48
  $DBBC: LDA       #$00                     ; A9 00
  $DBBE: TAY                                ; A8
  $DBBF: ASL       $0E                      ; 06 0E
  $DBC1: ROL       A                        ; 2A
  $DBC2: ASL       $0E                      ; 06 0E
  $DBC4: ROL       A                        ; 2A
  $DBC5: STA       $0F                      ; 85 0F
  $DBC7: LDA       #$0E                     ; A9 0E
  $DBC9: CLC                                ; 18
  $DBCA: ADC       $0E                      ; 65 0E
  $DBCC: STA       $0E                      ; 85 0E
  $DBCE: LDA       #$DC                     ; A9 DC
  $DBD0: ADC       $0F                      ; 65 0F
  $DBD2: STA       $0F                      ; 85 0F
  $DBD4: LDA       $0E,Y                    ; B1 0E
  $DBD6: TAX                                ; AA
  $DBD7: LDA       $0440,X                  ; BD 40 04
  $DBDA: CMP       #$FF                     ; C9 FF
  $DBDC: BEQ       $DBED                    ; F0 0F
  $DBDE: LDA       $0441,X                  ; BD 41 04
  $DBE1: AND       #$03                     ; 29 03
  $DBE3: TAY                                ; A8
  $DBE4: LDA       $DC0A,Y                  ; B9 0A DC
  $DBE7: AND       $04F0                    ; 2D F0 04
  $DBEA: STA       $04F0                    ; 8D F0 04
  $DBED: LDY       #$01                     ; A0 01
  $DBEF: LDA       $0E,Y                    ; B1 0E
  $DBF1: STA       $0441,X                  ; 9D 41 04
  $DBF4: INY                                ; C8
  $DBF5: LDA       $0E,Y                    ; B1 0E
  $DBF7: STA       $0442,X                  ; 9D 42 04
  $DBFA: INY                                ; C8
  $DBFB: LDA       $0E,Y                    ; B1 0E
  $DBFD: STA       $0443,X                  ; 9D 43 04
  $DC00: LDA       #$00                     ; A9 00
  $DC02: STA       $0440,X                  ; 9D 40 04
  $DC05: PLA                                ; 68
  $DC06: TAY                                ; A8
  $DC07: PLA                                ; 68
  $DC08: TAX                                ; AA
  $DC09: RTS                                ; 60
  ; $DC0A: 135 bytes data/unreferenced (125 non-zero)
  ;   0E 0D 0B 07 00 00 63 91 15 01 CC 92 2A 02 33 94

sub_7_DC91:
  $DC91: TXS                                ; 9A
  $DC92: ADC       #$01                     ; 69 01
  ; $DC94: 213 bytes data/unreferenced (209 non-zero)
  ;   89 9B 7E 02 90 9B 93 03 E1 9B 3F 03 85 A0 15 01

sub_7_DD69:
  $DD69: LDY       $15                      ; A4 15
  $DD6B: BRK                                ; 00
  ; $DD6C: 148 bytes data/unreferenced (140 non-zero)
  ;   73 A4 2A 01 80 A4 3F 03 8D A4 15 01 A4 A4 3F 03

sub_7_DE00:
  $DE00: LDA       $0639                    ; AD 39 06
  $DE03: STA       $068C                    ; 8D 8C 06
  $DE06: LDA       #$01                     ; A9 01
  $DE08: STA       $05B1                    ; 8D B1 05
  $DE0B: LDX       #$00                     ; A2 00
  $DE0D: LDA       #$A7                     ; A9 A7
  $DE0F: STA       $05B2,X                  ; 9D B2 05
  $DE12: INX                                ; E8
  $DE13: CPX       #$0A                     ; E0 0A
  $DE15: BNE       $DE0F                    ; D0 F8
  $DE17: JSR       $FEC6                    ; 20 C6 FE
  $DE1A: LDA       $05AB                    ; AD AB 05
  $DE1D: LSR       A                        ; 4A
  $DE1E: LSR       A                        ; 4A
  $DE1F: LSR       A                        ; 4A
  $DE20: LSR       A                        ; 4A
  $DE21: TAY                                ; A8
  $DE22: TAX                                ; AA
  $DE23: BEQ       $DE2F                    ; F0 0A
  $DE25: LDA       #$BE                     ; A9 BE
  $DE27: DEX                                ; CA
  $DE28: STA       $05B2,X                  ; 9D B2 05
  $DE2B: CPX       #$00                     ; E0 00
  $DE2D: BNE       $DE27                    ; D0 F8
  $DE2F: LDA       $05AB                    ; AD AB 05
  $DE32: AND       #$0F                     ; 29 0F
  $DE34: BEQ       $DE3D                    ; F0 07
  $DE36: TAX                                ; AA
  $DE37: LDA       $FF02,X                  ; BD 02 FF
  $DE3A: STA       $05B2,Y                  ; 99 B2 05
  $DE3D: LDA       $068C                    ; AD 8C 06
  $DE40: JSR       $E589                    ; 20 89 E5
  $DE43: RTS                                ; 60
  ; $DE44: 334 bytes data/unreferenced (325 non-zero)
  ;   60 AD 39 06 8D 87 06 4C 9A DE AD 39 06 8D 87 06

sub_7_DF92:
  $DF92: LDX       #$24                     ; A2 24
  $DF94: LDY       #$18                     ; A0 18
  $DF96: JMP       $E719                    ; 4C 19 E7

sub_7_DF99:
  $DF99: LDA       #$05                     ; A9 05
  $DF9B: JSR       $E5DB                    ; 20 DB E5
  $DF9E: JSR       $E5EC                    ; 20 EC E5
  $DFA1: RTS                                ; 60

sub_7_DFA2:
  $DFA2: LDA       #$02                     ; A9 02
  $DFA4: JSR       $E5FF                    ; 20 FF E5
  $DFA7: JSR       $E610                    ; 20 10 E6
  $DFAA: RTS                                ; 60

sub_7_DFAB:
  $DFAB: LDA       #$08                     ; A9 08
  $DFAD: JSR       $E5FF                    ; 20 FF E5
  $DFB0: RTS                                ; 60

sub_7_DFB1:
  $DFB1: LDA       #$00                     ; A9 00
  $DFB3: JSR       $E5FF                    ; 20 FF E5
  $DFB6: JSR       $E610                    ; 20 10 E6
  $DFB9: RTS                                ; 60

sub_7_DFBA:
  $DFBA: LDA       #$00                     ; A9 00
  $DFBC: JSR       $E5DB                    ; 20 DB E5
  $DFBF: RTS                                ; 60

sub_7_DFC0:
  $DFC0: LDA       $DD                      ; A5 DD
  $DFC2: STA       $0514                    ; 8D 14 05
  $DFC5: LDA       #$00                     ; A9 00
  $DFC7: STA       $0515                    ; 8D 15 05
  $DFCA: RTS                                ; 60

sub_7_DFCB:
  $DFCB: LDA       $067D                    ; AD 7D 06
  $DFCE: CMP       #$06                     ; C9 06
  $DFD0: BEQ       $DFEF                    ; F0 1D
  $DFD2: CMP       #$08                     ; C9 08
  $DFD4: BEQ       $DFEF                    ; F0 19
  $DFD6: CMP       #$0C                     ; C9 0C
  $DFD8: BEQ       $DFEF                    ; F0 15
  $DFDA: LDA       #$18                     ; A9 18
  $DFDC: JSR       $C00A                    ; 20 0A C0
  $DFDF: LDA       #$19                     ; A9 19
  $DFE1: JSR       $C00A                    ; 20 0A C0
  $DFE4: LDA       #$1A                     ; A9 1A
  $DFE6: JSR       $C00A                    ; 20 0A C0
  $DFE9: LDA       #$1B                     ; A9 1B
  $DFEB: JSR       $C00A                    ; 20 0A C0
  $DFEE: RTS                                ; 60
  $DFEF: JSR       $C00D                    ; 20 0D C0
  $DFF2: LDA       #$74                     ; A9 74
  $DFF4: JSR       $C00A                    ; 20 0A C0
  $DFF7: LDA       #$75                     ; A9 75
  $DFF9: JSR       $C00A                    ; 20 0A C0
  $DFFC: RTS                                ; 60
  ; $DFFD: 3 bytes data/unreferenced (3 non-zero)
  ;   FF FF FF
  $E000: INC       $FFFF                    ; EE FF FF
  $E003: LDA       $0630                    ; AD 30 06
  $E006: JSR       $E55B                    ; 20 5B E5
  $E009: LDA       $0631                    ; AD 31 06
  $E00C: JSR       $E572                    ; 20 72 E5
  $E00F: LDA       $9C                      ; A5 9C
  $E011: BEQ       $E01D                    ; F0 0A
  $E013: LDA       $9D                      ; A5 9D
  $E015: ORA       $9E                      ; 05 9E
  $E017: ORA       $A0                      ; 05 A0
  $E019: BNE       $E01D                    ; D0 02
  $E01B: BEQ       $E02C                    ; F0 0F
  $E01D: JSR       $E943                    ; 20 43 E9
  $E020: JSR       $EA5B                    ; 20 5B EA
  $E023: JSR       $E7E6                    ; 20 E6 E7
  $E026: JSR       $E0BD                    ; 20 BD E0
  $E029: JMP       $E0A6                    ; 4C A6 E0
  $E02C: LDA       #$FF                     ; A9 FF
  $E02E: STA       $A0                      ; 85 A0
  $E030: LDA       $0641                    ; AD 41 06
  $E033: BEQ       $E054                    ; F0 1F
  $E035: JSR       $E0E4                    ; 20 E4 E0
  $E038: BEQ       $E054                    ; F0 1A
  $E03A: LDA       $068F                    ; AD 8F 06
  $E03D: CMP       #$8F                     ; C9 8F
  $E03F: BNE       $E04C                    ; D0 0B
  $E041: LDA       #$00                     ; A9 00
  $E043: JSR       $E5B7                    ; 20 B7 E5
  $E046: JSR       $BB28                    ; 20 28 BB
  $E049: JMP       $E054                    ; 4C 54 E0
  $E04C: LDA       #$06                     ; A9 06
  $E04E: JSR       $E5B7                    ; 20 B7 E5
  $E051: JSR       $8F42                    ; 20 42 8F
  $E054: LDA       $0526                    ; AD 26 05
  $E057: BEQ       $E066                    ; F0 0D
  $E059: JSR       $E0E4                    ; 20 E4 E0
  $E05C: BEQ       $E066                    ; F0 08
  $E05E: LDA       #$06                     ; A9 06
  $E060: JSR       $E5B7                    ; 20 B7 E5
  $E063: JSR       $8E0F                    ; 20 0F 8E
  $E066: LDA       $0538                    ; AD 38 05
  $E069: BEQ       $E078                    ; F0 0D
  $E06B: JSR       $E0E4                    ; 20 E4 E0
  $E06E: BEQ       $E078                    ; F0 08
  $E070: LDA       #$05                     ; A9 05
  $E072: JSR       $E5B7                    ; 20 B7 E5
  $E075: JSR       $9330                    ; 20 30 93
  $E078: LDA       $057D                    ; AD 7D 05
  $E07B: BEQ       $E08A                    ; F0 0D
  $E07D: JSR       $E0E4                    ; 20 E4 E0
  $E080: BEQ       $E08A                    ; F0 08
  $E082: LDA       #$06                     ; A9 06
  $E084: JSR       $E5B7                    ; 20 B7 E5
  $E087: JSR       $8000 ; MMC1 bank register ; 20 00 80
  $E08A: JSR       $E958                    ; 20 58 E9
  $E08D: JSR       $E99F                    ; 20 9F E9
  $E090: JSR       $E9CF                    ; 20 CF E9
  $E093: JSR       $E943                    ; 20 43 E9
  $E096: JSR       $EA5B                    ; 20 5B EA
  $E099: JSR       $E7E6                    ; 20 E6 E7
  $E09C: JSR       $E0AC                    ; 20 AC E0
  $E09F: JSR       $E0BD                    ; 20 BD E0
  $E0A2: LDA       #$00                     ; A9 00
  $E0A4: STA       $A0                      ; 85 A0
  $E0A6: PLA                                ; 68
  $E0A7: TAY                                ; A8
  $E0A8: PLA                                ; 68
  $E0A9: TAX                                ; AA
  $E0AA: PLA                                ; 68
  $E0AB: RTI                                ; 40

sub_7_E0AC:
  $E0AC: LDX       $0660                    ; AE 60 06
  $E0AF: LDA       $94F0,X                  ; BD F0 94
  $E0B2: CLC                                ; 18
  $E0B3: ADC       $065F                    ; 6D 5F 06
  $E0B6: STA       $065F                    ; 8D 5F 06
  $E0B9: INC       $0660                    ; EE 60 06
  $E0BC: RTS                                ; 60

sub_7_E0BD:
  $E0BD: JSR       $E0E4                    ; 20 E4 E0
  $E0C0: BEQ       $E0DE                    ; F0 1C
  $E0C2: LDA       #$00                     ; A9 00
  $E0C4: JSR       $E5B7                    ; 20 B7 E5
  $E0C7: JSR       $C007                    ; 20 07 C0
  $E0CA: LDA       #$05                     ; A9 05
  $E0CC: JSR       $E5B7                    ; 20 B7 E5
  $E0CF: JSR       $A20B                    ; 20 0B A2
  $E0D2: JSR       $FF5F                    ; 20 5F FF
  $E0D5: JSR       $FF27                    ; 20 27 FF
  $E0D8: LDA       $0639                    ; AD 39 06
  $E0DB: JSR       $E5B7                    ; 20 B7 E5
  $E0DE: LDA       #$00                     ; A9 00
  $E0E0: STA       $0679                    ; 8D 79 06
  $E0E3: RTS                                ; 60

sub_7_E0E4:
  $E0E4: LDA       $063E                    ; AD 3E 06
  $E0E7: CMP       #$04                     ; C9 04
  $E0E9: BEQ       $E0F5                    ; F0 0A
  $E0EB: LDA       $063F                    ; AD 3F 06
  $E0EE: CMP       #$04                     ; C9 04
  $E0F0: BEQ       $E0F5                    ; F0 03
  $E0F2: LDA       #$FF                     ; A9 FF
  $E0F4: RTS                                ; 60
  $E0F5: LDA       #$00                     ; A9 00
  $E0F7: RTS                                ; 60
  ; $E0F8: 8 bytes data/unreferenced (8 non-zero)
  ;   FF FF FF FF FF FF FF FF
  $E100: LDA       #$00                     ; A9 00
  $E102: STA       $0527                    ; 8D 27 05
  $E105: LDA       $04                      ; A5 04
  $E107: CMP       #$8F                     ; C9 8F
  $E109: BEQ       $E10E                    ; F0 03
  $E10B: JSR       $C00D                    ; 20 0D C0
  $E10E: JSR       $E7D3                    ; 20 D3 E7
  $E111: JSR       $E887                    ; 20 87 E8
  $E114: JSR       $E715                    ; 20 15 E7
  $E117: LDA       #$FF                     ; A9 FF
  $E119: STA       $DB                      ; 85 DB
  $E11B: JSR       $E86A                    ; 20 6A E8
  $E11E: JSR       $E856                    ; 20 56 E8
  $E121: LDX       $03                      ; A6 03
  $E123: LDA       $E505,X                  ; BD 05 E5
  $E126: STA       $0533                    ; 8D 33 05
  $E129: TAX                                ; AA
  $E12A: LDY       #$FF                     ; A0 FF
  $E12C: JSR       $FB9F                    ; 20 9F FB
  $E12F: LDA       #$DD                     ; A9 DD
  $E131: STA       $0665                    ; 8D 65 06
  $E134: JSR       $FE8B                    ; 20 8B FE
  $E137: LDA       #$00                     ; A9 00
  $E139: STA       $0665                    ; 8D 65 06
  $E13C: LDA       $06AB                    ; AD AB 06
  $E13F: BEQ       $E144                    ; F0 03
  $E141: JMP       $E257                    ; 4C 57 E2
  $E144: LDA       #$01                     ; A9 01
  $E146: STA       $0639                    ; 8D 39 06
  $E149: JSR       $E5B7                    ; 20 B7 E5
  $E14C: JSR       $A100                    ; 20 00 A1
  $E14F: LDX       $067D                    ; AE 7D 06
  $E152: LDA       $F016,X                  ; BD 16 F0
  $E155: STA       $050E                    ; 8D 0E 05
  $E158: JSR       $E4D7                    ; 20 D7 E4
  $E15B: LDA       #$04                     ; A9 04
  $E15D: JSR       $E589                    ; 20 89 E5
  $E160: JSR       $8020                    ; 20 20 80
  $E163: LDA       #$FF                     ; A9 FF
  $E165: STA       $06AB                    ; 8D AB 06
  $E168: LDA       $06CE                    ; AD CE 06
  $E16B: BEQ       $E170                    ; F0 03
  $E16D: JMP       $E28F                    ; 4C 8F E2
  $E170: LDA       $0670                    ; AD 70 06
  $E173: CMP       #$02                     ; C9 02
  $E175: BEQ       $E19C                    ; F0 25
  $E177: CMP       #$03                     ; C9 03
  $E179: BEQ       $E19C                    ; F0 21
  $E17B: LDA       $0673                    ; AD 73 06
  $E17E: ORA       $06CC                    ; 0D CC 06
  $E181: AND       #$0F                     ; 29 0F
  $E183: CMP       #$0F                     ; C9 0F
  $E185: BNE       $E19C                    ; D0 15
  $E187: LDA       #$DD                     ; A9 DD
  $E189: STA       $068F                    ; 8D 8F 06
  $E18C: JSR       $F381                    ; 20 81 F3
  $E18F: JSR       $E809                    ; 20 09 E8
  $E192: BEQ       $E18F                    ; F0 FB
  $E194: JSR       $E4D7                    ; 20 D7 E4
  $E197: LDA       #$90                     ; A9 90
  $E199: JMP       $E22C                    ; 4C 2C E2
  $E19C: LDX       $067D                    ; AE 7D 06
  $E19F: LDA       $F016,X                  ; BD 16 F0
  $E1A2: STA       $050E                    ; 8D 0E 05
  $E1A5: LDA       $0670                    ; AD 70 06
  $E1A8: CMP       #$02                     ; C9 02
  $E1AA: BEQ       $E1F2                    ; F0 46
  $E1AC: CMP       #$03                     ; C9 03
  $E1AE: BNE       $E1C7                    ; D0 17
  $E1B0: LDA       $050E                    ; AD 0E 05
  $E1B3: CMP       #$07                     ; C9 07
  $E1B5: BNE       $E1BD                    ; D0 06
  $E1B7: JSR       $E4F2                    ; 20 F2 E4
  $E1BA: JMP       $E327                    ; 4C 27 E3
  $E1BD: CMP       #$05                     ; C9 05
  $E1BF: BNE       $E1C4                    ; D0 03
  $E1C1: JSR       $E4B8                    ; 20 B8 E4
  $E1C4: JMP       $E327                    ; 4C 27 E3
  $E1C7: CMP       #$FF                     ; C9 FF
  $E1C9: BEQ       $E1F5                    ; F0 2A
  $E1CB: CMP       #$01                     ; C9 01
  $E1CD: BNE       $E1F8                    ; D0 29
  $E1CF: JSR       $E4D7                    ; 20 D7 E4
  $E1D2: JSR       $E4CE                    ; 20 CE E4
  $E1D5: LDA       #$04                     ; A9 04
  $E1D7: JSR       $E589                    ; 20 89 E5
  $E1DA: JSR       $8020                    ; 20 20 80
  $E1DD: LDA       $067D                    ; AD 7D 06
  $E1E0: CMP       #$0D                     ; C9 0D
  $E1E2: BEQ       $E1ED                    ; F0 09
  $E1E4: CMP       #$0E                     ; C9 0E
  $E1E6: BEQ       $E1ED                    ; F0 05
  $E1E8: LDA       #$10                     ; A9 10
  $E1EA: JMP       $E22C                    ; 4C 2C E2
  $E1ED: LDA       #$05                     ; A9 05
  $E1EF: STA       $0670                    ; 8D 70 06
  $E1F2: JMP       $E227                    ; 4C 27 E2
  $E1F5: JSR       $E4D7                    ; 20 D7 E4
  $E1F8: LDA       #$00                     ; A9 00
  $E1FA: STA       $068F                    ; 8D 8F 06
  $E1FD: JSR       $F381                    ; 20 81 F3
  $E200: LDX       $0533                    ; AE 33 05
  $E203: LDA       $FFC0,X                  ; BD C0 FF
  $E206: STA       $06CC                    ; 8D CC 06
  $E209: JMP       $E214                    ; 4C 14 E2
  $E20C: LDA       #$FF                     ; A9 FF
  $E20E: STA       $068F                    ; 8D 8F 06
  $E211: JSR       $F381                    ; 20 81 F3
  $E214: LDA       $050E                    ; AD 0E 05
  $E217: CMP       #$0F                     ; C9 0F
  $E219: BNE       $E227                    ; D0 0C
  $E21B: LDA       $0533                    ; AD 33 05
  $E21E: CMP       #$03                     ; C9 03
  $E220: BEQ       $E227                    ; F0 05
  $E222: LDA       #$0D                     ; A9 0D
  $E224: STA       $050E                    ; 8D 0E 05
  $E227: JSR       $E4CE                    ; 20 CE E4
  $E22A: LDA       #$00                     ; A9 00
  $E22C: PHA                                ; 48
  $E22D: JSR       $C00D                    ; 20 0D C0
  $E230: LDA       #$10                     ; A9 10
  $E232: JSR       $E726                    ; 20 26 E7
  $E235: PLA                                ; 68
  $E236: LDX       #$00                     ; A2 00
  $E238: STX       $0527                    ; 8E 27 05
  $E23B: STX       $2000 ; PPUCTRL          ; 8E 00 20
  $E23E: STX       $2001 ; PPUMASK          ; 8E 01 20
  $E241: STA       $01                      ; 85 01
  $E243: STA       $00                      ; 85 00
  $E245: LDX       $0533                    ; AE 33 05
  $E248: LDA       $E505,X                  ; BD 05 E5
  $E24B: STA       $03                      ; 85 03
  $E24D: LDA       #$01                     ; A9 01
  $E24F: STA       $05                      ; 85 05
  $E251: LDX       #$FF                     ; A2 FF
  $E253: TXS                                ; 9A
  $E254: JMP       $C180                    ; 4C 80 C1
  $E257: JSR       $DE00                    ; 20 00 DE
  $E25A: LDA       $04                      ; A5 04
  $E25C: CMP       #$FF                     ; C9 FF
  $E25E: BNE       $E263                    ; D0 03
  $E260: JMP       $E3ED                    ; 4C ED E3
  $E263: CMP       #$8F                     ; C9 8F
  $E265: BNE       $E26A                    ; D0 03
  $E267: JMP       $E20E                    ; 4C 0E E2
  $E26A: LDA       $0670                    ; AD 70 06
  $E26D: CMP       #$01                     ; C9 01
  $E26F: BNE       $E279                    ; D0 08
  $E271: LDA       #$05                     ; A9 05
  $E273: STA       $0670                    ; 8D 70 06
  $E276: JMP       $E1F8                    ; 4C F8 E1
  $E279: JSR       $DFCB                    ; 20 CB DF
  $E27C: JSR       $ED57                    ; 20 57 ED
  $E27F: LDA       $06B8                    ; AD B8 06
  $E282: BNE       $E28F                    ; D0 0B
  $E284: LDA       $0670                    ; AD 70 06
  $E287: CMP       #$02                     ; C9 02
  $E289: BEQ       $E2A4                    ; F0 19
  $E28B: CMP       #$03                     ; C9 03
  $E28D: BEQ       $E2A4                    ; F0 15
  $E28F: LDA       #$00                     ; A9 00
  $E291: STA       $E9                      ; 85 E9
  $E293: JSR       $EEA1                    ; 20 A1 EE
  $E296: LDA       $E9                      ; A5 E9
  $E298: BEQ       $E29D                    ; F0 03
  $E29A: JMP       $E37C                    ; 4C 7C E3
  $E29D: LDA       $050E                    ; AD 0E 05
  $E2A0: CMP       #$0F                     ; C9 0F
  $E2A2: BEQ       $E2A7                    ; F0 03
  $E2A4: JMP       $E2DD                    ; 4C DD E2
  $E2A7: LDA       $E3                      ; A5 E3
  $E2A9: CLC                                ; 18
  $E2AA: ADC       $E4                      ; 65 E4
  $E2AC: CMP       #$02                     ; C9 02
  $E2AE: BEQ       $E2CD                    ; F0 1D
  $E2B0: LDA       #$03                     ; A9 03
  $E2B2: STA       $0514                    ; 8D 14 05
  $E2B5: LDA       #$05                     ; A9 05
  $E2B7: JSR       $E5DB                    ; 20 DB E5
  $E2BA: JSR       $E5EC                    ; 20 EC E5
  $E2BD: LDA       #$A2                     ; A9 A2
  $E2BF: JSR       $E7B7                    ; 20 B7 E7
  $E2C2: JSR       $E754                    ; 20 54 E7
  $E2C5: LDA       #$04                     ; A9 04
  $E2C7: STA       $0670                    ; 8D 70 06
  $E2CA: JMP       $E35A                    ; 4C 5A E3
  $E2CD: LDA       #$06                     ; A9 06
  $E2CF: JSR       $E589                    ; 20 89 E5
  $E2D2: JSR       $A68A                    ; 20 8A A6
  $E2D5: LDA       #$01                     ; A9 01
  $E2D7: STA       $0670                    ; 8D 70 06
  $E2DA: JMP       $E386                    ; 4C 86 E3
  $E2DD: LDA       $050E                    ; AD 0E 05
  $E2E0: CMP       #$10                     ; C9 10
  $E2E2: BEQ       $E2D5                    ; F0 F1
  $E2E4: LDA       $0670                    ; AD 70 06
  $E2E7: BEQ       $E33D                    ; F0 54
  $E2E9: CMP       #$04                     ; C9 04
  $E2EB: BNE       $E2F0                    ; D0 03
  $E2ED: JMP       $E168                    ; 4C 68 E1
  $E2F0: LDA       $050E                    ; AD 0E 05
  $E2F3: CMP       #$03                     ; C9 03
  $E2F5: BEQ       $E306                    ; F0 0F
  $E2F7: CMP       #$02                     ; C9 02
  $E2F9: BNE       $E30C                    ; D0 11
  $E2FB: LDA       #$00                     ; A9 00
  $E2FD: STA       $0690                    ; 8D 90 06
  $E300: JSR       $E4A8                    ; 20 A8 E4
  $E303: JMP       $E313                    ; 4C 13 E3
  $E306: JSR       $E455                    ; 20 55 E4
  $E309: JMP       $E313                    ; 4C 13 E3
  $E30C: CMP       #$07                     ; C9 07
  $E30E: BNE       $E313                    ; D0 03
  $E310: JSR       $E498                    ; 20 98 E4
  $E313: LDA       $0533                    ; AD 33 05
  $E316: CMP       #$04                     ; C9 04
  $E318: BNE       $E327                    ; D0 0D
  $E31A: LDA       $0670                    ; AD 70 06
  $E31D: CMP       #$02                     ; C9 02
  $E31F: BEQ       $E324                    ; F0 03
  $E321: JMP       $E327                    ; 4C 27 E3
  $E324: JSR       $E4C1                    ; 20 C1 E4
  $E327: LDA       #$00                     ; A9 00
  $E329: STA       $0670                    ; 8D 70 06
  $E32C: STA       $0584                    ; 8D 84 05
  $E32F: STA       $0585                    ; 8D 85 05
  $E332: STA       $0586                    ; 8D 86 05
  $E335: LDA       #$04                     ; A9 04
  $E337: JSR       $E5DB                    ; 20 DB E5
  $E33A: JSR       $E5EC                    ; 20 EC E5
  $E33D: LDA       $065F                    ; AD 5F 06
  $E340: AND       #$07                     ; 29 07
  $E342: STA       $05AC                    ; 8D AC 05
  $E345: LDA       #$05                     ; A9 05
  $E347: STA       $0584                    ; 8D 84 05
  $E34A: BNE       $E354                    ; D0 08
  $E34C: LDA       #$05                     ; A9 05
  $E34E: JSR       $E589                    ; 20 89 E5
  $E351: JSR       $A275                    ; 20 75 A2
  $E354: JSR       $F025                    ; 20 25 F0
  $E357: JSR       $FF11                    ; 20 11 FF
  $E35A: LDA       $0670                    ; AD 70 06
  $E35D: BEQ       $E34C                    ; F0 ED
  $E35F: CMP       #$02                     ; C9 02
  $E361: BNE       $E366                    ; D0 03
  $E363: JMP       $E168                    ; 4C 68 E1
  $E366: CMP       #$04                     ; C9 04
  $E368: BNE       $E36D                    ; D0 03
  $E36A: JMP       $E41F                    ; 4C 1F E4
  $E36D: CMP       #$DD                     ; C9 DD
  $E36F: BNE       $E374                    ; D0 03
  $E371: JMP       $E417                    ; 4C 17 E4
  $E374: CMP       #$FE                     ; C9 FE
  $E376: BEQ       $E3ED                    ; F0 75
  $E378: CMP       #$FF                     ; C9 FF
  $E37A: BEQ       $E3ED                    ; F0 71
  $E37C: LDA       $050E                    ; AD 0E 05
  $E37F: CMP       #$0B                     ; C9 0B
  $E381: BCC       $E386                    ; 90 03
  $E383: JSR       $E754                    ; 20 54 E7
  $E386: JSR       $E4CE                    ; 20 CE E4
  $E389: LDA       #$01                     ; A9 01
  $E38B: JSR       $E589                    ; 20 89 E5
  $E38E: JSR       $A75C                    ; 20 5C A7
  $E391: LDX       $0533                    ; AE 33 05
  $E394: LDY       #$FF                     ; A0 FF
  $E396: JSR       $FB9F                    ; 20 9F FB
  $E399: LDA       $0670                    ; AD 70 06
  $E39C: CMP       #$01                     ; C9 01
  $E39E: BNE       $E3EA                    ; D0 4A
  $E3A0: LDA       $0533                    ; AD 33 05
  $E3A3: CMP       #$04                     ; C9 04
  $E3A5: BNE       $E3B3                    ; D0 0C
  $E3A7: LDA       #$00                     ; A9 00
  $E3A9: STA       $0533                    ; 8D 33 05
  $E3AC: LDY       #$04                     ; A0 04
  $E3AE: LDX       #$00                     ; A2 00
  $E3B0: JSR       $FB9F                    ; 20 9F FB
  $E3B3: INC       $067D                    ; EE 7D 06
  $E3B6: LDA       #$00                     ; A9 00
  $E3B8: STA       $06CC                    ; 8D CC 06
  $E3BB: LDA       $067D                    ; AD 7D 06
  $E3BE: CMP       #$0C                     ; C9 0C
  $E3C0: BNE       $E3DC                    ; D0 1A
  $E3C2: LDA       $0673                    ; AD 73 06
  $E3C5: BIT       $FFC0                    ; 2C C0 FF
  $E3C8: BNE       $E3D3                    ; D0 09
  $E3CA: LDA       #$00                     ; A9 00
  $E3CC: STA       $0533                    ; 8D 33 05
  $E3CF: LDA       #$0E                     ; A9 0E
  $E3D1: BNE       $E3E2                    ; D0 0F
  $E3D3: LDA       #$02                     ; A9 02
  $E3D5: STA       $0533                    ; 8D 33 05
  $E3D8: LDA       #$0B                     ; A9 0B
  $E3DA: BNE       $E3E2                    ; D0 06
  $E3DC: LDX       $067D                    ; AE 7D 06
  $E3DF: LDA       $E50B,X                  ; BD 0B E5
  $E3E2: STA       $06CD                    ; 8D CD 06
  $E3E5: ORA       #$30                     ; 09 30
  $E3E7: STA       $0673                    ; 8D 73 06
  $E3EA: JMP       $E168                    ; 4C 68 E1
  $E3ED: JSR       $F2E4                    ; 20 E4 F2
  $E3F0: NOP                                ; EA
  $E3F1: NOP                                ; EA
  $E3F2: NOP                                ; EA
  $E3F3: NOP                                ; EA
  $E3F4: NOP                                ; EA
  $E3F5: NOP                                ; EA
  $E3F6: NOP                                ; EA
  $E3F7: LDA       $0670                    ; AD 70 06
  $E3FA: CMP       #$DD                     ; C9 DD
  $E3FC: BEQ       $E417                    ; F0 19
  $E3FE: CMP       #$FE                     ; C9 FE
  $E400: BNE       $E3EA                    ; D0 E8
  $E402: LDX       #$00                     ; A2 00
  $E404: LDY       $0533                    ; AC 33 05
  $E407: JSR       $FB9F                    ; 20 9F FB
  $E40A: LDA       #$00                     ; A9 00
  $E40C: STA       $0533                    ; 8D 33 05
  $E40F: LDA       #$01                     ; A9 01
  $E411: STA       $0670                    ; 8D 70 06
  $E414: JMP       $E3B3                    ; 4C B3 E3
  $E417: LDA       #$3F                     ; A9 3F
  $E419: STA       $0673                    ; 8D 73 06
  $E41C: JMP       $E187                    ; 4C 87 E1
  $E41F: LDX       $0533                    ; AE 33 05
  $E422: CPX       #$03                     ; E0 03
  $E424: BEQ       $E445                    ; F0 1F
  $E426: LDA       $0673                    ; AD 73 06
  $E429: BIT       $FFC3                    ; 2C C3 FF
  $E42C: BEQ       $E43A                    ; F0 0C
  $E42E: LDA       $FFC0,X                  ; BD C0 FF
  $E431: ORA       $0673                    ; 0D 73 06
  $E434: STA       $0673                    ; 8D 73 06
  $E437: JMP       $E44D                    ; 4C 4D E4
  $E43A: LDA       $FFC0,X                  ; BD C0 FF
  $E43D: ORA       $0673                    ; 0D 73 06
  $E440: AND       #$37                     ; 29 37
  $E442: STA       $0673                    ; 8D 73 06
  $E445: LDA       $06CC                    ; AD CC 06
  $E448: AND       #$37                     ; 29 37
  $E44A: STA       $06CC                    ; 8D CC 06
  $E44D: LDA       #$FF                     ; A9 FF
  $E44F: STA       $0670                    ; 8D 70 06
  $E452: JMP       $E168                    ; 4C 68 E1

sub_7_E455:
  $E455: LDA       #$59                     ; A9 59
  $E457: STA       $066A                    ; 8D 6A 06
  $E45A: LDA       #$91                     ; A9 91
  $E45C: STA       $066B                    ; 8D 6B 06
  $E45F: JSR       $DFBA                    ; 20 BA DF
  $E462: JSR       $DFB1                    ; 20 B1 DF
  $E465: LDX       $050E                    ; AE 0E 05
  $E468: LDA       $EBEF,X                  ; BD EF EB
  $E46B: STA       $0514                    ; 8D 14 05
  $E46E: LDA       #$00                     ; A9 00
  $E470: STA       $0515                    ; 8D 15 05
  $E473: JSR       $EBDB                    ; 20 DB EB
  $E476: JSR       $EB39                    ; 20 39 EB
  $E479: LDA       #$00                     ; A9 00
  $E47B: STA       $0672                    ; 8D 72 06
  $E47E: JSR       $EC6D                    ; 20 6D EC
  $E481: JSR       $ECB8                    ; 20 B8 EC
  $E484: JSR       $DF92                    ; 20 92 DF
  $E487: LDA       #$04                     ; A9 04
  $E489: JSR       $E5DB                    ; 20 DB E5
  $E48C: JSR       $E5EC                    ; 20 EC E5
  $E48F: LDA       #$02                     ; A9 02
  $E491: JSR       $E5FF                    ; 20 FF E5
  $E494: JSR       $E610                    ; 20 10 E6
  $E497: RTS                                ; 60

sub_7_E498:
  $E498: JSR       $DFBA                    ; 20 BA DF
  $E49B: LDA       #$01                     ; A9 01
  $E49D: STA       $0514                    ; 8D 14 05
  $E4A0: LDA       #$5C                     ; A9 5C
  $E4A2: JSR       $E7B7                    ; 20 B7 E7
  $E4A5: JMP       $E484                    ; 4C 84 E4

sub_7_E4A8:
  $E4A8: JSR       $DFBA                    ; 20 BA DF
  $E4AB: LDA       #$03                     ; A9 03
  $E4AD: STA       $0514                    ; 8D 14 05
  $E4B0: LDA       #$7A                     ; A9 7A
  $E4B2: JSR       $E7B7                    ; 20 B7 E7
  $E4B5: JMP       $E484                    ; 4C 84 E4

sub_7_E4B8:
  $E4B8: LDA       #$99                     ; A9 99
  $E4BA: STA       $066A                    ; 8D 6A 06
  $E4BD: LDA       #$2B                     ; A9 2B
  $E4BF: BNE       $E4C8                    ; D0 07

sub_7_E4C1:
  $E4C1: LDA       #$7D                     ; A9 7D
  $E4C3: STA       $066A                    ; 8D 6A 06
  $E4C6: LDA       #$7E                     ; A9 7E
  $E4C8: STA       $066B                    ; 8D 6B 06
  $E4CB: JMP       $E45F                    ; 4C 5F E4

sub_7_E4CE:
  $E4CE: LDA       $0533                    ; AD 33 05
  $E4D1: TAX                                ; AA
  $E4D2: TAY                                ; A8
  $E4D3: JSR       $FB9F                    ; 20 9F FB
  $E4D6: RTS                                ; 60

sub_7_E4D7:
  $E4D7: LDX       $067D                    ; AE 7D 06
  $E4DA: LDA       $E4E0,X                  ; BD E0 E4
  $E4DD: STA       $02                      ; 85 02
  $E4DF: RTS                                ; 60
  ; $E4E0: 18 bytes data/unreferenced (17 non-zero)
  ;   00 01 02 03 04 05 06 07 08 09 0A 0B 10 0F 11 12

sub_7_E4F2:
  $E4F2: LDA       #$01                     ; A9 01
  $E4F4: STA       $0514                    ; 8D 14 05
  $E4F7: JSR       $DFBA                    ; 20 BA DF
  $E4FA: LDA       #$5C                     ; A9 5C
  $E4FC: JSR       $E7B3                    ; 20 B3 E7
  $E4FF: LDA       #$10                     ; A9 10
  $E501: JSR       $E726                    ; 20 26 E7
  $E504: RTS                                ; 60
  ; $E505: 86 bytes data/unreferenced (74 non-zero)
  ;   00 02 01 03 04 00 00 00 00 02 02 02 02 00 00 00

sub_7_E55B:
  $E55B: STA       $0637                    ; 8D 37 06
  $E55E: STA       $BFFF                    ; 8D FF BF
  $E561: LSR       A                        ; 4A
  $E562: STA       $BFFF                    ; 8D FF BF
  $E565: LSR       A                        ; 4A
  $E566: STA       $BFFF                    ; 8D FF BF
  $E569: LSR       A                        ; 4A
  $E56A: STA       $BFFF                    ; 8D FF BF
  $E56D: LSR       A                        ; 4A
  $E56E: STA       $BFFF                    ; 8D FF BF
  $E571: RTS                                ; 60

sub_7_E572:
  $E572: STA       $0638                    ; 8D 38 06
  $E575: STA       $DFFF                    ; 8D FF DF
  $E578: LSR       A                        ; 4A
  $E579: STA       $DFFF                    ; 8D FF DF
  $E57C: LSR       A                        ; 4A
  $E57D: STA       $DFFF                    ; 8D FF DF
  $E580: LSR       A                        ; 4A
  $E581: STA       $DFFF                    ; 8D FF DF
  $E584: LSR       A                        ; 4A
  $E585: STA       $DFFF                    ; 8D FF DF
  $E588: RTS                                ; 60

sub_7_E589:
  $E589: STA       $0639                    ; 8D 39 06
  $E58C: LDA       #$01                     ; A9 01
  $E58E: STA       $0679                    ; 8D 79 06
  $E591: LDA       $0679                    ; AD 79 06
  $E594: BNE       $E591                    ; D0 FB
  $E596: LDA       #$04                     ; A9 04
  $E598: STA       $063E                    ; 8D 3E 06
  $E59B: LDA       $0639                    ; AD 39 06
  $E59E: STA       $FEFF                    ; 8D FF FE
  $E5A1: LSR       A                        ; 4A
  $E5A2: STA       $FEFF                    ; 8D FF FE
  $E5A5: LSR       A                        ; 4A
  $E5A6: STA       $FEFF                    ; 8D FF FE
  $E5A9: LSR       A                        ; 4A
  $E5AA: STA       $FEFF                    ; 8D FF FE
  $E5AD: LSR       A                        ; 4A
  $E5AE: STA       $FEFF                    ; 8D FF FE
  $E5B1: LDA       #$00                     ; A9 00
  $E5B3: STA       $063E                    ; 8D 3E 06
  $E5B6: RTS                                ; 60

sub_7_E5B7:
  $E5B7: STA       $063A                    ; 8D 3A 06
  $E5BA: LDA       #$04                     ; A9 04
  $E5BC: STA       $063F                    ; 8D 3F 06
  $E5BF: LDA       $063A                    ; AD 3A 06
  $E5C2: STA       $FEFF                    ; 8D FF FE
  $E5C5: LSR       A                        ; 4A
  $E5C6: STA       $FEFF                    ; 8D FF FE
  $E5C9: LSR       A                        ; 4A
  $E5CA: STA       $FEFF                    ; 8D FF FE
  $E5CD: LSR       A                        ; 4A
  $E5CE: STA       $FEFF                    ; 8D FF FE
  $E5D1: LSR       A                        ; 4A
  $E5D2: STA       $FEFF                    ; 8D FF FE
  $E5D5: LDA       #$00                     ; A9 00
  $E5D7: STA       $063F                    ; 8D 3F 06
  $E5DA: RTS                                ; 60

sub_7_E5DB:
  $E5DB: STA       $057E                    ; 8D 7E 05
  $E5DE: LDA       $057D                    ; AD 7D 05
  $E5E1: ORA       #$01                     ; 09 01
  $E5E3: STA       $057D                    ; 8D 7D 05
  $E5E6: LDA       $057D                    ; AD 7D 05
  $E5E9: BNE       $E5E6                    ; D0 FB
  $E5EB: RTS                                ; 60

sub_7_E5EC:
  $E5EC: LDA       $0538                    ; AD 38 05
  $E5EF: ORA       #$01                     ; 09 01
  $E5F1: STA       $0538                    ; 8D 38 05
  $E5F4: LDA       #$01                     ; A9 01
  $E5F6: STA       $053A                    ; 8D 3A 05
  $E5F9: LDA       $0538                    ; AD 38 05
  $E5FC: BNE       $E5F9                    ; D0 FB
  $E5FE: RTS                                ; 60

sub_7_E5FF:
  $E5FF: STA       $057F                    ; 8D 7F 05
  $E602: LDA       $057D                    ; AD 7D 05
  $E605: ORA       #$02                     ; 09 02
  $E607: STA       $057D                    ; 8D 7D 05
  $E60A: LDA       $057D                    ; AD 7D 05
  $E60D: BNE       $E60A                    ; D0 FB
  $E60F: RTS                                ; 60

sub_7_E610:
  $E610: LDA       $0538                    ; AD 38 05
  $E613: ORA       #$02                     ; 09 02
  $E615: STA       $0538                    ; 8D 38 05
  $E618: LDA       #$01                     ; A9 01
  $E61A: STA       $055B                    ; 8D 5B 05
  $E61D: LDA       $0538                    ; AD 38 05
  $E620: BNE       $E61D                    ; D0 FB
  $E622: RTS                                ; 60

sub_7_E623:
  $E623: LDA       $050E                    ; AD 0E 05
  $E626: CMP       #$0A                     ; C9 0A
  $E628: BNE       $E633                    ; D0 09
  $E62A: LDA       $06D3                    ; AD D3 06
  $E62D: BEQ       $E633                    ; F0 04
  $E62F: LDX       #$02                     ; A2 02
  $E631: BNE       $E636                    ; D0 03
  $E633: LDX       $050E                    ; AE 0E 05
  $E636: LDA       $E63D,X                  ; BD 3D E6
  $E639: STA       $0632                    ; 8D 32 06
  $E63C: RTS                                ; 60
  ; $E63D: 10 bytes data/unreferenced (10 non-zero)
  ;   02 04 06 08 0A 0C 0E 10 12 14

sub_7_E647:
  $E647: ASL       $1A,X                    ; 16 1A
  ; $E649: 6 bytes data/unreferenced (6 non-zero)
  ;   1A 1A 18 18 18 1A

sub_7_E64F:
  $E64F: LDX       $0533                    ; AE 33 05
  $E652: LDA       $E659,X                  ; BD 59 E6
  $E655: STA       $0633                    ; 8D 33 06
  $E658: RTS                                ; 60
  ; $E659: 6 bytes data/unreferenced (6 non-zero)
  ;   07 07 09 09 0B 0B

sub_7_E65F:
  $E65F: LDX       $050E                    ; AE 0E 05
  $E662: LDA       $E669,X                  ; BD 69 E6
  $E665: STA       $0630                    ; 8D 30 06
  $E668: RTS                                ; 60
  ; $E669: 18 bytes data/unreferenced (18 non-zero)
  ;   1E 1C 1E 1C 1C 1C 1C 1C 1C 1C 1E 1E 1E 1E 1E 1E

sub_7_E67B:
  $E67B: LDA       $0639                    ; AD 39 06
  $E67E: STA       $06D8                    ; 8D D8 06
  $E681: LDA       #$05                     ; A9 05
  $E683: JSR       $E589                    ; 20 89 E5
  $E686: JSR       $AF2F                    ; 20 2F AF
  $E689: LDA       $06D8                    ; AD D8 06
  $E68C: JSR       $E589                    ; 20 89 E5
  ; $E68F: 1 bytes data/unreferenced (1 non-zero)
  ;   60

sub_7_E690:
  $E690: LDA       #$05                     ; A9 05
  $E692: JSR       $E589                    ; 20 89 E5
  $E695: JMP       $AF9D                    ; 4C 9D AF

sub_7_E698:
  $E698: LDY       #$FF                     ; A0 FF
  $E69A: STY       $9D                      ; 84 9D
  $E69C: ASL       A                        ; 0A
  $E69D: STA       $93                      ; 85 93
  $E69F: PLA                                ; 68
  $E6A0: STA       $97                      ; 85 97
  $E6A2: PLA                                ; 68
  $E6A3: STA       $98                      ; 85 98
  $E6A5: CLC                                ; 18
  $E6A6: LDA       $97                      ; A5 97
  $E6A8: ADC       #$01                     ; 69 01
  $E6AA: STA       $97                      ; 85 97
  $E6AC: LDA       $98                      ; A5 98
  $E6AE: ADC       #$00                     ; 69 00
  $E6B0: STA       $98                      ; 85 98
  $E6B2: LDY       $93                      ; A4 93
  $E6B4: LDA       $97,Y                    ; B1 97
  $E6B6: STA       $91                      ; 85 91
  $E6B8: INY                                ; C8
  $E6B9: LDA       $97,Y                    ; B1 97
  $E6BB: STA       $92                      ; 85 92
  $E6BD: LDY       #$00                     ; A0 00
  $E6BF: STY       $9D                      ; 84 9D
  $E6C1: JMP       $0091                    ; 6C 91 00

sub_7_E6C4:
  $E6C4: CMP       #$00                     ; C9 00
  $E6C6: BEQ       $E6EF                    ; F0 27
  $E6C8: BIT       $FFC0                    ; 2C C0 FF
  $E6CB: BNE       $E6F3                    ; D0 26
  $E6CD: BIT       $FFC1                    ; 2C C1 FF
  $E6D0: BNE       $E6F7                    ; D0 25
  $E6D2: BIT       $FFC2                    ; 2C C2 FF
  $E6D5: BNE       $E6FC                    ; D0 25
  $E6D7: BIT       $FFC3                    ; 2C C3 FF
  $E6DA: BNE       $E701                    ; D0 25
  $E6DC: BIT       $FFC4                    ; 2C C4 FF
  $E6DF: BNE       $E706                    ; D0 25
  $E6E1: BIT       $FFC5                    ; 2C C5 FF
  $E6E4: BNE       $E70B                    ; D0 25
  $E6E6: BIT       $FFC6                    ; 2C C6 FF
  $E6E9: BNE       $E710                    ; D0 25
  $E6EB: LDA       #$08                     ; A9 08
  $E6ED: BNE       $E698                    ; D0 A9
  $E6EF: LDA       #$00                     ; A9 00
  $E6F1: BNE       $E698                    ; D0 A5
  $E6F3: LDA       #$01                     ; A9 01
  $E6F5: BNE       $E698                    ; D0 A1
  $E6F7: LDA       #$02                     ; A9 02
  $E6F9: JMP       $E698                    ; 4C 98 E6
  $E6FC: LDA       #$03                     ; A9 03
  $E6FE: JMP       $E698                    ; 4C 98 E6
  $E701: LDA       #$04                     ; A9 04
  $E703: JMP       $E698                    ; 4C 98 E6
  $E706: LDA       #$05                     ; A9 05
  $E708: JMP       $E698                    ; 4C 98 E6
  $E70B: LDA       #$06                     ; A9 06
  $E70D: JMP       $E698                    ; 4C 98 E6
  $E710: LDA       #$07                     ; A9 07
  $E712: JMP       $E698                    ; 4C 98 E6

sub_7_E715:
  $E715: LDX       #$00                     ; A2 00
  $E717: LDY       #$40                     ; A0 40

sub_7_E719:
  $E719: LDA       #$F0                     ; A9 F0
  $E71B: STA       $0700,X                  ; 9D 00 07
  $E71E: INX                                ; E8
  $E71F: INX                                ; E8
  $E720: INX                                ; E8
  $E721: INX                                ; E8
  $E722: DEY                                ; 88
  $E723: BNE       $E71B                    ; D0 F6
  $E725: RTS                                ; 60

sub_7_E726:
  $E726: STA       $0504                    ; 8D 04 05
  $E729: LDA       #$00                     ; A9 00
  $E72B: STA       $0505                    ; 8D 05 05
  $E72E: STA       $0506                    ; 8D 06 05
  $E731: LDA       $0505                    ; AD 05 05
  $E734: INC       $0505                    ; EE 05 05
  $E737: CMP       #$00                     ; C9 00
  $E739: BNE       $E731                    ; D0 F6
  $E73B: INC       $0506                    ; EE 06 05
  $E73E: LDA       $0506                    ; AD 06 05
  $E741: CMP       $0504                    ; CD 04 05
  $E744: BNE       $E731                    ; D0 EB
  $E746: RTS                                ; 60

sub_7_E747:
  $E747: LDA       #$80                     ; A9 80
  $E749: STA       $06BF                    ; 8D BF 06
  $E74C: LDA       $06BF                    ; AD BF 06
  $E74F: CMP       #$01                     ; C9 01
  $E751: BNE       $E74C                    ; D0 F9
  $E753: RTS                                ; 60

sub_7_E754:
  $E754: LDA       #$80                     ; A9 80
  $E756: STA       $06C0                    ; 8D C0 06
  $E759: LDA       $06C0                    ; AD C0 06

sub_7_E75C:
  $E75C: CMP       #$01                     ; C9 01
  $E75E: BNE       $E759                    ; D0 F9
  $E760: RTS                                ; 60
  ; $E761: 82 bytes data/unreferenced (79 non-zero)
  ;   A9 8A 85 C1 AD 39 06 8D D7 06 A9 06 20 89 E5 A9

sub_7_E7B3:
  $E7B3: LDX       #$FF                     ; A2 FF
  $E7B5: BNE       $E7B9                    ; D0 02

sub_7_E7B7:
  $E7B7: LDX       #$00                     ; A2 00
  $E7B9: STX       $0672                    ; 8E 72 06
  $E7BC: STA       $066A                    ; 8D 6A 06
  $E7BF: JSR       $EC6D                    ; 20 6D EC
  $E7C2: RTS                                ; 60

sub_7_E7C3:
  $E7C3: LDX       #$FF                     ; A2 FF
  $E7C5: BNE       $E7C9                    ; D0 02
  $E7C7: LDX       #$00                     ; A2 00
  $E7C9: STX       $0672                    ; 8E 72 06
  $E7CC: STA       $066B                    ; 8D 6B 06
  $E7CF: JSR       $ECB8                    ; 20 B8 EC
  $E7D2: RTS                                ; 60

sub_7_E7D3:
  $E7D3: LDA       #$00                     ; A9 00
  $E7D5: STA       $06AC                    ; 8D AC 06
  $E7D8: STA       $06B5                    ; 8D B5 06
  $E7DB: LDA       $FFD4                    ; AD D4 FF
  $E7DE: STA       $C1                      ; 85 C1
  $E7E0: LDA       $FFD5                    ; AD D5 FF
  $E7E3: STA       $C2                      ; 85 C2
  $E7E5: RTS                                ; 60

sub_7_E7E6:
  $E7E6: LDA       #$F0                     ; A9 F0
  $E7E8: BNE       $E7EC                    ; D0 02
  $E7EA: LDA       #$0F                     ; A9 0F
  $E7EC: STA       $050A                    ; 8D 0A 05
  $E7EF: JSR       $E814                    ; 20 14 E8
  $E7F2: STX       $A9                      ; 86 A9
  $E7F4: STY       $AA                      ; 84 AA
  $E7F6: LDA       $A9                      ; A5 A9
  $E7F8: AND       #$F0                     ; 29 F0
  $E7FA: ORA       $D9                      ; 05 D9
  $E7FC: AND       #$F0                     ; 29 F0
  $E7FE: STA       $D9                      ; 85 D9
  $E800: LDA       $A9                      ; A5 A9
  $E802: AND       #$0F                     ; 29 0F
  $E804: ORA       $D9                      ; 05 D9
  $E806: STA       $D9                      ; 85 D9
  $E808: RTS                                ; 60

sub_7_E809:
  $E809: LDA       $D9                      ; A5 D9
  $E80B: PHA                                ; 48
  $E80C: LDA       #$00                     ; A9 00
  $E80E: STA       $D9                      ; 85 D9
  $E810: PLA                                ; 68
  $E811: CMP       #$00                     ; C9 00
  $E813: RTS                                ; 60

sub_7_E814:
  $E814: LDA       $A6                      ; A5 A6
  $E816: STA       $A5                      ; 85 A5
  $E818: LDA       $A8                      ; A5 A8
  $E81A: STA       $A7                      ; 85 A7
  $E81C: LDA       #$01                     ; A9 01
  $E81E: STA       $4016 ; JOY1             ; 8D 16 40
  $E821: LDA       #$00                     ; A9 00
  $E823: STA       $4016 ; JOY1             ; 8D 16 40
  $E826: LDX       #$08                     ; A2 08
  $E828: LDA       $4016 ; JOY1             ; AD 16 40
  $E82B: AND       #$03                     ; 29 03
  $E82D: CMP       #$01                     ; C9 01
  $E82F: ROR       $A6                      ; 66 A6
  $E831: LDA       $4017 ; JOY2             ; AD 17 40
  $E834: AND       #$03                     ; 29 03
  $E836: CMP       #$01                     ; C9 01
  $E838: ROR       $A8                      ; 66 A8
  $E83A: DEX                                ; CA
  $E83B: BNE       $E828                    ; D0 EB
  $E83D: LDA       $A6                      ; A5 A6
  $E83F: AND       $A5                      ; 25 A5
  $E841: AND       $050A                    ; 2D 0A 05
  $E844: EOR       #$FF                     ; 49 FF
  $E846: AND       $A6                      ; 25 A6
  $E848: TAX                                ; AA
  $E849: LDA       $A8                      ; A5 A8
  $E84B: AND       $A7                      ; 25 A7
  $E84D: AND       $050A                    ; 2D 0A 05
  $E850: EOR       #$FF                     ; 49 FF
  $E852: AND       $A8                      ; 25 A8
  $E854: TAY                                ; A8
  $E855: RTS                                ; 60

sub_7_E856:
  $E856: LDA       #$1E                     ; A9 1E
  $E858: STA       $2001 ; PPUMASK          ; 8D 01 20
  $E85B: STA       $AC                      ; 85 AC
  $E85D: LDA       #$FF                     ; A9 FF
  $E85F: STA       $9C                      ; 85 9C
  $E861: RTS                                ; 60

sub_7_E862:
  $E862: LDA       #$00                     ; A9 00
  $E864: STA       $2001 ; PPUMASK          ; 8D 01 20
  $E867: STA       $AC                      ; 85 AC
  $E869: RTS                                ; 60

sub_7_E86A:
  $E86A: LDA       #$00                     ; A9 00
  $E86C: STA       $9C                      ; 85 9C
  $E86E: LDA       #$FF                     ; A9 FF
  $E870: STA       $050B                    ; 8D 0B 05
  $E873: LDA       #$90                     ; A9 90
  $E875: STA       $AB                      ; 85 AB
  $E877: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $E87A: RTS                                ; 60

sub_7_E87B:
  $E87B: LDA       #$00                     ; A9 00
  $E87D: STA       $9C                      ; 85 9C
  $E87F: LDA       #$10                     ; A9 10
  $E881: STA       $AB                      ; 85 AB
  $E883: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $E886: RTS                                ; 60

sub_7_E887:
  $E887: LDA       #$F8                     ; A9 F8
  $E889: STA       $050A                    ; 8D 0A 05
  $E88C: JSR       $E87B                    ; 20 7B E8
  $E88F: JSR       $E862                    ; 20 62 E8

sub_7_E892:
  $E892: LDA       $2002 ; PPUSTATUS        ; AD 02 20
  $E895: BIT       $FFC7                    ; 2C C7 FF
  $E898: BNE       $E892                    ; D0 F8
  $E89A: LDA       $2002 ; PPUSTATUS        ; AD 02 20
  $E89D: BIT       $FFC7                    ; 2C C7 FF
  $E8A0: BEQ       $E89A                    ; F0 F8
  $E8A2: LDA       $2002 ; PPUSTATUS        ; AD 02 20
  $E8A5: LDA       #$3F                     ; A9 3F
  $E8A7: STA       $2006 ; PPUADDR          ; 8D 06 20
  $E8AA: LDA       #$00                     ; A9 00
  $E8AC: STA       $2006 ; PPUADDR          ; 8D 06 20
  $E8AF: LDX       #$20                     ; A2 20
  $E8B1: LDA       #$0F                     ; A9 0F
  $E8B3: STA       $2007 ; PPUDATA          ; 8D 07 20
  $E8B6: DEX                                ; CA
  $E8B7: BNE       $E8B3                    ; D0 FA
  $E8B9: LDA       #$01                     ; A9 01
  $E8BB: JSR       $E5B7                    ; 20 B7 E5
  $E8BE: JSR       $A9A4                    ; 20 A4 A9
  $E8C1: JMP       $E8D3                    ; 4C D3 E8

sub_7_E8C4:
  $E8C4: LDA       #$FD                     ; A9 FD
  $E8C6: BNE       $E8CA                    ; D0 02
  $E8C8: LDA       #$F8                     ; A9 F8
  $E8CA: STA       $050A                    ; 8D 0A 05
  $E8CD: JSR       $E87B                    ; 20 7B E8
  $E8D0: JSR       $E862                    ; 20 62 E8
  $E8D3: LDA       $2002 ; PPUSTATUS        ; AD 02 20
  $E8D6: LDA       $050A                    ; AD 0A 05
  $E8D9: STA       $96                      ; 85 96
  $E8DB: LDA       #$20                     ; A9 20
  $E8DD: JSR       $E8F0                    ; 20 F0 E8
  $E8E0: LDA       #$24                     ; A9 24
  $E8E2: JSR       $E8F0                    ; 20 F0 E8
  $E8E5: LDA       $050A                    ; AD 0A 05
  $E8E8: CMP       #$F8                     ; C9 F8
  $E8EA: BNE       $E8EF                    ; D0 03
  $E8EC: JSR       $E91A                    ; 20 1A E9
  $E8EF: RTS                                ; 60

sub_7_E8F0:
  $E8F0: STA       $2006 ; PPUADDR          ; 8D 06 20
  $E8F3: LDA       #$00                     ; A9 00
  $E8F5: STA       $2006 ; PPUADDR          ; 8D 06 20
  $E8F8: TAY                                ; A8
  $E8F9: LDA       #$03                     ; A9 03
  $E8FB: STA       $95                      ; 85 95
  $E8FD: LDA       $96                      ; A5 96
  $E8FF: STA       $2007 ; PPUDATA          ; 8D 07 20
  $E902: DEY                                ; 88
  $E903: BNE       $E8FF                    ; D0 FA
  $E905: DEC       $95                      ; C6 95
  $E907: BNE       $E8FF                    ; D0 F6
  $E909: STA       $2007 ; PPUDATA          ; 8D 07 20
  $E90C: INY                                ; C8
  $E90D: CPY       #$C0                     ; C0 C0
  $E90F: BCC       $E909                    ; 90 F8
  $E911: LDA       #$00                     ; A9 00
  $E913: STA       $2007 ; PPUDATA          ; 8D 07 20
  $E916: INY                                ; C8
  $E917: BNE       $E913                    ; D0 FA
  $E919: RTS                                ; 60

sub_7_E91A:
  $E91A: LDA       #$20                     ; A9 20
  $E91C: STA       $2006 ; PPUADDR          ; 8D 06 20
  $E91F: LDA       #$00                     ; A9 00
  $E921: STA       $2006 ; PPUADDR          ; 8D 06 20
  $E924: LDX       #$00                     ; A2 00
  $E926: LDA       #$FD                     ; A9 FD
  $E928: STA       $2007 ; PPUDATA          ; 8D 07 20
  $E92B: DEX                                ; CA
  $E92C: BNE       $E928                    ; D0 FA
  $E92E: LDA       #$22                     ; A9 22
  $E930: STA       $2006 ; PPUADDR          ; 8D 06 20
  $E933: LDA       #$C0                     ; A9 C0
  $E935: STA       $2006 ; PPUADDR          ; 8D 06 20
  $E938: LDX       #$00                     ; A2 00
  $E93A: LDA       #$FD                     ; A9 FD
  $E93C: STA       $2007 ; PPUDATA          ; 8D 07 20
  $E93F: DEX                                ; CA
  $E940: BNE       $E93C                    ; D0 FA
  $E942: RTS                                ; 60

sub_7_E943:
  $E943: LDA       $2002 ; PPUSTATUS        ; AD 02 20
  $E946: LDA       $AB                      ; A5 AB
  $E948: AND       #$FC                     ; 29 FC
  $E94A: STA       $AB                      ; 85 AB
  $E94C: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $E94F: LDA       #$00                     ; A9 00
  $E951: STA       $2005 ; PPUSCROLL        ; 8D 05 20
  $E954: STA       $2005 ; PPUSCROLL        ; 8D 05 20
  $E957: RTS                                ; 60

sub_7_E958:
  $E958: LDA       $0626                    ; AD 26 06
  $E95B: BEQ       $E95E                    ; F0 01
  $E95D: RTS                                ; 60
  $E95E: LDA       $0615                    ; AD 15 06
  $E961: BNE       $E96E                    ; D0 0B
  $E963: LDA       $06BF                    ; AD BF 06
  $E966: ORA       $06C0                    ; 0D C0 06
  $E969: AND       #$80                     ; 29 80
  $E96B: BNE       $E96E                    ; D0 01
  $E96D: RTS                                ; 60
  $E96E: LDA       $2002 ; PPUSTATUS        ; AD 02 20
  $E971: LDA       $AB                      ; A5 AB

sub_7_E973:
  $E973: AND       #$FB                     ; 29 FB
  $E975: STA       $AB                      ; 85 AB
  $E977: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $E97A: LDA       #$3F                     ; A9 3F
  $E97C: STA       $2006 ; PPUADDR          ; 8D 06 20
  $E97F: LDA       #$10                     ; A9 10
  $E981: STA       $2006 ; PPUADDR          ; 8D 06 20
  $E984: LDX       #$00                     ; A2 00
  $E986: LDA       $0605,X                  ; BD 05 06
  $E989: STA       $2007 ; PPUDATA          ; 8D 07 20
  $E98C: INX                                ; E8
  $E98D: CPX       #$10                     ; E0 10
  $E98F: BNE       $E986                    ; D0 F5
  $E991: LDA       #$00                     ; A9 00
  $E993: STA       $0615                    ; 8D 15 06
  $E996: JMP       $EA44                    ; 4C 44 EA
  $E999: LDA       #$00                     ; A9 00
  $E99B: STA       $0615                    ; 8D 15 06

sub_7_E99E:
  $E99E: RTS                                ; 60

sub_7_E99F:
  $E99F: LDA       $0626                    ; AD 26 06
  $E9A2: BEQ       $E99E                    ; F0 FA

sub_7_E9A4:
  $E9A4: LDA       $2002 ; PPUSTATUS        ; AD 02 20
  $E9A7: LDA       $AB                      ; A5 AB
  $E9A9: AND       #$FB                     ; 29 FB
  $E9AB: STA       $AB                      ; 85 AB
  $E9AD: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $E9B0: LDA       #$3F                     ; A9 3F
  $E9B2: STA       $2006 ; PPUADDR          ; 8D 06 20
  $E9B5: LDA       #$00                     ; A9 00
  $E9B7: STA       $2006 ; PPUADDR          ; 8D 06 20
  $E9BA: LDX       #$00                     ; A2 00
  $E9BC: LDA       $0616,X                  ; BD 16 06
  $E9BF: STA       $2007 ; PPUDATA          ; 8D 07 20
  $E9C2: INX                                ; E8
  $E9C3: CPX       #$10                     ; E0 10
  $E9C5: BNE       $E9BC                    ; D0 F5
  $E9C7: LDA       #$00                     ; A9 00
  $E9C9: STA       $0626                    ; 8D 26 06
  $E9CC: JMP       $EA44                    ; 4C 44 EA

sub_7_E9CF:
  $E9CF: LDA       $06AE                    ; AD AE 06
  $E9D2: BNE       $E9D5                    ; D0 01
  $E9D4: RTS                                ; 60
  $E9D5: LDA       $06AC                    ; AD AC 06
  $E9D8: BNE       $E9E4                    ; D0 0A
  $E9DA: LDA       $06AF                    ; AD AF 06
  $E9DD: CMP       #$05                     ; C9 05
  $E9DF: BNE       $E9E4                    ; D0 03
  $E9E1: INC       $06AC                    ; EE AC 06
  $E9E4: LDA       $06B1                    ; AD B1 06
  $E9E7: CMP       #$FF                     ; C9 FF
  $E9E9: BNE       $EA02                    ; D0 17
  $E9EB: LDA       #$00                     ; A9 00
  $E9ED: STA       $06B0                    ; 8D B0 06
  $E9F0: STA       $06B1                    ; 8D B1 06
  $E9F3: STA       $06B3                    ; 8D B3 06
  $E9F6: STA       $06AC                    ; 8D AC 06
  $E9F9: STA       $06AE                    ; 8D AE 06
  $E9FC: TAX                                ; AA
  $E9FD: LDA       #$0F                     ; A9 0F
  $E9FF: JMP       $EA31                    ; 4C 31 EA
  $EA02: LDA       $2002 ; PPUSTATUS        ; AD 02 20
  $EA05: LDA       $AB                      ; A5 AB
  $EA07: AND       #$FB                     ; 29 FB
  $EA09: STA       $AB                      ; 85 AB
  $EA0B: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $EA0E: LDA       $06B0                    ; AD B0 06
  $EA11: BEQ       $EA21                    ; F0 0E
  $EA13: CMP       #$01                     ; C9 01
  $EA15: BEQ       $EA2A                    ; F0 13
  $EA17: LDA       #$00                     ; A9 00
  $EA19: STA       $06B0                    ; 8D B0 06
  $EA1C: LDA       #$0F                     ; A9 0F
  $EA1E: JMP       $EA2F                    ; 4C 2F EA
  $EA21: LDX       $06AF                    ; AE AF 06
  $EA24: LDA       $EA55,X                  ; BD 55 EA
  $EA27: JMP       $EA2C                    ; 4C 2C EA
  $EA2A: LDA       #$10                     ; A9 10
  $EA2C: INC       $06B0                    ; EE B0 06
  $EA2F: LDX       #$00                     ; A2 00
  $EA31: LDY       #$3F                     ; A0 3F
  $EA33: STY       $2006 ; PPUADDR          ; 8C 06 20
  $EA36: STX       $2006 ; PPUADDR          ; 8E 06 20
  $EA39: STA       $2007 ; PPUDATA          ; 8D 07 20
  $EA3C: INX                                ; E8
  $EA3D: INX                                ; E8
  $EA3E: INX                                ; E8
  $EA3F: INX                                ; E8
  $EA40: CPX       #$10                     ; E0 10

sub_7_EA42:
  $EA42: BNE       $EA31                    ; D0 ED
  $EA44: LDA       #$3F                     ; A9 3F
  $EA46: STA       $2006 ; PPUADDR          ; 8D 06 20
  $EA49: LDA       #$00                     ; A9 00
  $EA4B: STA       $2006 ; PPUADDR          ; 8D 06 20
  $EA4E: STA       $2006 ; PPUADDR          ; 8D 06 20
  $EA51: STA       $2006 ; PPUADDR          ; 8D 06 20
  $EA54: RTS                                ; 60
  ; $EA55: 6 bytes data/unreferenced (6 non-zero)
  ;   16 21 32 39 26 37

sub_7_EA5B:
  $EA5B: LDA       $0527                    ; AD 27 05
  $EA5E: BNE       $EA61                    ; D0 01
  $EA60: RTS                                ; 60
  $EA61: LDY       #$06                     ; A0 06
  $EA63: LDA       $FFD2                    ; AD D2 FF
  $EA66: LSR       A                        ; 4A
  $EA67: TAX                                ; AA
  $EA68: DEX                                ; CA
  $EA69: BNE       $EA68                    ; D0 FD
  $EA6B: DEY                                ; 88
  $EA6C: BNE       $EA63                    ; D0 F5
  $EA6E: BIT       $2002 ; PPUSTATUS        ; 2C 02 20
  $EA71: BVC       $EA6E                    ; 50 FB
  $EA73: LDA       $0633                    ; AD 33 06
  $EA76: JSR       $E572                    ; 20 72 E5
  $EA79: LDA       $C1                      ; A5 C1
  $EA7B: AND       #$0F                     ; 29 0F
  $EA7D: ASL       A                        ; 0A
  $EA7E: TAY                                ; A8
  $EA7F: LDA       $EB13,Y                  ; B9 13 EB
  $EA82: STA       $2006 ; PPUADDR          ; 8D 06 20
  $EA85: LDA       $EB12,Y                  ; B9 12 EB
  $EA88: STA       $2006 ; PPUADDR          ; 8D 06 20
  $EA8B: LDX       $AF                      ; A6 AF
  $EA8D: LDA       $B0                      ; A5 B0
  $EA8F: EOR       $06D6                    ; 4D D6 06
  $EA92: ORA       $AB                      ; 05 AB
  $EA94: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $EA97: STX       $2005 ; PPUSCROLL        ; 8E 05 20
  $EA9A: LDA       #$00                     ; A9 00
  $EA9C: STA       $2005 ; PPUSCROLL        ; 8D 05 20
  $EA9F: LDA       $0632                    ; AD 32 06
  $EAA2: JSR       $E55B                    ; 20 5B E5
  $EAA5: LDY       $FFDA                    ; AC DA FF
  $EAA8: LDX       $FFDB                    ; AE DB FF
  $EAAB: DEX                                ; CA
  $EAAC: BNE       $EAAB                    ; D0 FD
  $EAAE: DEY                                ; 88
  $EAAF: BNE       $EAAB                    ; D0 FA
  $EAB1: LDA       $0635                    ; AD 35 06
  $EAB4: JSR       $E572                    ; 20 72 E5
  $EAB7: LDY       #$00                     ; A0 00
  $EAB9: STY       $2006 ; PPUADDR          ; 8C 06 20
  $EABC: STY       $2006 ; PPUADDR          ; 8C 06 20
  $EABF: LDA       #$22                     ; A9 22
  $EAC1: STA       $2006 ; PPUADDR          ; 8D 06 20
  $EAC4: LDA       #$C0                     ; A9 C0
  $EAC6: STA       $2006 ; PPUADDR          ; 8D 06 20
  $EAC9: LDA       $AB                      ; A5 AB
  $EACB: AND       #$FC                     ; 29 FC
  $EACD: STA       $2000 ; PPUCTRL          ; 8D 00 20
  $EAD0: STY       $2005 ; PPUSCROLL        ; 8C 05 20
  $EAD3: STY       $2005 ; PPUSCROLL        ; 8C 05 20
  $EAD6: STA       $AB                      ; 85 AB
  $EAD8: LDA       $0634                    ; AD 34 06
  $EADB: JSR       $E55B                    ; 20 5B E5
  $EADE: LDA       $C2                      ; A5 C2
  $EAE0: CLC                                ; 18
  $EAE1: ADC       #$01                     ; 69 01
  $EAE3: CMP       #$09                     ; C9 09
  $EAE5: BCC       $EAE9                    ; 90 02
  ; $EAE7: 41 bytes data/unreferenced (37 non-zero)
  ;   A9 00 85 C2 24 C1 10 0F C9 00 D0 1E A5 C1 38 E9

sub_7_EB10:
  $EB10: CMP       $60,X                    ; C1 60
  $EB12: BRK                                ; 00
  ; $EB13: 21 bytes data/unreferenced (20 non-zero)
  ;   21 E0 20 C0 20 A0 20 80 20 60 20 40 20 20 20 00

sub_7_EB28:
  $EB28: LDA       #$00                     ; A9 00
  $EB2A: STA       $0527                    ; 8D 27 05
  $EB2D: STA       $06D6                    ; 8D D6 06
  $EB30: RTS                                ; 60

sub_7_EB31:
  $EB31: LDA       #$00                     ; A9 00
  $EB33: BEQ       $EB2D                    ; F0 F8

sub_7_EB35:
  $EB35: LDA       #$01                     ; A9 01
  $EB37: BNE       $EB2D                    ; D0 F4

sub_7_EB39:
  $EB39: LDA       $0639                    ; AD 39 06
  $EB3C: STA       $0668                    ; 8D 68 06
  $EB3F: LDA       $050E                    ; AD 0E 05
  $EB42: CMP       #$0B                     ; C9 0B
  $EB44: BCS       $EB4E                    ; B0 08
  $EB46: LDA       #$04                     ; A9 04
  $EB48: JSR       $E589                    ; 20 89 E5
  $EB4B: JMP       $EB53                    ; 4C 53 EB
  $EB4E: LDA       #$05                     ; A9 05
  $EB50: JSR       $E589                    ; 20 89 E5
  $EB53: LDA       $051B                    ; AD 1B 05
  $EB56: BEQ       $EB74                    ; F0 1C
  $EB58: LDA       #$01                     ; A9 01
  $EB5A: STA       $050D                    ; 8D 0D 05
  $EB5D: JSR       $EB75                    ; 20 75 EB
  $EB60: LDA       $050D                    ; AD 0D 05
  $EB63: CMP       $051B                    ; CD 1B 05
  $EB66: BEQ       $EB6E                    ; F0 06
  $EB68: INC       $050D                    ; EE 0D 05
  $EB6B: JMP       $EB5D                    ; 4C 5D EB
  $EB6E: LDA       $0668                    ; AD 68 06
  $EB71: JSR       $E589                    ; 20 89 E5
  $EB74: RTS                                ; 60

sub_7_EB75:
  $EB75: LDA       $050E                    ; AD 0E 05
  $EB78: ASL       A                        ; 0A
  $EB79: TAX                                ; AA
  $EB7A: LDA       $8000,X ; MMC1 bank register ; BD 00 80
  $EB7D: STA       $C3                      ; 85 C3
  $EB7F: LDA       $8001,X                  ; BD 01 80
  $EB82: STA       $C4                      ; 85 C4
  $EB84: LDY       $050D                    ; AC 0D 05
  $EB87: LDA       $051B,Y                  ; B9 1B 05
  $EB8A: ASL       A                        ; 0A
  $EB8B: TAY                                ; A8
  $EB8C: LDA       $C3,Y                    ; B1 C3
  $EB8E: STA       $C5                      ; 85 C5
  $EB90: INY                                ; C8
  $EB91: LDA       $C3,Y                    ; B1 C3
  $EB93: STA       $C6                      ; 85 C6
  $EB95: LDY       #$00                     ; A0 00
  $EB97: INY                                ; C8
  $EB98: LDA       $C5,Y                    ; B1 C5
  $EB9A: STA       $0512                    ; 8D 12 05
  $EB9D: INY                                ; C8
  $EB9E: LDA       $C5,Y                    ; B1 C5
  $EBA0: LSR       A                        ; 4A
  $EBA1: LSR       A                        ; 4A
  $EBA2: STA       $0513                    ; 8D 13 05
  $EBA5: LDA       #$00                     ; A9 00
  $EBA7: STA       $0669                    ; 8D 69 06
  $EBAA: LDY       #$03                     ; A0 03
  $EBAC: LDX       $0512                    ; AE 12 05
  $EBAF: LDA       $C5,Y                    ; B1 C5
  $EBB1: CLC                                ; 18
  $EBB2: ADC       $06EE                    ; 6D EE 06
  $EBB5: CMP       #$40                     ; C9 40
  $EBB7: BCS       $EBBB                    ; B0 02
  $EBB9: LDA       #$EF                     ; A9 EF
  $EBBB: JSR       $EBD5                    ; 20 D5 EB
  $EBBE: JSR       $EBD3                    ; 20 D3 EB
  $EBC1: JSR       $EBD3                    ; 20 D3 EB
  $EBC4: JSR       $EBD3                    ; 20 D3 EB
  $EBC7: INC       $0669                    ; EE 69 06
  $EBCA: LDA       $0669                    ; AD 69 06
  $EBCD: CMP       $0513                    ; CD 13 05
  $EBD0: BNE       $EBAF                    ; D0 DD
  $EBD2: RTS                                ; 60

sub_7_EBD3:
  $EBD3: LDA       $C5,Y                    ; B1 C5

sub_7_EBD5:
  $EBD5: STA       $0700,X                  ; 9D 00 07
  $EBD8: INY                                ; C8
  $EBD9: INX                                ; E8
  $EBDA: RTS                                ; 60

sub_7_EBDB:
  $EBDB: LDA       $0639                    ; AD 39 06
  $EBDE: STA       $06BE                    ; 8D BE 06
  $EBE1: LDA       #$04                     ; A9 04
  $EBE3: JSR       $E589                    ; 20 89 E5
  $EBE6: JSR       $8200                    ; 20 00 82
  $EBE9: LDA       $06BE                    ; AD BE 06
  $EBEC: JMP       $E589                    ; 4C 89 E5
  ; $EBEF: 5 bytes data/unreferenced (5 non-zero)
  ;   02 01 03 03 01

sub_7_EBF4:
  $EBF4: ORA       $01,X                    ; 01 01
  $EBF6: ORA       $01,X                    ; 01 01
  ; $EBF8: 117 bytes data/unreferenced (115 non-zero)
  ;   03 01 04 00 01 05 04 01 03 AD 39 06 8D 71 06 A9

sub_7_EC6D:
  $EC6D: LDA       $0639                    ; AD 39 06
  $EC70: STA       $0685                    ; 8D 85 06
  $EC73: LDA       #$00                     ; A9 00
  $EC75: STA       $0640                    ; 8D 40 06
  $EC78: LDA       #$04                     ; A9 04
  $EC7A: STA       $0642                    ; 8D 42 06
  $EC7D: LDA       #$06                     ; A9 06
  $EC7F: JSR       $E589                    ; 20 89 E5
  $EC82: LDA       $066A                    ; AD 6A 06
  $EC85: STA       $0693                    ; 8D 93 06
  $EC88: JSR       $ED1A                    ; 20 1A ED
  $EC8B: LDA       #$00                     ; A9 00
  $EC8D: STA       $0515                    ; 8D 15 05
  $EC90: LDA       $E1                      ; A5 E1
  $EC92: BNE       $EC9A                    ; D0 06
  $EC94: JSR       $EBDB                    ; 20 DB EB
  $EC97: JSR       $EB39                    ; 20 39 EB
  $EC9A: LDA       #$0C                     ; A9 0C
  $EC9C: JSR       $E726                    ; 20 26 E7
  $EC9F: LDA       $0641                    ; AD 41 06
  $ECA2: BNE       $EC90                    ; D0 EC
  $ECA4: LDA       $0672                    ; AD 72 06
  $ECA7: BNE       $ECB1                    ; D0 08
  $ECA9: JSR       $E809                    ; 20 09 E8
  $ECAC: BIT       $FFC0                    ; 2C C0 FF
  $ECAF: BEQ       $ECA9                    ; F0 F8
  $ECB1: LDA       $0685                    ; AD 85 06
  $ECB4: JSR       $E589                    ; 20 89 E5
  $ECB7: RTS                                ; 60

sub_7_ECB8:
  $ECB8: LDA       $0639                    ; AD 39 06
  $ECBB: STA       $0686                    ; 8D 86 06
  $ECBE: LDA       #$01                     ; A9 01
  $ECC0: STA       $0640                    ; 8D 40 06
  $ECC3: LDA       #$04                     ; A9 04
  $ECC5: STA       $0642                    ; 8D 42 06
  $ECC8: LDA       #$06                     ; A9 06
  $ECCA: JSR       $E589                    ; 20 89 E5
  $ECCD: LDA       $066B                    ; AD 6B 06
  $ECD0: STA       $0693                    ; 8D 93 06
  $ECD3: JSR       $ED1A                    ; 20 1A ED
  $ECD6: LDA       #$00                     ; A9 00
  $ECD8: STA       $06B6                    ; 8D B6 06
  $ECDB: STA       $06B7                    ; 8D B7 06
  $ECDE: LDA       $0640                    ; AD 40 06
  $ECE1: CMP       #$01                     ; C9 01
  $ECE3: BNE       $ECFC                    ; D0 17
  $ECE5: LDA       $FFCA                    ; AD CA FF
  $ECE8: JSR       $E726                    ; 20 26 E7
  $ECEB: INC       $06B7                    ; EE B7 06
  $ECEE: LDA       $06B7                    ; AD B7 06
  $ECF1: AND       #$01                     ; 29 01
  $ECF3: STA       $0525                    ; 8D 25 05
  $ECF6: JSR       $EE37                    ; 20 37 EE
  $ECF9: JMP       $ED01                    ; 4C 01 ED
  $ECFC: LDA       #$30                     ; A9 30
  $ECFE: JSR       $E726                    ; 20 26 E7
  $ED01: LDA       $0641                    ; AD 41 06
  $ED04: BNE       $ECDE                    ; D0 D8
  $ED06: LDA       $0672                    ; AD 72 06
  $ED09: BNE       $ED13                    ; D0 08
  $ED0B: JSR       $E809                    ; 20 09 E8
  $ED0E: BIT       $FFC0                    ; 2C C0 FF
  $ED11: BEQ       $ED0B                    ; F0 F8
  $ED13: LDA       $0686                    ; AD 86 06
  $ED16: JSR       $E589                    ; 20 89 E5
  $ED19: RTS                                ; 60

sub_7_ED1A:
  $ED1A: JSR       $ED23                    ; 20 23 ED
  $ED1D: LDA       #$01                     ; A9 01
  $ED1F: STA       $0641                    ; 8D 41 06
  $ED22: RTS                                ; 60

sub_7_ED23:
  $ED23: LDX       #$00                     ; A2 00
  $ED25: LDA       $A479,X                  ; BD 79 A4
  $ED28: STA       $D3                      ; 85 D3
  $ED2A: INX                                ; E8
  $ED2B: LDA       $A479,X                  ; BD 79 A4
  $ED2E: STA       $D4                      ; 85 D4
  $ED30: LDA       $0693                    ; AD 93 06
  $ED33: ASL       A                        ; 0A
  $ED34: STA       $066C                    ; 8D 6C 06
  $ED37: LDA       $D4                      ; A5 D4
  $ED39: ADC       #$00                     ; 69 00
  $ED3B: STA       $D4                      ; 85 D4
  $ED3D: LDA       $D3                      ; A5 D3
  $ED3F: CLC                                ; 18
  $ED40: ADC       $066C                    ; 6D 6C 06
  $ED43: STA       $D3                      ; 85 D3
  $ED45: LDA       $D4                      ; A5 D4
  $ED47: ADC       #$00                     ; 69 00
  $ED49: STA       $D4                      ; 85 D4
  $ED4B: LDY       #$00                     ; A0 00
  $ED4D: LDA       $D3,Y                    ; B1 D3
  $ED4F: STA       $D1                      ; 85 D1
  $ED51: INY                                ; C8
  $ED52: LDA       $D3,Y                    ; B1 D3
  $ED54: STA       $D2                      ; 85 D2
  $ED56: RTS                                ; 60

sub_7_ED57:
  $ED57: LDA       #$00                     ; A9 00
  $ED59: STA       $0690                    ; 8D 90 06
  $ED5C: JSR       $EB35                    ; 20 35 EB
  $ED5F: LDA       $0670                    ; AD 70 06
  $ED62: CMP       #$02                     ; C9 02
  $ED64: BEQ       $ED8F                    ; F0 29
  $ED66: CMP       #$03                     ; C9 03
  $ED68: BEQ       $ED8F                    ; F0 25
  $ED6A: LDA       #$01                     ; A9 01
  $ED6C: JSR       $E589                    ; 20 89 E5
  $ED6F: JSR       $A973                    ; 20 73 A9
  $ED72: CMP       #$02                     ; C9 02
  $ED74: BEQ       $ED87                    ; F0 11
  $ED76: CMP       #$04                     ; C9 04
  $ED78: BEQ       $ED87                    ; F0 0D
  $ED7A: CMP       #$08                     ; C9 08
  $ED7C: BEQ       $ED87                    ; F0 09
  $ED7E: CMP       #$0A                     ; C9 0A
  $ED80: BNE       $EDB7                    ; D0 35
  $ED82: LDA       $06CE                    ; AD CE 06
  $ED85: BNE       $EDB7                    ; D0 30
  $ED87: LDA       #$FF                     ; A9 FF
  $ED89: STA       $0690                    ; 8D 90 06
  $ED8C: JMP       $EDB7                    ; 4C B7 ED
  $ED8F: INC       $067C                    ; EE 7C 06
  $ED92: LDA       $050E                    ; AD 0E 05
  $ED95: CMP       #$02                     ; C9 02
  $ED97: BNE       $EDB7                    ; D0 1E
  $ED99: LDA       $0533                    ; AD 33 05
  $ED9C: CMP       #$01                     ; C9 01
  $ED9E: BNE       $EDB7                    ; D0 17
  $EDA0: LDA       #$08                     ; A9 08
  $EDA2: STA       $050E                    ; 8D 0E 05
  $EDA5: LDA       #$0A                     ; A9 0A
  $EDA7: STA       $06B8                    ; 8D B8 06
  $EDAA: LDA       #$FF                     ; A9 FF
  $EDAC: STA       $0690                    ; 8D 90 06
  $EDAF: JMP       $EDB7                    ; 4C B7 ED
  $EDB2: LDA       #$FF                     ; A9 FF
  $EDB4: JMP       $EDB9                    ; 4C B9 ED

sub_7_EDB7:
  $EDB7: LDA       #$00                     ; A9 00
  $EDB9: STA       $E2                      ; 85 E2
  $EDBB: LDA       $0639                    ; AD 39 06
  $EDBE: STA       $06DE                    ; 8D DE 06
  $EDC1: JSR       $EB35                    ; 20 35 EB
  $EDC4: LDA       #$01                     ; A9 01
  $EDC6: JSR       $E589                    ; 20 89 E5
  $EDC9: JSR       $A99E                    ; 20 9E A9
  $EDCC: JSR       $E86A                    ; 20 6A E8
  $EDCF: JSR       $E856                    ; 20 56 E8
  $EDD2: LDA       #$01                     ; A9 01
  $EDD4: STA       $0631                    ; 8D 31 06
  $EDD7: STA       $0635                    ; 8D 35 06
  $EDDA: JSR       $E65F                    ; 20 5F E6
  $EDDD: JSR       $E64F                    ; 20 4F E6
  $EDE0: JSR       $E623                    ; 20 23 E6
  $EDE3: LDA       #$05                     ; A9 05
  $EDE5: STA       $0634                    ; 8D 34 06
  $EDE8: LDA       #$00                     ; A9 00
  $EDEA: STA       $0527                    ; 8D 27 05
  $EDED: JSR       $E690                    ; 20 90 E6
  $EDF0: JSR       $E67B                    ; 20 7B E6
  $EDF3: LDA       #$05                     ; A9 05
  $EDF5: JSR       $E589                    ; 20 89 E5
  $EDF8: JSR       $942E                    ; 20 2E 94
  $EDFB: JSR       $94B1                    ; 20 B1 94
  $EDFE: LDA       #$01                     ; A9 01
  $EE00: STA       $0527                    ; 8D 27 05
  $EE03: LDA       #$04                     ; A9 04
  $EE05: JSR       $E5DB                    ; 20 DB E5
  $EE08: LDA       $E2                      ; A5 E2
  $EE0A: BEQ       $EE15                    ; F0 09
  $EE0C: JSR       $E5EC                    ; 20 EC E5
  $EE0F: JSR       $DFA2                    ; 20 A2 DF
  $EE12: JMP       $EE1A                    ; 4C 1A EE
  $EE15: LDA       #$07                     ; A9 07
  $EE17: JSR       $E5FF                    ; 20 FF E5
  $EE1A: JSR       $DFC0                    ; 20 C0 DF
  $EE1D: JSR       $EBDB                    ; 20 DB EB
  $EE20: JSR       $EB39                    ; 20 39 EB
  $EE23: JSR       $EE37                    ; 20 37 EE
  $EE26: LDA       $050E                    ; AD 0E 05
  $EE29: CMP       #$0B                     ; C9 0B
  $EE2B: BCC       $EE30                    ; 90 03
  $EE2D: JSR       $E747                    ; 20 47 E7
  $EE30: LDA       $06DE                    ; AD DE 06
  $EE33: JSR       $E589                    ; 20 89 E5
  $EE36: RTS                                ; 60

sub_7_EE37:
  $EE37: LDA       $0639                    ; AD 39 06
  $EE3A: STA       $0689                    ; 8D 89 06
  $EE3D: LDA       #$06                     ; A9 06
  $EE3F: JSR       $E589                    ; 20 89 E5
  $EE42: LDA       $0533                    ; AD 33 05
  $EE45: ASL       A                        ; 0A
  $EE46: TAX                                ; AA
  $EE47: LDA       $949D,X                  ; BD 9D 94
  $EE4A: STA       $C7                      ; 85 C7
  $EE4C: INX                                ; E8
  $EE4D: LDA       $949D,X                  ; BD 9D 94
  $EE50: STA       $C8                      ; 85 C8
  $EE52: LDA       $0525                    ; AD 25 05
  $EE55: ASL       A                        ; 0A
  $EE56: ASL       A                        ; 0A
  $EE57: TAY                                ; A8
  $EE58: LDX       #$00                     ; A2 00
  $EE5A: LDA       $C7,Y                    ; B1 C7
  $EE5C: STA       $CB,X                    ; 95 CB
  $EE5E: INY                                ; C8
  $EE5F: INX                                ; E8
  $EE60: CPX       #$04                     ; E0 04
  $EE62: BNE       $EE5A                    ; D0 F6
  $EE64: LDY       #$00                     ; A0 00
  $EE66: LDA       $CB,Y                    ; B1 CB
  $EE68: STA       $C9                      ; 85 C9
  $EE6A: INY                                ; C8
  $EE6B: LDA       $CB,Y                    ; B1 CB
  $EE6D: STA       $CA                      ; 85 CA
  $EE6F: INY                                ; C8
  $EE70: LDA       $CB,Y                    ; B1 CB
  $EE72: STA       $0536                    ; 8D 36 05
  $EE75: INY                                ; C8
  $EE76: LDA       $CB,Y                    ; B1 CB
  $EE78: STA       $0537                    ; 8D 37 05
  $EE7B: LDA       $CB                      ; A5 CB
  $EE7D: CLC                                ; 18
  $EE7E: ADC       #$04                     ; 69 04
  $EE80: STA       $CB                      ; 85 CB
  $EE82: LDA       #$00                     ; A9 00
  $EE84: ADC       $CC                      ; 65 CC
  $EE86: STA       $CC                      ; 85 CC
  $EE88: LDA       #$00                     ; A9 00
  $EE8A: STA       $0529                    ; 8D 29 05
  $EE8D: LDA       #$01                     ; A9 01
  $EE8F: STA       $0528                    ; 8D 28 05
  $EE92: STA       $0526                    ; 8D 26 05
  $EE95: LDA       $0528                    ; AD 28 05
  $EE98: BNE       $EE95                    ; D0 FB
  $EE9A: LDA       $0689                    ; AD 89 06
  $EE9D: JSR       $E589                    ; 20 89 E5
  $EEA0: RTS                                ; 60

sub_7_EEA1:
  $EEA1: JSR       $EB35                    ; 20 35 EB
  $EEA4: LDA       $050E                    ; AD 0E 05
  $EEA7: CMP       #$0F                     ; C9 0F
  $EEA9: BNE       $EEAE                    ; D0 03
  $EEAB: JMP       $EFBE                    ; 4C BE EF
  $EEAE: CMP       #$10                     ; C9 10
  $EEB0: BNE       $EEB5                    ; D0 03
  $EEB2: JMP       $F00A                    ; 4C 0A F0
  $EEB5: CMP       #$0B                     ; C9 0B
  $EEB7: BCC       $EEBF                    ; 90 06
  $EEB9: JSR       $DF99                    ; 20 99 DF
  $EEBC: JMP       $EEC2                    ; 4C C2 EE
  $EEBF: JSR       $DFBA                    ; 20 BA DF
  $EEC2: LDA       #$07                     ; A9 07
  $EEC4: JSR       $E5FF                    ; 20 FF E5
  $EEC7: JSR       $E610                    ; 20 10 E6
  $EECA: LDX       $050E                    ; AE 0E 05
  $EECD: LDA       $EBEF,X                  ; BD EF EB
  $EED0: STA       $0514                    ; 8D 14 05
  $EED3: LDA       $DD                      ; A5 DD
  $EED5: STA       $0515                    ; 8D 15 05
  $EED8: JSR       $EBDB                    ; 20 DB EB
  $EEDB: JSR       $EB39                    ; 20 39 EB
  $EEDE: LDA       $050E                    ; AD 0E 05
  $EEE1: CMP       #$0A                     ; C9 0A
  $EEE3: BNE       $EF21                    ; D0 3C
  $EEE5: JSR       $DFBA                    ; 20 BA DF
  $EEE8: JSR       $DFB1                    ; 20 B1 DF
  $EEEB: LDA       $06CE                    ; AD CE 06
  $EEEE: JSR       $E698                    ; 20 98 E6
  $EEF1: AND       $EF,X                    ; 21 EF
  ; $EEF3: 46 bytes data/unreferenced (46 non-zero)
  ;   F7 EE 0C EF A9 01 8D D5 06 A9 E3 20 B7 E7 A9 E4
  $EF21: LDA       #$01                     ; A9 01
  $EF23: JSR       $E589                    ; 20 89 E5
  $EF26: JSR       $AA42                    ; 20 42 AA
  $EF29: LDA       #$FF                     ; A9 FF
  $EF2B: STA       $0672                    ; 8D 72 06
  $EF2E: JSR       $EC6D                    ; 20 6D EC
  $EF31: LDA       $AA                      ; A5 AA
  $EF33: BIT       $FFC0                    ; 2C C0 FF
  $EF36: BEQ       $EF40                    ; F0 08
  $EF38: LDA       $FFDE                    ; AD DE FF
  $EF3B: BEQ       $EF40                    ; F0 03
  $EF3D: JMP       $EFB6                    ; 4C B6 EF
  $EF40: LDA       $A9                      ; A5 A9
  $EF42: BIT       $FFC0                    ; 2C C0 FF
  $EF45: BEQ       $EF31                    ; F0 EA
  $EF47: LDA       #$00                     ; A9 00
  $EF49: STA       $0672                    ; 8D 72 06
  $EF4C: JSR       $DFB1                    ; 20 B1 DF
  $EF4F: JSR       $ECB8                    ; 20 B8 EC
  $EF52: LDA       $050E                    ; AD 0E 05
  $EF55: BEQ       $EF64                    ; F0 0D
  $EF57: CMP       #$0D                     ; C9 0D
  $EF59: BEQ       $EF64                    ; F0 09
  $EF5B: CMP       #$0C                     ; C9 0C
  $EF5D: BEQ       $EF64                    ; F0 05
  $EF5F: LDA       $06B8                    ; AD B8 06
  $EF62: BEQ       $EF67                    ; F0 03
  $EF64: JMP       $EF8B                    ; 4C 8B EF
  $EF67: JSR       $EB31                    ; 20 31 EB
  $EF6A: LDA       #$06                     ; A9 06
  $EF6C: JSR       $E589                    ; 20 89 E5
  $EF6F: JSR       $925F                    ; 20 5F 92
  $EF72: JSR       $EDB7                    ; 20 B7 ED

sub_7_EF75:
  $EF75: LDA       $0639                    ; AD 39 06
  $EF78: STA       $068B                    ; 8D 8B 06
  $EF7B: LDA       #$F0                     ; A9 F0
  $EF7D: STA       $0728                    ; 8D 28 07
  $EF80: JSR       $FAE6                    ; 20 E6 FA
  $EF83: LDA       #$01                     ; A9 01
  $EF85: JSR       $E589                    ; 20 89 E5
  $EF88: JSR       $A892                    ; 20 92 A8
  $EF8B: LDA       $EE                      ; A5 EE
  $EF8D: BNE       $EF9C                    ; D0 0D
  $EF8F: LDA       $050E                    ; AD 0E 05
  $EF92: CMP       #$0B                     ; C9 0B
  $EF94: BCS       $EF99                    ; B0 03
  $EF96: JSR       $DF92                    ; 20 92 DF
  $EF99: JSR       $DFA2                    ; 20 A2 DF
  $EF9C: LDA       $050E                    ; AD 0E 05
  $EF9F: CMP       #$0B                     ; C9 0B
  $EFA1: BCC       $EFA7                    ; 90 04
  $EFA3: LDA       #$05                     ; A9 05
  $EFA5: BNE       $EFA9                    ; D0 02
  $EFA7: LDA       #$04                     ; A9 04
  $EFA9: JSR       $E5DB                    ; 20 DB E5
  $EFAC: JSR       $E5EC                    ; 20 EC E5
  $EFAF: LDA       $068B                    ; AD 8B 06
  $EFB2: JSR       $E589                    ; 20 89 E5
  $EFB5: RTS                                ; 60
  $EFB6: LDA       #$01                     ; A9 01
  $EFB8: STA       $0670                    ; 8D 70 06
  $EFBB: STA       $E9                      ; 85 E9
  $EFBD: RTS                                ; 60
  $EFBE: JSR       $EB35                    ; 20 35 EB
  $EFC1: LDA       #$03                     ; A9 03
  $EFC3: JSR       $E5FF                    ; 20 FF E5
  $EFC6: JSR       $DF99                    ; 20 99 DF
  $EFC9: LDA       #$00                     ; A9 00
  $EFCB: STA       $0515                    ; 8D 15 05
  $EFCE: LDA       #$04                     ; A9 04
  $EFD0: STA       $0514                    ; 8D 14 05
  $EFD3: LDA       #$A1                     ; A9 A1
  $EFD5: JSR       $E7B3                    ; 20 B3 E7
  $EFD8: LDA       $A9                      ; A5 A9
  $EFDA: BIT       $FFC0                    ; 2C C0 FF
  $EFDD: BEQ       $EFD8                    ; F0 F9
  $EFDF: LDA       #$00                     ; A9 00
  $EFE1: STA       $E3                      ; 85 E3
  $EFE3: STA       $E4                      ; 85 E4
  $EFE5: LDA       #$C0                     ; A9 C0
  $EFE7: JSR       $FAA1                    ; 20 A1 FA
  $EFEA: JSR       $FA9B                    ; 20 9B FA
  $EFED: JSR       $FA9B                    ; 20 9B FA
  $EFF0: JSR       $FA9B                    ; 20 9B FA
  $EFF3: LDA       #$03                     ; A9 03
  $EFF5: STA       $0535                    ; 8D 35 05
  $EFF8: LDA       $A9                      ; A5 A9
  $EFFA: BIT       $FFC0                    ; 2C C0 FF
  $EFFD: BNE       $EFF8                    ; D0 F9
  $EFFF: LDA       #$05                     ; A9 05
  $F001: JSR       $E589                    ; 20 89 E5
  $F004: JSR       $A2B0                    ; 20 B0 A2
  $F007: BNE       $EFFF                    ; D0 F6
  $F009: RTS                                ; 60
  $F00A: JSR       $EB35                    ; 20 35 EB
  $F00D: LDA       #$01                     ; A9 01
  $F00F: JSR       $E589                    ; 20 89 E5
  $F012: JSR       $A189                    ; 20 89 A1
  $F015: RTS                                ; 60
  ; $F016: 15 bytes data/unreferenced (13 non-zero)
  ;   00 01 02 03 04 05 0F 06 10 07 08 09 0C 0A 00

sub_7_F025:
  $F025: LDA       $0584                    ; AD 84 05
  $F028: LDX       #$00                     ; A2 00
  $F02A: STX       $0584                    ; 8E 84 05
  $F02D: JSR       $E698                    ; 20 98 E6
  ; $F030: 117 bytes data/unreferenced (116 non-zero)
  ;   3C F0 57 F0 B1 F0 D3 F0 41 F0 D9 F1 A9 00 85 DB
  $F0A5: JSR       $F813                    ; 20 13 F8
  $F0A8: LDA       $0670                    ; AD 70 06

sub_7_F0AB:
  $F0AB: BEQ       $F0AE                    ; F0 01
  $F0AD: RTS                                ; 60
  $F0AE: JMP       $F1C6                    ; 4C C6 F1
  $F0B1: LDA       #$03                     ; A9 03
  $F0B3: STA       $DB                      ; 85 DB
  $F0B5: JSR       $F2A6                    ; 20 A6 F2
  $F0B8: LDA       #$05                     ; A9 05
  $F0BA: JSR       $E589                    ; 20 89 E5
  $F0BD: JSR       $9C91                    ; 20 91 9C
  $F0C0: LDA       $0670                    ; AD 70 06
  $F0C3: BEQ       $F0C6                    ; F0 01
  $F0C5: RTS                                ; 60
  $F0C6: LDA       $DC                      ; A5 DC
  $F0C8: BEQ       $F0CD                    ; F0 03
  $F0CA: JMP       $F0A5                    ; 4C A5 F0
  $F0CD: JSR       $DF92                    ; 20 92 DF
  $F0D0: JMP       $F1C6                    ; 4C C6 F1
  $F0D3: LDA       #$04                     ; A9 04
  $F0D5: STA       $DB                      ; 85 DB
  $F0D7: LDA       $050E                    ; AD 0E 05
  $F0DA: BNE       $F0DF                    ; D0 03
  $F0DC: JMP       $F238                    ; 4C 38 F2
  $F0DF: CMP       #$02                     ; C9 02
  $F0E1: BNE       $F0E8                    ; D0 05
  $F0E3: LDA       #$8C                     ; A9 8C
  $F0E5: JMP       $F261                    ; 4C 61 F2
  $F0E8: CMP       #$03                     ; C9 03
  $F0EA: BNE       $F0F1                    ; D0 05
  $F0EC: LDA       #$8C                     ; A9 8C
  $F0EE: JMP       $F261                    ; 4C 61 F2
  $F0F1: CMP       #$05                     ; C9 05
  $F0F3: BNE       $F106                    ; D0 11
  $F0F5: LDA       $0533                    ; AD 33 05
  $F0F8: CMP       #$04                     ; C9 04
  $F0FA: BNE       $F101                    ; D0 05
  $F0FC: LDA       #$8C                     ; A9 8C
  $F0FE: JMP       $F103                    ; 4C 03 F1
  $F101: LDA       #$39                     ; A9 39
  $F103: JMP       $F261                    ; 4C 61 F2
  $F106: CMP       #$0D                     ; C9 0D
  $F108: BNE       $F10D                    ; D0 03
  $F10A: JMP       $F1D9                    ; 4C D9 F1
  $F10D: CMP       #$07                     ; C9 07
  $F10F: BNE       $F123                    ; D0 12
  $F111: INC       $DC                      ; E6 DC
  $F113: LDA       #$01                     ; A9 01
  $F115: STA       $0514                    ; 8D 14 05
  $F118: JSR       $DFBA                    ; 20 BA DF
  $F11B: LDA       #$8C                     ; A9 8C
  $F11D: JSR       $E7B3                    ; 20 B3 E7
  $F120: JMP       $F0A5                    ; 4C A5 F0
  $F123: CMP       #$08                     ; C9 08
  $F125: BNE       $F141                    ; D0 1A
  $F127: LDA       $06B8                    ; AD B8 06
  $F12A: BEQ       $F12F                    ; F0 03
  $F12C: JMP       $F1C6                    ; 4C C6 F1
  $F12F: INC       $DC                      ; E6 DC
  $F131: LDA       #$01                     ; A9 01
  $F133: STA       $0514                    ; 8D 14 05
  $F136: JSR       $DFBA                    ; 20 BA DF
  $F139: LDA       #$BD                     ; A9 BD
  $F13B: JSR       $E7B3                    ; 20 B3 E7
  $F13E: JMP       $F0A5                    ; 4C A5 F0
  $F141: CMP       #$09                     ; C9 09
  $F143: BNE       $F14A                    ; D0 05
  $F145: LDA       #$CA                     ; A9 CA
  $F147: JMP       $F261                    ; 4C 61 F2
  $F14A: CMP       #$0C                     ; C9 0C
  $F14C: BNE       $F153                    ; D0 05
  $F14E: LDA       #$D4                     ; A9 D4
  $F150: JMP       $F261                    ; 4C 61 F2
  $F153: CMP       #$0A                     ; C9 0A
  $F155: BNE       $F180                    ; D0 29
  $F157: LDA       $06CE                    ; AD CE 06
  $F15A: CMP       #$02                     ; C9 02
  $F15C: BEQ       $F163                    ; F0 05
  $F15E: LDA       #$E1                     ; A9 E1
  $F160: JMP       $F261                    ; 4C 61 F2
  $F163: LDA       $06D0                    ; AD D0 06
  $F166: BNE       $F17D                    ; D0 15
  $F168: INC       $06CF                    ; EE CF 06
  $F16B: INC       $06D0                    ; EE D0 06
  $F16E: LDA       $066F                    ; AD 6F 06
  $F171: BEQ       $F17D                    ; F0 0A
  $F173: LDA       #$00                     ; A9 00
  $F175: STA       $06D4                    ; 8D D4 06
  $F178: LDA       #$55                     ; A9 55
  $F17A: JMP       $F1AB                    ; 4C AB F1
  $F17D: JMP       $F1D9                    ; 4C D9 F1
  $F180: LDA       $06CC                    ; AD CC 06
  $F183: ORA       $0673                    ; 0D 73 06
  $F186: AND       #$0F                     ; 29 0F
  $F188: CMP       #$0F                     ; C9 0F
  $F18A: BNE       $F18F                    ; D0 03
  $F18C: JMP       $F1C6                    ; 4C C6 F1
  $F18F: LDX       $0533                    ; AE 33 05
  $F192: LDA       $FFC0,X                  ; BD C0 FF
  $F195: ORA       $06CC                    ; 0D CC 06
  $F198: STA       $06CC                    ; 8D CC 06
  $F19B: LDA       $FFC0,X                  ; BD C0 FF
  $F19E: ORA       $0673                    ; 0D 73 06
  $F1A1: STA       $0673                    ; 8D 73 06
  $F1A4: LDA       #$00                     ; A9 00
  $F1A6: STA       $0585                    ; 8D 85 05
  $F1A9: LDA       #$00                     ; A9 00
  $F1AB: STA       $068F                    ; 8D 8F 06
  $F1AE: JSR       $F381                    ; 20 81 F3
  $F1B1: LDA       #$00                     ; A9 00
  $F1B3: STA       $0665                    ; 8D 65 06
  $F1B6: JSR       $DFCB                    ; 20 CB DF
  $F1B9: LDA       #$00                     ; A9 00
  $F1BB: STA       $0525                    ; 8D 25 05
  $F1BE: JSR       $EDB7                    ; 20 B7 ED
  $F1C1: LDA       #$00                     ; A9 00
  $F1C3: STA       $0585                    ; 8D 85 05
  $F1C6: LDA       $050E                    ; AD 0E 05
  $F1C9: CMP       #$08                     ; C9 08
  $F1CB: BNE       $F1D2                    ; D0 05
  $F1CD: LDA       #$01                     ; A9 01
  $F1CF: STA       $06E1                    ; 8D E1 06
  $F1D2: JSR       $F1DF                    ; 20 DF F1
  $F1D5: JSR       $F1FE                    ; 20 FE F1
  $F1D8: RTS                                ; 60
  $F1D9: JSR       $F1DF                    ; 20 DF F1
  $F1DC: JMP       $F219                    ; 4C 19 F2

sub_7_F1DF:
  $F1DF: LDX       #$1C                     ; A2 1C
  $F1E1: LDY       #$39                     ; A0 39
  $F1E3: JSR       $E719                    ; 20 19 E7
  $F1E6: JSR       $DFC0                    ; 20 C0 DF
  $F1E9: JSR       $EBDB                    ; 20 DB EB
  $F1EC: JSR       $EB39                    ; 20 39 EB
  $F1EF: LDA       #$00                     ; A9 00
  $F1F1: STA       $0525                    ; 8D 25 05
  $F1F4: JSR       $EE37                    ; 20 37 EE
  $F1F7: LDA       #$00                     ; A9 00
  $F1F9: STA       $AF                      ; 85 AF
  $F1FB: STA       $B0                      ; 85 B0
  $F1FD: RTS                                ; 60

sub_7_F1FE:
  $F1FE: LDA       $050E                    ; AD 0E 05
  $F201: CMP       #$0B                     ; C9 0B
  $F203: BCC       $F209                    ; 90 04
  $F205: LDA       #$05                     ; A9 05
  $F207: BNE       $F20B                    ; D0 02
  $F209: LDA       #$04                     ; A9 04
  $F20B: JSR       $E5DB                    ; 20 DB E5
  $F20E: JSR       $E5EC                    ; 20 EC E5
  $F211: LDA       #$02                     ; A9 02
  $F213: JSR       $E5FF                    ; 20 FF E5
  $F216: JSR       $E610                    ; 20 10 E6
  $F219: LDA       #$00                     ; A9 00
  $F21B: STA       $D9                      ; 85 D9
  $F21D: STA       $0585                    ; 8D 85 05
  $F220: STA       $0586                    ; 8D 86 05
  $F223: LDA       #$BC                     ; A9 BC
  $F225: STA       $0728                    ; 8D 28 07
  $F228: LDA       #$FE                     ; A9 FE
  $F22A: STA       $0729                    ; 8D 29 07
  $F22D: LDA       #$03                     ; A9 03
  $F22F: STA       $072A                    ; 8D 2A 07
  $F232: LDA       #$40                     ; A9 40
  $F234: STA       $072B                    ; 8D 2B 07
  $F237: RTS                                ; 60
  $F238: LDA       $06BB                    ; AD BB 06
  $F23B: BEQ       $F257                    ; F0 1A
  $F23D: LDA       #$03                     ; A9 03
  $F23F: JSR       $E5FF                    ; 20 FF E5
  $F242: JSR       $DFBA                    ; 20 BA DF
  $F245: LDX       $050E                    ; AE 0E 05
  $F248: LDA       #$02                     ; A9 02
  $F24A: STA       $0514                    ; 8D 14 05
  $F24D: LDA       #$00                     ; A9 00
  $F24F: STA       $0515                    ; 8D 15 05
  $F252: LDA       #$48                     ; A9 48
  $F254: JSR       $E7B3                    ; 20 B3 E7
  $F257: LDA       #$02                     ; A9 02
  $F259: STA       $0514                    ; 8D 14 05
  $F25C: INC       $06BB                    ; EE BB 06
  $F25F: LDA       #$39                     ; A9 39
  $F261: STA       $066A                    ; 8D 6A 06
  $F264: LDA       #$03                     ; A9 03
  $F266: JSR       $E5FF                    ; 20 FF E5
  $F269: LDA       #$00                     ; A9 00
  $F26B: STA       $0525                    ; 8D 25 05
  $F26E: JSR       $EE37                    ; 20 37 EE
  $F271: LDA       $050E                    ; AD 0E 05
  $F274: CMP       #$0B                     ; C9 0B
  $F276: BCC       $F283                    ; 90 0B
  $F278: LDA       #$05                     ; A9 05
  $F27A: JSR       $E5DB                    ; 20 DB E5
  $F27D: JSR       $E5EC                    ; 20 EC E5
  $F280: JMP       $F286                    ; 4C 86 F2
  $F283: JSR       $DFBA                    ; 20 BA DF
  $F286: LDX       $050E                    ; AE 0E 05
  $F289: CPX       #$0D                     ; E0 0D
  $F28B: BEQ       $F293                    ; F0 06
  $F28D: LDA       $EBEF,X                  ; BD EF EB
  $F290: STA       $0514                    ; 8D 14 05
  $F293: LDA       #$00                     ; A9 00
  $F295: STA       $0515                    ; 8D 15 05
  $F298: LDA       #$00                     ; A9 00
  $F29A: STA       $0672                    ; 8D 72 06
  $F29D: JSR       $EC6D                    ; 20 6D EC
  $F2A0: JSR       $DF92                    ; 20 92 DF
  $F2A3: JMP       $F1C6                    ; 4C C6 F1

sub_7_F2A6:
  $F2A6: LDA       $050E                    ; AD 0E 05
  $F2A9: CMP       #$0B                     ; C9 0B
  $F2AB: BCC       $F2B8                    ; 90 0B
  $F2AD: LDA       #$05                     ; A9 05
  $F2AF: JSR       $E5DB                    ; 20 DB E5
  $F2B2: JSR       $E5EC                    ; 20 EC E5
  $F2B5: JMP       $F2BB                    ; 4C BB F2
  $F2B8: JSR       $DFBA                    ; 20 BA DF
  $F2BB: JSR       $DFB1                    ; 20 B1 DF
  $F2BE: LDA       $050E                    ; AD 0E 05
  $F2C1: CMP       #$01                     ; C9 01
  $F2C3: BNE       $F2CF                    ; D0 0A
  $F2C5: LDA       $DD                      ; A5 DD
  $F2C7: CMP       #$05                     ; C9 05
  $F2C9: BNE       $F2CF                    ; D0 04
  $F2CB: LDA       #$06                     ; A9 06
  $F2CD: BNE       $F2D5                    ; D0 06
  $F2CF: LDX       $050E                    ; AE 0E 05
  $F2D2: LDA       $EBEF,X                  ; BD EF EB
  $F2D5: STA       $0514                    ; 8D 14 05
  $F2D8: LDA       #$00                     ; A9 00
  $F2DA: STA       $0515                    ; 8D 15 05
  $F2DD: JSR       $EBDB                    ; 20 DB EB
  $F2E0: JSR       $EB39                    ; 20 39 EB
  $F2E3: RTS                                ; 60

sub_7_F2E4:
  $F2E4: LDA       #$05                     ; A9 05
  $F2E6: JSR       $E589                    ; 20 89 E5
  $F2E9: JSR       $970A                    ; 20 0A 97
  $F2EC: RTS                                ; 60
  ; $F2ED: 49 bytes data/unreferenced (48 non-zero)
  ;   8D 0E 05 A9 05 20 DB E5 20 0C F3 20 DB EB 20 39

sub_7_F31E:
  $F31E: STA       $99                      ; 85 99
  $F320: AND       #$0F                     ; 29 0F
  $F322: STA       $9A                      ; 85 9A
  $F324: LDA       $05AB                    ; AD AB 05
  $F327: AND       #$0F                     ; 29 0F
  $F329: CLC                                ; 18
  $F32A: ADC       $9A                      ; 65 9A
  $F32C: CMP       #$0A                     ; C9 0A
  $F32E: BCC       $F33D                    ; 90 0D
  $F330: SBC       #$0A                     ; E9 0A
  $F332: PHA                                ; 48
  $F333: CLC                                ; 18
  $F334: LDA       $05AB                    ; AD AB 05
  $F337: ADC       #$10                     ; 69 10
  $F339: STA       $05AB                    ; 8D AB 05
  $F33C: PLA                                ; 68
  $F33D: STA       $9A                      ; 85 9A
  $F33F: LDA       $05AB                    ; AD AB 05
  $F342: AND       #$F0                     ; 29 F0
  $F344: ORA       $9A                      ; 05 9A
  $F346: STA       $05AB                    ; 8D AB 05
  $F349: LDA       $99                      ; A5 99
  $F34B: AND       #$F0                     ; 29 F0
  $F34D: STA       $99                      ; 85 99
  $F34F: LDA       $05AB                    ; AD AB 05
  $F352: CLC                                ; 18
  $F353: ADC       $99                      ; 65 99
  $F355: CMP       #$A0                     ; C9 A0
  $F357: BCC       $F35B                    ; 90 02
  $F359: LDA       #$99                     ; A9 99
  $F35B: STA       $05AB                    ; 8D AB 05
  $F35E: LDA       $F2                      ; A5 F2
  $F360: BNE       $F367                    ; D0 05
  $F362: LDA       #$6C                     ; A9 6C
  $F364: JSR       $C00A                    ; 20 0A C0
  $F367: LDA       #$00                     ; A9 00
  $F369: STA       $F2                      ; 85 F2
  $F36B: JSR       $DE00                    ; 20 00 DE
  $F36E: RTS                                ; 60
  ; $F36F: 18 bytes data/unreferenced (13 non-zero)
  ;   FF 00 02 03 00 FF FF 03 01 FF FF FF FF 00 00 FF

sub_7_F381:
  $F381: LDA       $04                      ; A5 04
  $F383: CMP       #$8F                     ; C9 8F
  $F385: BEQ       $F38A                    ; F0 03
  $F387: JSR       $C00D                    ; 20 0D C0
  $F38A: JSR       $EB31                    ; 20 31 EB
  $F38D: LDA       $068F                    ; AD 8F 06
  $F390: CMP       #$55                     ; C9 55
  $F392: BEQ       $F398                    ; F0 04
  $F394: CMP       #$8F                     ; C9 8F
  $F396: BNE       $F3A5                    ; D0 0D
  $F398: LDA       #$20                     ; A9 20
  $F39A: STA       $06CD                    ; 8D CD 06
  $F39D: STA       $0673                    ; 8D 73 06
  $F3A0: LDA       #$21                     ; A9 21
  $F3A2: STA       $06CC                    ; 8D CC 06
  $F3A5: LDA       #$00                     ; A9 00
  $F3A7: STA       $AF                      ; 85 AF
  $F3A9: STA       $B0                      ; 85 B0
  $F3AB: STA       $C1                      ; 85 C1
  $F3AD: JSR       $F5B6                    ; 20 B6 F5
  $F3B0: LDA       $068F                    ; AD 8F 06
  $F3B3: CMP       #$8F                     ; C9 8F
  $F3B5: BNE       $F3BF                    ; D0 08
  $F3B7: LDA       #$00                     ; A9 00
  $F3B9: JSR       $E589                    ; 20 89 E5
  $F3BC: JMP       $BC39                    ; 4C 39 BC
  $F3BF: CMP       #$DD                     ; C9 DD
  $F3C1: BNE       $F3E8                    ; D0 25
  $F3C3: JSR       $DFAB                    ; 20 AB DF
  $F3C6: LDA       #$29                     ; A9 29
  $F3C8: STA       $0693                    ; 8D 93 06
  $F3CB: LDA       #$06                     ; A9 06
  $F3CD: JSR       $E589                    ; 20 89 E5
  $F3D0: JSR       $ED23                    ; 20 23 ED
  $F3D3: LDA       #$02                     ; A9 02
  $F3D5: STA       $0640                    ; 8D 40 06
  $F3D8: LDA       #$04                     ; A9 04
  $F3DA: STA       $0642                    ; 8D 42 06
  $F3DD: LDA       #$01                     ; A9 01
  $F3DF: STA       $0641                    ; 8D 41 06

sub_7_F3E2:
  $F3E2: LDA       $0641                    ; AD 41 06
  $F3E5: BNE       $F3E2                    ; D0 FB
  $F3E7: RTS                                ; 60
  $F3E8: LDA       #$00                     ; A9 00
  $F3EA: STA       $E3                      ; 85 E3
  $F3EC: STA       $E7                      ; 85 E7
  $F3EE: LDA       $068F                    ; AD 8F 06
  $F3F1: CMP       #$55                     ; C9 55
  $F3F3: BNE       $F3F9                    ; D0 04
  $F3F5: LDX       #$01                     ; A2 01
  $F3F7: BNE       $F3FC                    ; D0 03
  $F3F9: LDX       $0533                    ; AE 33 05
  $F3FC: LDA       $F78C,X                  ; BD 8C F7
  $F3FF: CMP       #$03                     ; C9 03
  $F401: BCC       $F40F                    ; 90 0C
  $F403: SEC                                ; 38
  $F404: SBC       #$03                     ; E9 03
  $F406: STA       $E4                      ; 85 E4
  $F408: LDA       #$03                     ; A9 03
  $F40A: STA       $E5                      ; 85 E5
  $F40C: JMP       $F415                    ; 4C 15 F4
  $F40F: STA       $E4                      ; 85 E4
  $F411: LDA       #$00                     ; A9 00
  $F413: STA       $E5                      ; 85 E5
  $F415: JSR       $F774                    ; 20 74 F7
  $F418: TAX                                ; AA
  $F419: LDA       $F786,X                  ; BD 86 F7
  $F41C: BIT       $0673                    ; 2C 73 06
  $F41F: BNE       $F429                    ; D0 08
  $F421: BIT       $06CC                    ; 2C CC 06
  $F424: BNE       $F429                    ; D0 03
  $F426: JMP       $F4C2                    ; 4C C2 F4
  $F429: JSR       $F4E6                    ; 20 E6 F4
  $F42C: JMP       $F452                    ; 4C 52 F4
  $F42F: JSR       $E809                    ; 20 09 E8
  $F432: LDA       $D9                      ; A5 D9
  $F434: BIT       $FFC3                    ; 2C C3 FF
  $F437: BNE       $F4A0                    ; D0 67
  $F439: BIT       $FFC7                    ; 2C C7 FF
  $F43C: BNE       $F4AF                    ; D0 71
  $F43E: BIT       $FFC6                    ; 2C C6 FF
  $F441: BNE       $F4AF                    ; D0 6C
  $F443: BIT       $FFC5                    ; 2C C5 FF
  $F446: BNE       $F4AF                    ; D0 67
  $F448: BIT       $FFC4                    ; 2C C4 FF
  $F44B: BNE       $F4AF                    ; D0 62
  $F44D: BIT       $FFC0                    ; 2C C0 FF
  $F450: BEQ       $F432                    ; F0 E0
  $F452: LDA       #$01                     ; A9 01
  $F454: STA       $E7                      ; 85 E7
  $F456: JSR       $DFAB                    ; 20 AB DF
  $F459: JSR       $F6B5                    ; 20 B5 F6
  $F45C: LDA       #$02                     ; A9 02
  $F45E: STA       $0640                    ; 8D 40 06
  $F461: LDA       #$04                     ; A9 04
  $F463: STA       $0642                    ; 8D 42 06
  $F466: LDA       #$01                     ; A9 01
  $F468: STA       $0641                    ; 8D 41 06
  $F46B: JSR       $F60A                    ; 20 0A F6
  $F46E: LDA       $0641                    ; AD 41 06
  $F471: BNE       $F46B                    ; D0 F8
  $F473: LDA       #$00                     ; A9 00
  $F475: STA       $E7                      ; 85 E7
  $F477: LDA       $068F                    ; AD 8F 06
  $F47A: CMP       #$55                     ; C9 55
  $F47C: BNE       $F49D                    ; D0 1F
  $F47E: JSR       $F774                    ; 20 74 F7
  $F481: TAX                                ; AA
  $F482: LDA       $F786,X                  ; BD 86 F7
  $F485: BIT       $06D4                    ; 2C D4 06
  $F488: BNE       $F49D                    ; D0 13
  $F48A: ORA       $06D4                    ; 0D D4 06
  $F48D: STA       $06D4                    ; 8D D4 06
  $F490: LDA       #$0A                     ; A9 0A
  $F492: JSR       $F31E                    ; 20 1E F3
  $F495: LDA       #$03                     ; A9 03
  $F497: STA       $0587                    ; 8D 87 05
  $F49A: STA       $0696                    ; 8D 96 06
  $F49D: JMP       $F42F                    ; 4C 2F F4
  $F4A0: JSR       $F774                    ; 20 74 F7
  $F4A3: TAX                                ; AA
  $F4A4: LDA       $F786,X                  ; BD 86 F7
  $F4A7: BIT       $06CC                    ; 2C CC 06
  $F4AA: BNE       $F49D                    ; D0 F1
  $F4AC: JMP       $F502                    ; 4C 02 F5
  $F4AF: STA       $E3                      ; 85 E3
  $F4B1: JSR       $F5CE                    ; 20 CE F5
  $F4B4: LDA       $0639                    ; AD 39 06
  $F4B7: STA       $06AD                    ; 8D AD 06
  $F4BA: LDA       #$01                     ; A9 01
  $F4BC: JSR       $E589                    ; 20 89 E5
  $F4BF: JSR       $A330                    ; 20 30 A3
  $F4C2: JSR       $F774                    ; 20 74 F7
  $F4C5: TAX                                ; AA
  $F4C6: LDA       $F786,X                  ; BD 86 F7
  $F4C9: BIT       $0673                    ; 2C 73 06
  $F4CC: BEQ       $F4D4                    ; F0 06
  $F4CE: LDA       #$80                     ; A9 80
  $F4D0: STA       $E3                      ; 85 E3
  $F4D2: BNE       $F4B4                    ; D0 E0
  $F4D4: BIT       $06CC                    ; 2C CC 06
  $F4D7: BNE       $F4CE                    ; D0 F5
  $F4D9: JSR       $F4E6                    ; 20 E6 F4
  $F4DC: LDA       $E7                      ; A5 E7
  $F4DE: BEQ       $F4E3                    ; F0 03
  $F4E0: JSR       $DFAB                    ; 20 AB DF
  $F4E3: JMP       $F42F                    ; 4C 2F F4

sub_7_F4E6:
  $F4E6: JSR       $F774                    ; 20 74 F7
  $F4E9: ASL       A                        ; 0A
  $F4EA: TAX                                ; AA
  $F4EB: LDA       $F798,X                  ; BD 98 F7
  $F4EE: STA       $07FC                    ; 8D FC 07
  $F4F1: LDA       $F799,X                  ; BD 99 F7
  $F4F4: STA       $07FF                    ; 8D FF 07
  $F4F7: LDA       #$FE                     ; A9 FE
  $F4F9: STA       $07FD                    ; 8D FD 07
  $F4FC: LDA       #$00                     ; A9 00
  $F4FE: STA       $07FE                    ; 8D FE 07
  $F501: RTS                                ; 60
  $F502: LDA       #$F0                     ; A9 F0
  $F504: STA       $07FC                    ; 8D FC 07
  $F507: LDA       $068F                    ; AD 8F 06
  $F50A: CMP       #$55                     ; C9 55
  $F50C: BNE       $F511                    ; D0 03
  $F50E: JMP       $F5A3                    ; 4C A3 F5
  $F511: JSR       $F774                    ; 20 74 F7
  $F514: TAX                                ; AA
  $F515: LDA       $F792,X                  ; BD 92 F7
  $F518: TAX                                ; AA
  $F519: LDY       $0533                    ; AC 33 05
  $F51C: STX       $0533                    ; 8E 33 05
  $F51F: LDA       $0587,X                  ; BD 87 05
  $F522: STA       $0696                    ; 8D 96 06
  $F525: JSR       $FB9F                    ; 20 9F FB
  $F528: LDA       $068F                    ; AD 8F 06
  $F52B: BEQ       $F530                    ; F0 03
  $F52D: JMP       $F5A3                    ; 4C A3 F5
  $F530: JSR       $EB28                    ; 20 28 EB
  $F533: JSR       $F774                    ; 20 74 F7
  $F536: TAX                                ; AA
  $F537: LDA       $F792,X                  ; BD 92 F7
  $F53A: CMP       #$04                     ; C9 04
  $F53C: BCC       $F541                    ; 90 03
  $F53E: JMP       $F5A3                    ; 4C A3 F5
  $F541: LDA       #$00                     ; A9 00
  $F543: STA       $0527                    ; 8D 27 05
  $F546: JSR       $E8C4                    ; 20 C4 E8
  $F549: LDA       #$01                     ; A9 01
  $F54B: STA       $0631                    ; 8D 31 06
  $F54E: STA       $0633                    ; 8D 33 06
  $F551: STA       $0635                    ; 8D 35 06
  $F554: LDA       #$05                     ; A9 05
  $F556: STA       $0630                    ; 8D 30 06
  $F559: STA       $0632                    ; 8D 32 06
  $F55C: STA       $0634                    ; 8D 34 06
  $F55F: LDX       #$04                     ; A2 04
  $F561: LDY       #$3F                     ; A0 3F
  $F563: JSR       $E719                    ; 20 19 E7
  $F566: JSR       $E86A                    ; 20 6A E8
  $F569: JSR       $E856                    ; 20 56 E8
  $F56C: LDA       #$0B                     ; A9 0B
  $F56E: JSR       $E5FF                    ; 20 FF E5
  $F571: LDA       #$00                     ; A9 00
  $F573: STA       $0664                    ; 8D 64 06
  $F576: LDA       #$0C                     ; A9 0C
  $F578: JSR       $E5FF                    ; 20 FF E5
  $F57B: LDX       $0664                    ; AE 64 06
  $F57E: LDA       $F7A4,X                  ; BD A4 F7
  $F581: TAX                                ; AA
  $F582: LDY       #$FF                     ; A0 FF
  $F584: JSR       $FB9F                    ; 20 9F FB
  $F587: INC       $0664                    ; EE 64 06
  $F58A: LDA       #$0C                     ; A9 0C
  $F58C: JSR       $E5FF                    ; 20 FF E5
  $F58F: LDA       $0664                    ; AD 64 06
  $F592: CMP       #$04                     ; C9 04
  $F594: BNE       $F57B                    ; D0 E5
  $F596: LDA       #$01                     ; A9 01
  $F598: JSR       $E589                    ; 20 89 E5
  $F59B: JSR       $A202                    ; 20 02 A2
  $F59E: BEQ       $F5A3                    ; F0 03
  $F5A0: JMP       $F381                    ; 4C 81 F3
  $F5A3: LDX       $0533                    ; AE 33 05
  $F5A6: LDA       $FFC0,X                  ; BD C0 FF
  $F5A9: CLC                                ; 18
  $F5AA: ADC       $06CC                    ; 6D CC 06
  $F5AD: STA       $06CC                    ; 8D CC 06
  $F5B0: LDA       #$00                     ; A9 00
  $F5B2: STA       $0664                    ; 8D 64 06
  $F5B5: RTS                                ; 60

sub_7_F5B6:
  $F5B6: LDA       $0639                    ; AD 39 06
  $F5B9: STA       $06DC                    ; 8D DC 06
  $F5BC: LDA       #$01                     ; A9 01
  $F5BE: JSR       $E589                    ; 20 89 E5
  $F5C1: JSR       $A3C5                    ; 20 C5 A3
  $F5C4: JSR       $DFAB                    ; 20 AB DF
  $F5C7: LDA       $06DC                    ; AD DC 06
  $F5CA: JSR       $E589                    ; 20 89 E5
  $F5CD: RTS                                ; 60

sub_7_F5CE:
  $F5CE: LDA       #$00                     ; A9 00
  $F5D0: STA       $052F                    ; 8D 2F 05
  $F5D3: STA       $0530                    ; 8D 30 05
  $F5D6: LDA       #$FF                     ; A9 FF
  $F5D8: STA       $9E                      ; 85 9E
  $F5DA: LDA       $0639                    ; AD 39 06
  $F5DD: STA       $0694                    ; 8D 94 06
  $F5E0: LDA       #$06                     ; A9 06
  $F5E2: JSR       $E589                    ; 20 89 E5
  $F5E5: JSR       $F774                    ; 20 74 F7
  $F5E8: TAX                                ; AA
  $F5E9: LDA       $F792,X                  ; BD 92 F7
  $F5EC: ASL       A                        ; 0A
  $F5ED: TAX                                ; AA
  $F5EE: LDA       $A22D,X                  ; BD 2D A2
  $F5F1: STA       $CB                      ; 85 CB
  $F5F3: INX                                ; E8
  $F5F4: LDA       $A22D,X                  ; BD 2D A2
  $F5F7: STA       $CC                      ; 85 CC
  $F5F9: LDA       #$01                     ; A9 01
  $F5FB: STA       $0529                    ; 8D 29 05
  $F5FE: LDA       #$00                     ; A9 00
  $F600: STA       $9E                      ; 85 9E
  $F602: LDA       $E4                      ; A5 E4
  $F604: CLC                                ; 18
  $F605: ADC       $E5                      ; 65 E5
  $F607: JMP       $F698                    ; 4C 98 F6

sub_7_F60A:
  $F60A: LDA       $E7                      ; A5 E7
  $F60C: BEQ       $F618                    ; F0 0A
  $F60E: LDA       $052F                    ; AD 2F 05
  $F611: CMP       #$FF                     ; C9 FF
  $F613: BEQ       $F619                    ; F0 04
  $F615: INC       $052F                    ; EE 2F 05
  $F618: RTS                                ; 60
  $F619: LDA       #$00                     ; A9 00
  $F61B: STA       $052F                    ; 8D 2F 05
  $F61E: LDA       $0530                    ; AD 30 05
  $F621: CMP       #$03                     ; C9 03
  $F623: BEQ       $F629                    ; F0 04
  $F625: INC       $0530                    ; EE 30 05
  $F628: RTS                                ; 60
  $F629: LDA       #$00                     ; A9 00
  $F62B: STA       $0530                    ; 8D 30 05
  $F62E: LDA       #$FF                     ; A9 FF
  $F630: STA       $9E                      ; 85 9E
  $F632: LDA       $0639                    ; AD 39 06
  $F635: STA       $0694                    ; 8D 94 06
  $F638: LDA       #$06                     ; A9 06
  $F63A: JSR       $E589                    ; 20 89 E5
  $F63D: JSR       $F774                    ; 20 74 F7
  $F640: TAX                                ; AA
  $F641: TAY                                ; A8
  $F642: LDA       $F792,X                  ; BD 92 F7
  $F645: ASL       A                        ; 0A
  $F646: TAX                                ; AA
  $F647: LDA       $A22D,X                  ; BD 2D A2
  $F64A: STA       $CB                      ; 85 CB
  $F64C: INX                                ; E8
  $F64D: LDA       $A22D,X                  ; BD 2D A2
  $F650: STA       $CC                      ; 85 CC
  $F652: CPY       #$02                     ; C0 02
  $F654: BNE       $F665                    ; D0 0F
  $F656: LDA       $067D                    ; AD 7D 06
  $F659: CMP       #$04                     ; C9 04
  $F65B: BCS       $F665                    ; B0 08
  $F65D: LDA       $065F                    ; AD 5F 06
  $F660: AND       #$01                     ; 29 01
  $F662: JMP       $F66A                    ; 4C 6A F6
  $F665: LDA       $065F                    ; AD 5F 06
  $F668: AND       #$03                     ; 29 03
  $F66A: STA       $0531                    ; 8D 31 05
  $F66D: ASL       A                        ; 0A
  $F66E: ASL       A                        ; 0A
  $F66F: ASL       A                        ; 0A
  $F670: ASL       A                        ; 0A
  $F671: STA       $052E                    ; 8D 2E 05
  $F674: LDA       $0531                    ; AD 31 05
  $F677: ASL       A                        ; 0A
  $F678: ASL       A                        ; 0A
  $F679: ASL       A                        ; 0A
  $F67A: CLC                                ; 18
  $F67B: ADC       $052E                    ; 6D 2E 05
  $F67E: CLC                                ; 18
  $F67F: ADC       $CB                      ; 65 CB
  $F681: STA       $CB                      ; 85 CB
  $F683: LDA       $CC                      ; A5 CC
  $F685: ADC       #$00                     ; 69 00
  $F687: STA       $CC                      ; 85 CC
  $F689: LDA       #$01                     ; A9 01
  $F68B: STA       $0529                    ; 8D 29 05
  $F68E: LDA       #$00                     ; A9 00
  $F690: STA       $0525                    ; 8D 25 05
  $F693: STA       $9E                      ; 85 9E
  $F695: JSR       $F774                    ; 20 74 F7
  $F698: ASL       A                        ; 0A
  $F699: TAX                                ; AA
  $F69A: LDA       $F77A,X                  ; BD 7A F7
  $F69D: STA       $C9                      ; 85 C9
  $F69F: LDA       $F77B,X                  ; BD 7B F7
  $F6A2: STA       $CA                      ; 85 CA
  $F6A4: LDA       #$01                     ; A9 01
  $F6A6: STA       $0526                    ; 8D 26 05
  $F6A9: LDA       $0526                    ; AD 26 05
  $F6AC: BNE       $F6A9                    ; D0 FB
  $F6AE: LDA       $0694                    ; AD 94 06
  $F6B1: JSR       $E589                    ; 20 89 E5
  $F6B4: RTS                                ; 60

sub_7_F6B5:
  $F6B5: LDA       $068F                    ; AD 8F 06
  $F6B8: CMP       #$DD                     ; C9 DD
  $F6BA: BNE       $F6BD                    ; D0 01
  $F6BC: RTS                                ; 60
  $F6BD: JSR       $F774                    ; 20 74 F7
  $F6C0: TAX                                ; AA
  $F6C1: LDA       $F792,X                  ; BD 92 F7
  $F6C4: TAX                                ; AA
  $F6C5: LDA       $068F                    ; AD 8F 06
  $F6C8: CMP       #$55                     ; C9 55
  $F6CA: BNE       $F6D2                    ; D0 06
  $F6CC: LDA       $F80D,X                  ; BD 0D F8
  $F6CF: JMP       $F75C                    ; 4C 5C F7
  $F6D2: LDA       $0670                    ; AD 70 06
  $F6D5: CMP       #$FF                     ; C9 FF
  $F6D7: BEQ       $F6DC                    ; F0 03
  $F6D9: JMP       $F747                    ; 4C 47 F7
  $F6DC: LDA       $067D                    ; AD 7D 06
  $F6DF: CMP       #$06                     ; C9 06
  $F6E1: BNE       $F6FE                    ; D0 1B
  $F6E3: LDA       $F0                      ; A5 F0
  $F6E5: BNE       $F6FE                    ; D0 17
  $F6E7: LDA       $0673                    ; AD 73 06
  $F6EA: BIT       $FFC3                    ; 2C C3 FF
  $F6ED: BNE       $F6F9                    ; D0 0A
  $F6EF: LDA       $F6F5,X                  ; BD F5 F6
  $F6F2: JMP       $F711                    ; 4C 11 F7
  $F6F5: ASL       A                        ; 0A
  $F6F6: BRK                                ; 00
  ; $F6F7: 2 bytes data/unreferenced (2 non-zero)
  ;   0A 02
  $F6F9: LDA       #$00                     ; A9 00
  $F6FB: JMP       $F711                    ; 4C 11 F7
  $F6FE: LDA       $FFC0,X                  ; BD C0 FF
  $F701: BIT       $0673                    ; 2C 73 06
  $F704: BEQ       $F714                    ; F0 0E
  $F706: TXA                                ; 8A
  $F707: CMP       #$02                     ; C9 02
  $F709: BNE       $F70F                    ; D0 04
  $F70B: LDA       #$88                     ; A9 88
  $F70D: BNE       $F711                    ; D0 02
  $F70F: LDA       #$81                     ; A9 81
  $F711: JMP       $F75C                    ; 4C 5C F7
  $F714: BIT       $06CC                    ; 2C CC 06
  $F717: BEQ       $F72B                    ; F0 12
  $F719: LDA       $068F                    ; AD 8F 06
  $F71C: BEQ       $F72B                    ; F0 0D
  $F71E: TXA                                ; 8A
  $F71F: CMP       #$02                     ; C9 02
  $F721: BNE       $F727                    ; D0 04
  $F723: LDA       #$01                     ; A9 01
  $F725: BNE       $F711                    ; D0 EA
  $F727: LDA       #$00                     ; A9 00
  $F729: BEQ       $F711                    ; F0 E6
  $F72B: STX       $066A                    ; 8E 6A 06
  $F72E: LDX       $050E                    ; AE 0E 05
  $F731: LDA       $F7AC,X                  ; BD AC F7
  $F734: CMP       #$FF                     ; C9 FF
  $F736: BNE       $F73A                    ; D0 02
  $F738: LDA       #$04                     ; A9 04
  $F73A: ASL       A                        ; 0A
  $F73B: ASL       A                        ; 0A
  $F73C: CLC                                ; 18
  $F73D: ADC       $066A                    ; 6D 6A 06
  $F740: TAX                                ; AA
  $F741: LDA       $F7F9,X                  ; BD F9 F7
  $F744: JMP       $F75C                    ; 4C 5C F7
  $F747: LDA       $06CC                    ; AD CC 06
  $F74A: BNE       $F6DC                    ; D0 90
  $F74C: STX       $066A                    ; 8E 6A 06
  $F74F: LDA       $067D                    ; AD 7D 06
  $F752: ASL       A                        ; 0A
  $F753: ASL       A                        ; 0A
  $F754: CLC                                ; 18
  $F755: ADC       $066A                    ; 6D 6A 06
  $F758: TAX                                ; AA
  $F759: LDA       $F7BD,X                  ; BD BD F7
  $F75C: STA       $0693                    ; 8D 93 06
  $F75F: LDA       $0639                    ; AD 39 06
  $F762: STA       $06DD                    ; 8D DD 06
  $F765: LDA       #$06                     ; A9 06
  $F767: JSR       $E589                    ; 20 89 E5
  $F76A: JSR       $ED23                    ; 20 23 ED
  $F76D: LDA       $06DD                    ; AD DD 06
  $F770: JSR       $E589                    ; 20 89 E5
  $F773: RTS                                ; 60

sub_7_F774:
  $F774: LDA       $E4                      ; A5 E4
  $F776: CLC                                ; 18
  $F777: ADC       $E5                      ; 65 E5
  $F779: RTS                                ; 60
  ; $F77A: 153 bytes data/unreferenced (131 non-zero)
  ;   84 20 8E 20 98 20 C4 22 CE 22 D8 22 01 10 08 02

sub_7_F813:
  $F813: LDA       $DC                      ; A5 DC
  $F815: BEQ       $F82B                    ; F0 14
  $F817: LDA       #$00                     ; A9 00
  $F819: STA       $DC                      ; 85 DC
  $F81B: LDA       $067C                    ; AD 7C 06
  $F81E: BNE       $F827                    ; D0 07
  $F820: LDA       $050E                    ; AD 0E 05
  $F823: CMP       #$02                     ; C9 02
  $F825: BEQ       $F83A                    ; F0 13
  $F827: JSR       $F936                    ; 20 36 F9
  $F82A: RTS                                ; 60
  $F82B: LDA       $050E                    ; AD 0E 05
  $F82E: CMP       #$02                     ; C9 02
  $F830: BNE       $F846                    ; D0 14
  $F832: LDA       $067C                    ; AD 7C 06
  $F835: BNE       $F846                    ; D0 0F
  $F837: JSR       $F84D                    ; 20 4D F8
  $F83A: LDA       #$05                     ; A9 05
  $F83C: JSR       $E589                    ; 20 89 E5
  $F83F: JSR       $A361                    ; 20 61 A3
  $F842: INC       $0678                    ; EE 78 06
  $F845: RTS                                ; 60
  $F846: JSR       $F84D                    ; 20 4D F8
  $F849: JSR       $F936                    ; 20 36 F9
  $F84C: RTS                                ; 60

sub_7_F84D:
  $F84D: LDA       $06CF                    ; AD CF 06
  $F850: CMP       #$01                     ; C9 01
  $F852: BNE       $F86E                    ; D0 1A
  $F854: LDA       $06CE                    ; AD CE 06
  $F857: CMP       #$02                     ; C9 02
  $F859: BEQ       $F85E                    ; F0 03
  $F85B: JMP       $F86E                    ; 4C 6E F8
  $F85E: LDA       #$04                     ; A9 04
  $F860: JSR       $E5DB                    ; 20 DB E5
  $F863: LDA       #$FF                     ; A9 FF
  $F865: STA       $EE                      ; 85 EE
  $F867: JSR       $EF75                    ; 20 75 EF
  $F86A: LDA       #$00                     ; A9 00
  $F86C: STA       $EE                      ; 85 EE
  $F86E: LDA       #$03                     ; A9 03
  $F870: JSR       $E5FF                    ; 20 FF E5
  $F873: LDA       $050E                    ; AD 0E 05
  $F876: CMP       #$0C                     ; C9 0C
  $F878: BEQ       $F87D                    ; F0 03
  $F87A: JSR       $FB03                    ; 20 03 FB
  $F87D: LDA       $0533                    ; AD 33 05
  $F880: ASL       A                        ; 0A
  $F881: ASL       A                        ; 0A
  $F882: ASL       A                        ; 0A
  $F883: ASL       A                        ; 0A
  $F884: ASL       A                        ; 0A
  $F885: JSR       $FAA1                    ; 20 A1 FA
  $F888: LDA       $0696                    ; AD 96 06
  $F88B: CMP       #$01                     ; C9 01
  $F88D: BEQ       $F8A6                    ; F0 17
  $F88F: JSR       $FA9B                    ; 20 9B FA
  $F892: LDA       $0696                    ; AD 96 06
  $F895: CMP       #$02                     ; C9 02
  $F897: BEQ       $F8A6                    ; F0 0D
  $F899: JSR       $FA9B                    ; 20 9B FA
  $F89C: LDA       $0696                    ; AD 96 06
  $F89F: CMP       #$03                     ; C9 03
  $F8A1: BEQ       $F8A6                    ; F0 03
  $F8A3: JSR       $FA9B                    ; 20 9B FA
  $F8A6: LDA       #$05                     ; A9 05
  $F8A8: JSR       $E589                    ; 20 89 E5
  $F8AB: JSR       $A2A1                    ; 20 A1 A2
  $F8AE: BEQ       $F8B3                    ; F0 03
  $F8B0: PLA                                ; 68
  $F8B1: PLA                                ; 68
  $F8B2: RTS                                ; 60
  $F8B3: LDA       $E3                      ; A5 E3
  $F8B5: CLC                                ; 18
  $F8B6: ADC       $E4                      ; 65 E4
  $F8B8: STA       $0649                    ; 8D 49 06
  $F8BB: LDA       #$F0                     ; A9 F0
  $F8BD: STA       $0728                    ; 8D 28 07
  $F8C0: JSR       $DFB1                    ; 20 B1 DF
  $F8C3: LDA       $0533                    ; AD 33 05
  $F8C6: ASL       A                        ; 0A
  $F8C7: ASL       A                        ; 0A
  $F8C8: CLC                                ; 18
  $F8C9: ADC       $0649                    ; 6D 49 06
  $F8CC: TAX                                ; AA
  $F8CD: LDA       $FB5B,X                  ; BD 5B FB
  $F8D0: JSR       $E7C3                    ; 20 C3 E7
  $F8D3: LDA       $0649                    ; AD 49 06
  $F8D6: CLC                                ; 18
  $F8D7: ADC       #$05                     ; 69 05
  $F8D9: STA       $0525                    ; 8D 25 05
  $F8DC: JSR       $EE37                    ; 20 37 EE
  $F8DF: LDA       $050E                    ; AD 0E 05
  $F8E2: CMP       #$0C                     ; C9 0C
  $F8E4: BNE       $F8E9                    ; D0 03
  $F8E6: JMP       $F8F9                    ; 4C F9 F8
  $F8E9: LDA       #$01                     ; A9 01
  $F8EB: JSR       $E5DB                    ; 20 DB E5
  $F8EE: JSR       $E5EC                    ; 20 EC E5
  $F8F1: LDA       #$02                     ; A9 02
  $F8F3: JSR       $E5DB                    ; 20 DB E5
  $F8F6: JSR       $FAAA                    ; 20 AA FA
  $F8F9: LDA       #$00                     ; A9 00
  $F8FB: STA       $0652                    ; 8D 52 06
  $F8FE: STA       $0653                    ; 8D 53 06
  $F901: STA       $0654                    ; 8D 54 06
  $F904: STA       $0655                    ; 8D 55 06
  $F907: STA       $0656                    ; 8D 56 06
  $F90A: STA       $0657                    ; 8D 57 06
  $F90D: STA       $0658                    ; 8D 58 06
  $F910: LDA       #$01                     ; A9 01
  $F912: JSR       $E589                    ; 20 89 E5
  $F915: JSR       $ABF4                    ; 20 F4 AB
  $F918: LDA       #$00                     ; A9 00
  $F91A: STA       $0525                    ; 8D 25 05
  $F91D: JSR       $EE37                    ; 20 37 EE
  $F920: LDA       #$20                     ; A9 20
  $F922: JSR       $E726                    ; 20 26 E7
  $F925: LDA       $050E                    ; AD 0E 05
  $F928: CMP       #$0B                     ; C9 0B
  $F92A: BCC       $F92D                    ; 90 01
  $F92C: RTS                                ; 60
  $F92D: LDA       #$05                     ; A9 05
  $F92F: JSR       $E589                    ; 20 89 E5
  $F932: JSR       $A361                    ; 20 61 A3
  $F935: RTS                                ; 60

sub_7_F936:
  $F936: LDA       $050E                    ; AD 0E 05
  $F939: CMP       #$0B                     ; C9 0B
  $F93B: BCC       $F93E                    ; 90 01
  $F93D: RTS                                ; 60
  $F93E: JSR       $DF92                    ; 20 92 DF
  $F941: LDA       #$03                     ; A9 03
  $F943: JSR       $E5DB                    ; 20 DB E5
  $F946: JSR       $FAE6                    ; 20 E6 FA
  $F949: JSR       $FB03                    ; 20 03 FB
  $F94C: LDA       #$00                     ; A9 00
  $F94E: STA       $0515                    ; 8D 15 05
  $F951: STA       $064A                    ; 8D 4A 06
  $F954: STA       $064B                    ; 8D 4B 06
  $F957: STA       $064C                    ; 8D 4C 06
  $F95A: STA       $0661                    ; 8D 61 06
  $F95D: LDA       #$04                     ; A9 04
  $F95F: STA       $0525                    ; 8D 25 05
  $F962: JSR       $EE37                    ; 20 37 EE
  $F965: LDA       #$06                     ; A9 06
  $F967: JSR       $E589                    ; 20 89 E5
  $F96A: JSR       $9074                    ; 20 74 90
  $F96D: LDA       #$06                     ; A9 06
  $F96F: JSR       $E589                    ; 20 89 E5
  $F972: JSR       $ED23                    ; 20 23 ED
  $F975: LDA       #$06                     ; A9 06
  $F977: JSR       $E589                    ; 20 89 E5
  $F97A: JSR       $9183                    ; 20 83 91
  $F97D: LDA       $050E                    ; AD 0E 05
  $F980: ASL       A                        ; 0A
  $F981: ASL       A                        ; 0A
  $F982: CLC                                ; 18
  $F983: ADC       $0680                    ; 6D 80 06
  $F986: TAX                                ; AA
  $F987: LDA       $FB24,X                  ; BD 24 FB
  $F98A: STA       $0514                    ; 8D 14 05
  $F98D: LDA       #$00                     ; A9 00
  $F98F: STA       $0515                    ; 8D 15 05
  $F992: STA       $064A                    ; 8D 4A 06
  $F995: LDA       $0660                    ; AD 60 06
  $F998: AND       #$01                     ; 29 01
  $F99A: BNE       $F99E                    ; D0 02
  $F99C: LDA       #$FF                     ; A9 FF
  $F99E: STA       $0662                    ; 8D 62 06
  $F9A1: LDA       #$05                     ; A9 05
  $F9A3: STA       $06AF                    ; 8D AF 06
  $F9A6: INC       $06AE                    ; EE AE 06
  $F9A9: JSR       $FB0D                    ; 20 0D FB
  $F9AC: JSR       $EBDB                    ; 20 DB EB
  $F9AF: JSR       $EB39                    ; 20 39 EB
  $F9B2: INC       $064A                    ; EE 4A 06
  $F9B5: LDA       $050E                    ; AD 0E 05
  $F9B8: CMP       #$06                     ; C9 06
  $F9BA: BNE       $F9BF                    ; D0 03
  $F9BC: JSR       $FB0D                    ; 20 0D FB
  $F9BF: LDA       $064A                    ; AD 4A 06
  $F9C2: CMP       #$10                     ; C9 10
  $F9C4: BNE       $F9AC                    ; D0 E6
  $F9C6: LDA       $0661                    ; AD 61 06
  $F9C9: BEQ       $F9D6                    ; F0 0B
  $F9CB: CMP       $0662                    ; CD 62 06
  $F9CE: BEQ       $F9D6                    ; F0 06
  $F9D0: INC       $0678                    ; EE 78 06
  $F9D3: JMP       $F9D9                    ; 4C D9 F9
  $F9D6: INC       $0677                    ; EE 77 06
  $F9D9: JSR       $E7D3                    ; 20 D3 E7
  $F9DC: LDA       #$06                     ; A9 06
  $F9DE: JSR       $E589                    ; 20 89 E5
  $F9E1: JSR       $923C                    ; 20 3C 92
  $F9E4: LDX       #$1C                     ; A2 1C
  $F9E6: LDY       #$12                     ; A0 12
  $F9E8: JSR       $E719                    ; 20 19 E7
  $F9EB: LDA       #$00                     ; A9 00
  $F9ED: STA       $067B                    ; 8D 7B 06
  $F9F0: STA       $0525                    ; 8D 25 05
  $F9F3: JSR       $EE37                    ; 20 37 EE
  $F9F6: JSR       $FB03                    ; 20 03 FB
  $F9F9: LDA       $0661                    ; AD 61 06
  $F9FC: BEQ       $FA03                    ; F0 05
  $F9FE: CMP       $0662                    ; CD 62 06
  $FA01: BNE       $FA64                    ; D0 61
  $FA03: LDA       #$01                     ; A9 01
  $FA05: JSR       $E589                    ; 20 89 E5
  $FA08: JSR       $BCFC                    ; 20 FC BC
  $FA0B: LDA       $06E2                    ; AD E2 06
  $FA0E: ORA       $06E3                    ; 0D E3 06
  $FA11: ORA       $06E4                    ; 0D E4 06
  $FA14: ORA       $06E5                    ; 0D E5 06
  $FA17: BEQ       $FA64                    ; F0 4B
  $FA19: LDA       $06E2                    ; AD E2 06
  $FA1C: ORA       $06E3                    ; 0D E3 06
  $FA1F: BEQ       $FA3D                    ; F0 1C
  $FA21: LDA       $06E2                    ; AD E2 06
  $FA24: AND       #$01                     ; 29 01
  $FA26: STA       $067B                    ; 8D 7B 06
  $FA29: JSR       $FD26                    ; 20 26 FD
  $FA2C: SEC                                ; 38
  $FA2D: LDA       $06E2                    ; AD E2 06
  $FA30: SBC       #$01                     ; E9 01
  $FA32: STA       $06E2                    ; 8D E2 06
  $FA35: LDA       $06E3                    ; AD E3 06
  $FA38: SBC       #$00                     ; E9 00
  $FA3A: STA       $06E3                    ; 8D E3 06
  $FA3D: LDA       $06E4                    ; AD E4 06
  $FA40: ORA       $06E5                    ; 0D E5 06
  $FA43: BEQ       $FA0B                    ; F0 C6
  $FA45: LDA       $06E4                    ; AD E4 06
  $FA48: AND       #$01                     ; 29 01
  $FA4A: STA       $067B                    ; 8D 7B 06
  $FA4D: JSR       $FC2E                    ; 20 2E FC
  $FA50: SEC                                ; 38
  $FA51: LDA       $06E4                    ; AD E4 06
  $FA54: SBC       #$01                     ; E9 01
  $FA56: STA       $06E4                    ; 8D E4 06
  $FA59: LDA       $06E5                    ; AD E5 06
  $FA5C: SBC       #$00                     ; E9 00
  $FA5E: STA       $06E5                    ; 8D E5 06
  $FA61: JMP       $FA0B                    ; 4C 0B FA
  $FA64: LDA       #$00                     ; A9 00
  $FA66: STA       $067B                    ; 8D 7B 06
  $FA69: JSR       $FC81                    ; 20 81 FC
  $FA6C: JSR       $FD79                    ; 20 79 FD
  $FA6F: LDA       $06AE                    ; AD AE 06
  $FA72: BEQ       $FA79                    ; F0 05
  $FA74: LDA       #$FF                     ; A9 FF
  $FA76: STA       $06B1                    ; 8D B1 06
  $FA79: LDA       #$40                     ; A9 40
  $FA7B: JSR       $E726                    ; 20 26 E7
  $FA7E: JSR       $FB03                    ; 20 03 FB
  $FA81: LDA       #$05                     ; A9 05
  $FA83: JSR       $E589                    ; 20 89 E5
  $FA86: JSR       $A381                    ; 20 81 A3
  $FA89: LDA       #$20                     ; A9 20
  $FA8B: JSR       $E726                    ; 20 26 E7
  $FA8E: LDX       #$24                     ; A2 24
  $FA90: LDY       #$1C                     ; A0 1C
  $FA92: JSR       $E719                    ; 20 19 E7
  $FA95: LDA       #$00                     ; A9 00
  $FA97: STA       $067B                    ; 8D 7B 06
  $FA9A: RTS                                ; 60

sub_7_FA9B:
  $FA9B: LDA       $0583                    ; AD 83 05
  $FA9E: CLC                                ; 18
  $FA9F: ADC       #$08                     ; 69 08

sub_7_FAA1:
  $FAA1: STA       $0583                    ; 8D 83 05
  $FAA4: LDA       #$06                     ; A9 06
  $FAA6: JSR       $E5FF                    ; 20 FF E5
  $FAA9: RTS                                ; 60

sub_7_FAAA:
  $FAAA: LDX       $050E                    ; AE 0E 05
  $FAAD: LDA       $FB50,X                  ; BD 50 FB
  $FAB0: STA       $0514                    ; 8D 14 05
  $FAB3: JSR       $EBDB                    ; 20 DB EB
  $FAB6: JSR       $EB39                    ; 20 39 EB
  $FAB9: LDA       $0690                    ; AD 90 06
  $FABC: BEQ       $FAC2                    ; F0 04
  $FABE: LDA       #$00                     ; A9 00
  $FAC0: BEQ       $FAE2                    ; F0 20
  $FAC2: LDA       $06CE                    ; AD CE 06
  $FAC5: CMP       #$02                     ; C9 02
  $FAC7: BEQ       $FAD7                    ; F0 0E
  $FAC9: LDA       $065F                    ; AD 5F 06
  $FACC: AND       #$0F                     ; 29 0F
  $FACE: CMP       #$05                     ; C9 05
  $FAD0: BCS       $FAE2                    ; B0 10
  $FAD2: LDA       #$00                     ; A9 00
  $FAD4: JMP       $FAE2                    ; 4C E2 FA
  $FAD7: LDA       $065F                    ; AD 5F 06
  $FADA: AND       #$0F                     ; 29 0F
  $FADC: CMP       #$06                     ; C9 06
  $FADE: BCS       $FAE2                    ; B0 02
  $FAE0: LDA       #$00                     ; A9 00
  $FAE2: STA       $06BC                    ; 8D BC 06
  $FAE5: RTS                                ; 60

sub_7_FAE6:
  $FAE6: LDA       #$01                     ; A9 01
  $FAE8: JSR       $E5FF                    ; 20 FF E5
  $FAEB: JSR       $E610                    ; 20 10 E6
  $FAEE: LDA       #$00                     ; A9 00
  $FAF0: JSR       $FAFA                    ; 20 FA FA
  $FAF3: LDA       #$01                     ; A9 01
  $FAF5: JSR       $FAFA                    ; 20 FA FA
  $FAF8: LDA       #$02                     ; A9 02

sub_7_FAFA:
  $FAFA: STA       $0581                    ; 8D 81 05
  $FAFD: LDA       #$05                     ; A9 05
  $FAFF: JSR       $E5FF                    ; 20 FF E5
  $FB02: RTS                                ; 60

sub_7_FB03:
  $FB03: JSR       $DFC0                    ; 20 C0 DF
  $FB06: JSR       $EBDB                    ; 20 DB EB
  $FB09: JSR       $EB39                    ; 20 39 EB
  $FB0C: RTS                                ; 60

sub_7_FB0D:
  $FB0D: LDA       $050E                    ; AD 0E 05
  $FB10: ASL       A                        ; 0A
  $FB11: TAX                                ; AA
  $FB12: LDA       $FB73,X                  ; BD 73 FB
  $FB15: JSR       $C00A                    ; 20 0A C0
  $FB18: LDA       $050E                    ; AD 0E 05
  $FB1B: ASL       A                        ; 0A
  $FB1C: TAX                                ; AA
  $FB1D: LDA       $FB74,X                  ; BD 74 FB
  $FB20: JSR       $C00A                    ; 20 0A C0
  $FB23: RTS                                ; 60
  ; $FB24: 123 bytes data/unreferenced (121 non-zero)
  ;   01 01 01 01 02 02 02 02 02 02 02 02 01 01 01 01

sub_7_FB9F:
  $FB9F: LDA       $0639                    ; AD 39 06
  $FBA2: STA       $06DB                    ; 8D DB 06
  $FBA5: STX       $0602                    ; 8E 02 06
  $FBA8: STY       $0603                    ; 8C 03 06
  $FBAB: LDA       #$01                     ; A9 01
  $FBAD: JSR       $E589                    ; 20 89 E5
  $FBB0: JSR       $AB10                    ; 20 10 AB
  $FBB3: LDA       $06DB                    ; AD DB 06
  $FBB6: JSR       $E589                    ; 20 89 E5
  $FBB9: RTS                                ; 60
  ; $FBBA: 80 bytes data/unreferenced (79 non-zero)
  ;   AD 39 06 8D DB 06 A9 01 20 89 E5 20 80 AB AD DB

sub_7_FC0A:
  $FC0A: DEC       $A905                    ; CE 05 A9
  $FC0D: ORA       #$8D                     ; 09 8D
  ; $FC0F: 31 bytes data/unreferenced (31 non-zero)
  ;   CF 05 A9 FF 60 AD CF 05 CD D0 05 90 0F AD 66 06

sub_7_FC2E:
  $FC2E: LDA       $05CE                    ; AD CE 05
  $FC31: BNE       $FC3B                    ; D0 08
  $FC33: LDA       $05CF                    ; AD CF 05
  $FC36: BNE       $FC3B                    ; D0 03
  $FC38: LDA       #$FF                     ; A9 FF
  $FC3A: RTS                                ; 60
  $FC3B: LDA       $05CE                    ; AD CE 05
  $FC3E: AND       #$0F                     ; 29 0F
  $FC40: CMP       #$00                     ; C9 00
  $FC42: BEQ       $FC4A                    ; F0 06
  $FC44: DEC       $05CE                    ; CE CE 05
  $FC47: JMP       $FC81                    ; 4C 81 FC
  $FC4A: LDA       $05CE                    ; AD CE 05
  $FC4D: AND       #$F0                     ; 29 F0
  $FC4F: CLC                                ; 18
  $FC50: ADC       #$09                     ; 69 09
  $FC52: STA       $05CE                    ; 8D CE 05
  $FC55: AND       #$F0                     ; 29 F0
  $FC57: CMP       #$00                     ; C9 00
  $FC59: BEQ       $FC67                    ; F0 0C
  $FC5B: LDA       $05CE                    ; AD CE 05
  $FC5E: SEC                                ; 38
  $FC5F: SBC       #$10                     ; E9 10
  $FC61: STA       $05CE                    ; 8D CE 05
  $FC64: JMP       $FC81                    ; 4C 81 FC
  $FC67: LDA       #$99                     ; A9 99
  $FC69: STA       $05CE                    ; 8D CE 05
  $FC6C: LDA       $05CF                    ; AD CF 05
  $FC6F: CMP       #$00                     ; C9 00
  $FC71: BEQ       $FC79                    ; F0 06
  $FC73: DEC       $05CF                    ; CE CF 05
  $FC76: JMP       $FC81                    ; 4C 81 FC
  $FC79: LDA       #$00                     ; A9 00
  $FC7B: STA       $05CE                    ; 8D CE 05
  $FC7E: STA       $05CF                    ; 8D CF 05

sub_7_FC81:
  $FC81: JSR       $FCC2                    ; 20 C2 FC
  $FC84: LDA       $05CE                    ; AD CE 05
  $FC87: LSR       A                        ; 4A
  $FC88: LSR       A                        ; 4A
  $FC89: LSR       A                        ; 4A
  $FC8A: LSR       A                        ; 4A
  $FC8B: TAX                                ; AA
  $FC8C: LDA       $FEF7,X                  ; BD F7 FE
  $FC8F: LDX       $05CF                    ; AE CF 05
  $FC92: STA       $05D6,X                  ; 9D D6 05
  $FC95: LDA       $067B                    ; AD 7B 06
  $FC98: BNE       $FCBF                    ; D0 25
  $FC9A: LDA       $0665                    ; AD 65 06
  $FC9D: BNE       $FCAC                    ; D0 0D
  $FC9F: LDA       #$01                     ; A9 01
  $FCA1: STA       $0581                    ; 8D 81 05
  $FCA4: LDA       #$05                     ; A9 05
  $FCA6: JSR       $E5FF                    ; 20 FF E5
  $FCA9: JMP       $FCBF                    ; 4C BF FC
  $FCAC: LDA       #$00                     ; A9 00
  $FCAE: STA       $0581                    ; 8D 81 05
  $FCB1: LDX       $0533                    ; AE 33 05
  $FCB4: LDA       $FF0D,X                  ; BD 0D FF
  $FCB7: STA       $0664                    ; 8D 64 06
  $FCBA: LDA       #$0C                     ; A9 0C
  $FCBC: JSR       $E5FF                    ; 20 FF E5
  $FCBF: LDA       #$00                     ; A9 00
  $FCC1: RTS                                ; 60

sub_7_FCC2:
  $FCC2: LDX       #$12                     ; A2 12
  $FCC4: JMP       $FDBC                    ; 4C BC FD
  $FCC7: LDA       $05BC                    ; AD BC 05
  $FCCA: STA       $0666                    ; 8D 66 06
  $FCCD: LDA       $05BD                    ; AD BD 05
  $FCD0: STA       $0667                    ; 8D 67 06
  $FCD3: INC       $05BC                    ; EE BC 05
  $FCD6: LDA       $05BC                    ; AD BC 05
  $FCD9: AND       #$0F                     ; 29 0F
  $FCDB: CMP       #$0A                     ; C9 0A
  $FCDD: BNE       $FD0C                    ; D0 2D
  $FCDF: LDA       $05BC                    ; AD BC 05
  $FCE2: AND       #$F0                     ; 29 F0
  $FCE4: CLC                                ; 18
  $FCE5: ADC       #$10                     ; 69 10
  $FCE7: STA       $05BC                    ; 8D BC 05
  $FCEA: CMP       #$A0                     ; C9 A0
  $FCEC: BNE       $FD0C                    ; D0 1E
  $FCEE: LDA       #$00                     ; A9 00
  $FCF0: STA       $05BC                    ; 8D BC 05
  $FCF3: INC       $05BD                    ; EE BD 05
  $FCF6: LDA       $05BD                    ; AD BD 05
  $FCF9: AND       #$0F                     ; 29 0F
  $FCFB: CMP       #$0A                     ; C9 0A
  $FCFD: BNE       $FD0C                    ; D0 0D
  $FCFF: LDA       #$99                     ; A9 99
  $FD01: STA       $05BC                    ; 8D BC 05
  $FD04: LDA       #$09                     ; A9 09
  $FD06: STA       $05BD                    ; 8D BD 05
  $FD09: LDA       #$FF                     ; A9 FF
  $FD0B: RTS                                ; 60
  $FD0C: LDA       $05BD                    ; AD BD 05
  $FD0F: CMP       $05BE                    ; CD BE 05
  $FD12: BCC       $FD23                    ; 90 0F
  $FD14: LDA       $0666                    ; AD 66 06
  $FD17: STA       $05BC                    ; 8D BC 05
  $FD1A: LDA       $0667                    ; AD 67 06
  $FD1D: STA       $05BD                    ; 8D BD 05
  $FD20: LDA       #$FF                     ; A9 FF
  $FD22: RTS                                ; 60
  $FD23: JMP       $FD79                    ; 4C 79 FD

sub_7_FD26:
  $FD26: LDA       $05BC                    ; AD BC 05
  $FD29: BNE       $FD33                    ; D0 08
  $FD2B: LDA       $05BD                    ; AD BD 05
  $FD2E: BNE       $FD33                    ; D0 03
  $FD30: LDA       #$FF                     ; A9 FF
  $FD32: RTS                                ; 60
  $FD33: LDA       $05BC                    ; AD BC 05
  $FD36: AND       #$0F                     ; 29 0F
  $FD38: CMP       #$00                     ; C9 00
  $FD3A: BEQ       $FD42                    ; F0 06
  $FD3C: DEC       $05BC                    ; CE BC 05
  $FD3F: JMP       $FD79                    ; 4C 79 FD
  $FD42: LDA       $05BC                    ; AD BC 05
  $FD45: AND       #$F0                     ; 29 F0
  $FD47: CLC                                ; 18
  $FD48: ADC       #$09                     ; 69 09
  $FD4A: STA       $05BC                    ; 8D BC 05
  $FD4D: AND       #$F0                     ; 29 F0
  $FD4F: CMP       #$00                     ; C9 00
  $FD51: BEQ       $FD5F                    ; F0 0C
  $FD53: LDA       $05BC                    ; AD BC 05
  $FD56: SEC                                ; 38
  $FD57: SBC       #$10                     ; E9 10
  $FD59: STA       $05BC                    ; 8D BC 05
  $FD5C: JMP       $FD79                    ; 4C 79 FD
  $FD5F: LDA       #$99                     ; A9 99
  $FD61: STA       $05BC                    ; 8D BC 05
  $FD64: LDA       $05BD                    ; AD BD 05
  $FD67: CMP       #$00                     ; C9 00
  $FD69: BEQ       $FD71                    ; F0 06
  $FD6B: DEC       $05BD                    ; CE BD 05
  $FD6E: JMP       $FD79                    ; 4C 79 FD
  $FD71: LDA       #$00                     ; A9 00
  $FD73: STA       $05BC                    ; 8D BC 05
  $FD76: STA       $05BD                    ; 8D BD 05

sub_7_FD79:
  $FD79: JSR       $FDBA                    ; 20 BA FD
  $FD7C: LDA       $05BC                    ; AD BC 05
  $FD7F: LSR       A                        ; 4A
  $FD80: LSR       A                        ; 4A
  $FD81: LSR       A                        ; 4A
  $FD82: LSR       A                        ; 4A
  $FD83: TAX                                ; AA
  $FD84: LDA       $FEF7,X                  ; BD F7 FE
  $FD87: LDX       $05BD                    ; AE BD 05
  $FD8A: STA       $05C4,X                  ; 9D C4 05
  $FD8D: LDA       $067B                    ; AD 7B 06
  $FD90: BNE       $FDB7                    ; D0 25
  $FD92: LDA       $0665                    ; AD 65 06
  $FD95: BEQ       $FDAD                    ; F0 16
  $FD97: LDA       #$00                     ; A9 00
  $FD99: STA       $0581                    ; 8D 81 05
  $FD9C: LDX       $0533                    ; AE 33 05
  $FD9F: LDA       $FF0D,X                  ; BD 0D FF
  $FDA2: STA       $0664                    ; 8D 64 06
  $FDA5: LDA       #$0C                     ; A9 0C
  $FDA7: JSR       $E5FF                    ; 20 FF E5
  $FDAA: JMP       $FDB7                    ; 4C B7 FD
  $FDAD: LDA       #$00                     ; A9 00
  $FDAF: STA       $0581                    ; 8D 81 05
  $FDB2: LDA       #$05                     ; A9 05
  $FDB4: JSR       $E5FF                    ; 20 FF E5
  $FDB7: LDA       #$00                     ; A9 00
  $FDB9: RTS                                ; 60

sub_7_FDBA:
  $FDBA: LDX       #$00                     ; A2 00
  $FDBC: LDA       $05BC,X                  ; BD BC 05
  $FDBF: AND       #$0F                     ; 29 0F
  $FDC1: CLC                                ; 18
  $FDC2: ADC       #$80                     ; 69 80
  $FDC4: STA       $05C2,X                  ; 9D C2 05
  $FDC7: LDA       $05BC,X                  ; BD BC 05
  $FDCA: LSR       A                        ; 4A
  $FDCB: LSR       A                        ; 4A
  $FDCC: LSR       A                        ; 4A
  $FDCD: LSR       A                        ; 4A
  $FDCE: CLC                                ; 18
  $FDCF: ADC       #$80                     ; 69 80
  $FDD1: STA       $05C1,X                  ; 9D C1 05
  $FDD4: LDA       $05BD,X                  ; BD BD 05
  $FDD7: AND       #$0F                     ; 29 0F
  $FDD9: CLC                                ; 18
  $FDDA: ADC       #$80                     ; 69 80
  $FDDC: STA       $05C0,X                  ; 9D C0 05
  $FDDF: RTS                                ; 60
  ; $FDE0: 171 bytes data/unreferenced (165 non-zero)
  ;   EE AA 05 AD AA 05 29 0F C9 0A D0 37 AD AA 05 29

sub_7_FE8B:
  $FE8B: JSR       $FEC6                    ; 20 C6 FE
  $FE8E: LDA       $05AB                    ; AD AB 05
  $FE91: LSR       A                        ; 4A
  $FE92: LSR       A                        ; 4A
  $FE93: LSR       A                        ; 4A
  $FE94: LSR       A                        ; 4A
  $FE95: TAX                                ; AA
  $FE96: LDA       $05AB                    ; AD AB 05
  $FE99: AND       #$0F                     ; 29 0F
  $FE9B: TAY                                ; A8
  $FE9C: LDA       $FF02,Y                  ; B9 02 FF
  $FE9F: STA       $05B2,X                  ; 9D B2 05
  $FEA2: LDA       $067B                    ; AD 7B 06
  $FEA5: BNE       $FEC5                    ; D0 1E
  $FEA7: LDA       $0665                    ; AD 65 06
  $FEAA: BNE       $FEB7                    ; D0 0B
  $FEAC: LDA       #$02                     ; A9 02
  $FEAE: STA       $0581                    ; 8D 81 05
  $FEB1: LDA       #$05                     ; A9 05
  $FEB3: JSR       $E5FF                    ; 20 FF E5
  $FEB6: RTS                                ; 60
  $FEB7: CMP       #$DD                     ; C9 DD
  $FEB9: BEQ       $FEC5                    ; F0 0A
  $FEBB: LDA       #$00                     ; A9 00
  $FEBD: STA       $0664                    ; 8D 64 06
  $FEC0: LDA       #$0C                     ; A9 0C
  $FEC2: JSR       $E5FF                    ; 20 FF E5
  $FEC5: RTS                                ; 60

sub_7_FEC6:
  $FEC6: LDA       $05AA                    ; AD AA 05
  $FEC9: AND       #$0F                     ; 29 0F
  $FECB: CLC                                ; 18
  $FECC: ADC       #$80                     ; 69 80
  $FECE: STA       $05B0                    ; 8D B0 05
  $FED1: LDA       $05AA                    ; AD AA 05
  $FED4: LSR       A                        ; 4A
  $FED5: LSR       A                        ; 4A
  $FED6: LSR       A                        ; 4A
  $FED7: LSR       A                        ; 4A
  $FED8: CLC                                ; 18
  $FED9: ADC       #$80                     ; 69 80
  $FEDB: STA       $05AF                    ; 8D AF 05
  $FEDE: LDA       $05AB                    ; AD AB 05
  $FEE1: AND       #$0F                     ; 29 0F
  $FEE3: CLC                                ; 18
  $FEE4: ADC       #$80                     ; 69 80
  $FEE6: STA       $05AE                    ; 8D AE 05
  $FEE9: LDA       $05AB                    ; AD AB 05
  $FEEC: LSR       A                        ; 4A
  $FEED: LSR       A                        ; 4A
  $FEEE: LSR       A                        ; 4A
  $FEEF: LSR       A                        ; 4A
  $FEF0: CLC                                ; 18
  $FEF1: ADC       #$80                     ; 69 80
  $FEF3: STA       $05AD                    ; 8D AD 05
  $FEF6: RTS                                ; 60
  ; $FEF7: 26 bytes data/unreferenced (26 non-zero)
  ;   A7 B0 B1 B2 B3 B4 B5 B6 B6 BF BF A7 B7 B8 B9 BA

sub_7_FF11:
  $FF11: LDA       $FFDE                    ; AD DE FF
  $FF14: BEQ       $FF26                    ; F0 10
  $FF16: LDA       $AA                      ; A5 AA
  $FF18: CMP       #$01                     ; C9 01
  $FF1A: BNE       $FF26                    ; D0 0A
  $FF1C: LDA       #$00                     ; A9 00
  $FF1E: STA       $06CE                    ; 8D CE 06
  $FF21: LDA       #$01                     ; A9 01
  $FF23: STA       $0670                    ; 8D 70 06
  $FF26: RTS                                ; 60

sub_7_FF27:
  $FF27: LDA       $06C0                    ; AD C0 06
  $FF2A: BPL       $FF5E                    ; 10 32
  $FF2C: INC       $06C0                    ; EE C0 06
  $FF2F: CMP       #$E0                     ; C9 E0
  $FF31: BNE       $FF39                    ; D0 06
  $FF33: LDA       #$01                     ; A9 01
  $FF35: STA       $06C0                    ; 8D C0 06
  $FF38: RTS                                ; 60
  $FF39: CMP       #$A0                     ; C9 A0
  $FF3B: BCC       $FF5E                    ; 90 21
  $FF3D: AND       #$07                     ; 29 07
  $FF3F: BNE       $FF5E                    ; D0 1D
  $FF41: LDX       #$00                     ; A2 00
  $FF43: LDA       $0605,X                  ; BD 05 06
  $FF46: CMP       #$0F                     ; C9 0F
  $FF48: BEQ       $FF59                    ; F0 0F
  $FF4A: BIT       $FF9E                    ; 2C 9E FF
  $FF4D: BNE       $FF53                    ; D0 04
  $FF4F: LDA       #$0F                     ; A9 0F
  $FF51: BNE       $FF56                    ; D0 03
  $FF53: SEC                                ; 38
  $FF54: SBC       #$10                     ; E9 10
  $FF56: STA       $0605,X                  ; 9D 05 06
  $FF59: INX                                ; E8
  $FF5A: CPX       #$08                     ; E0 08
  $FF5C: BNE       $FF43                    ; D0 E5
  $FF5E: RTS                                ; 60

sub_7_FF5F:
  $FF5F: LDA       $06BF                    ; AD BF 06
  $FF62: BPL       $FF9D                    ; 10 39
  $FF64: INC       $06BF                    ; EE BF 06
  $FF67: CMP       #$E0                     ; C9 E0
  $FF69: BNE       $FF71                    ; D0 06
  $FF6B: LDA       #$01                     ; A9 01
  $FF6D: STA       $06BF                    ; 8D BF 06
  $FF70: RTS                                ; 60
  $FF71: CMP       #$A0                     ; C9 A0
  $FF73: BCC       $FF9D                    ; 90 28
  $FF75: AND       #$07                     ; 29 07
  $FF77: BNE       $FF9D                    ; D0 24
  $FF79: LDX       #$01                     ; A2 01
  $FF7B: LDA       $0605,X                  ; BD 05 06
  $FF7E: CMP       $B1,X                    ; D5 B1
  $FF80: BEQ       $FF93                    ; F0 11
  $FF82: CMP       #$0F                     ; C9 0F
  $FF84: BNE       $FF8D                    ; D0 07
  $FF86: LDA       $B1,X                    ; B5 B1
  $FF88: AND       #$0F                     ; 29 0F
  $FF8A: JMP       $FF90                    ; 4C 90 FF
  $FF8D: CLC                                ; 18
  $FF8E: ADC       #$10                     ; 69 10
  $FF90: STA       $0605,X                  ; 9D 05 06
  $FF93: INX                                ; E8
  $FF94: CPX       #$04                     ; E0 04
  $FF96: BNE       $FF99                    ; D0 01
  $FF98: INX                                ; E8
  $FF99: CPX       #$08                     ; E0 08
  $FF9B: BNE       $FF7B                    ; D0 DE
  $FF9D: RTS                                ; 60
  ; $FF9E: 98 bytes data/unreferenced (91 non-zero)
  ;   F0 A9 00 20 89 E5 20 00 B9 A9 01 20 89 E5 60 AD
