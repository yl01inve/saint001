-- FCEUX trace for the unmodified Japanese ROM's Aries event.
-- Run from the project root:
--   xvfb-run -a fceux --sound 0 --loadlua tools/trace_aries.lua 聖鬥士星矢.nes
-- Output: /tmp/opencode/saint001-aries-trace/
-- The RAM writes at frame 350 are a test fixture for the verified final-page
-- entrance.  They do not alter the ROM, dialogue, commands or reward logic.

local out = '/tmp/opencode/saint001-aries-trace'
os.execute('rm -rf ' .. out .. ' && mkdir -p ' .. out)
local log = io.open(out .. '/states.txt', 'w')
local n, last = 0, ''
local next_auto = 500
local menu_step, menu_wait, talks = 0, 0, 0
local starts = {[60]=true, [120]=true, [200]=true, [260]=true, [340]=true}
local function rb(a) return memory.readbyte(a) end

emu.registerbefore(function()
  n = n + 1
  local pad = {}
  for s in pairs(starts) do
    if n >= s and n < s + 3 then pad.start = true end
  end
  if n == 350 then
    memory.writebyte(0x3F, 0xD0)
    memory.writebyte(0x40, 0x40)
    memory.writebyte(0x44, 0xF8)
    memory.writebyte(0x45, 0x06)
    memory.writebyte(0x49, 0)
  end

  if n >= 500 and n < 840 and n >= next_auto then
    pad.A = true
    next_auto = n + 120
  end
  if n >= 840 then
    local cursor = rb(0x728)
    -- $BC/$CC are the observed top/bottom command cursor positions.
    if cursor == 0xBC or cursor == 0xCC then
      if menu_step == 0 then menu_step = 1; menu_wait = n end
      if cursor == 0xBC then
        if n < menu_wait + 3 then pad.down = true end
      elseif n >= menu_wait + 8 and n < menu_wait + 11 then
        pad.A = true
        if n == menu_wait + 8 then
          talks = talks + 1
          log:write(string.format('SELECT TALK %d at F%d\n', talks, n))
        end
      end
    else
      if menu_step ~= 0 then menu_step = 0; next_auto = n + 100 end
      if n >= next_auto then pad.A = true; next_auto = n + 120 end
    end
  end
  joypad.set(1, pad)

  if n >= 345 then
    local s = string.format('%02X %02X %02X %02X %02X %02X %02X %02X %02X %02X %02X %02X',
      rb(0), rb(1), rb(0x200), rb(0x201), rb(0x670), rb(0x50E),
      rb(0x6AB), rb(0x67D), rb(0x533), rb(0x66A), rb(0x66B), rb(0x728))
    if s ~= last or n % 60 == 0 then
      log:write(string.format('F%d %s 3F=%02X 40=%02X 44=%02X 45=%02X SS=%02X\n',
        n, s, rb(0x3F), rb(0x40), rb(0x44), rb(0x45), rb(0x5AB)))
      gui.savescreenshotas(string.format('%s/f%04d.png', out, n))
      last = s
    end
  end

  if (n > 400 and rb(0x67D) ~= 0) or n >= 3500 then
    log:write(string.format('END F%d talks=%d\n', n, talks))
    log:close()
    gui.savescreenshotas(out .. '/end.png')
    emu.exit()
  end
end)
emu.speedmode('nothrottle')
