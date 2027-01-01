(function(f){if(typeof exports==="object"&&typeof module!=="undefined"){module.exports=f()}else if(typeof define==="function"&&define.amd){define([],f)}else{var g;if(typeof window!=="undefined"){g=window}else if(typeof global!=="undefined"){g=global}else if(typeof self!=="undefined"){g=self}else{g=this}g.Gameboy = f()}})(function(){var define,module,exports;return (function(){function r(e,n,t){function o(i,f){if(!n[i]){if(!e[i]){var c="function"==typeof require&&require;if(!f&&c)return c(i,!0);if(u)return u(i,!0);var a=new Error("Cannot find module '"+i+"'");throw a.code="MODULE_NOT_FOUND",a}var p=n[i]={exports:{}};e[i][0].call(p.exports,function(r){var n=e[i][1][r];return o(n||r)},p,p.exports,r,e,n,t)}return n[i].exports}for(var u="function"==typeof require&&require,i=0;i<t.length;i++)o(t[i]);return o}return r})()({1:[function(require,module,exports){
'use strict';

var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

function _possibleConstructorReturn(self, call) { if (!self) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return call && (typeof call === "object" || typeof call === "function") ? call : self; }

function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function, not " + typeof superClass); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } }); if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass; }

function _toConsumableArray(arr) { if (Array.isArray(arr)) { for (var i = 0, arr2 = Array(arr.length); i < arr.length; i++) { arr2[i] = arr[i]; } return arr2; } else { return Array.from(arr); } }

var debug = require('debug')('gameboy:cart');
var Serializable = require('../util/serializable');
var Memory = require('./memory/memory');

var _require = require('./headers'),
    CART_TYPE = _require.CART_TYPE;

var sliceToString = function sliceToString(data, begin, end) {
    return String.fromCharCode.apply(String, _toConsumableArray(data.slice(begin, end))).replace(/\0/g, '');
};

var Cart = function (_Serializable) {
    _inherits(Cart, _Serializable);

    function Cart(buffer) {
        _classCallCheck(this, Cart);

        var _this = _possibleConstructorReturn(this, (Cart.__proto__ || Object.getPrototypeOf(Cart)).call(this));

        var data = new Uint8Array(buffer);

        // Cartridge Header

        _this.title = sliceToString(data, 0x0134, 0x0143);
        _this.type = data[0x0147];
        _this.typeDescription = CART_TYPE[_this.type];
        _this.romSize = data[0x0148];
        _this.ramSize = data[0x0149];

        debug('title: %s', _this.title);
        debug('type: %s', _this.type);
        debug('romSize: %d', _this.romSize);
        debug('ramSize: %d', _this.ramSize);

        _this._memory = new Memory[_this.type](data, _this.romSize, _this.ramSize);
        return _this;
    }

    _createClass(Cart, [{
        key: 'readByte',
        value: function readByte(addr) {
            return this._memory.readByte(addr);
        }
    }, {
        key: 'writeByte',
        value: function writeByte(addr, val) {
            return this._memory.writeByte(addr, val);
        }
    }]);

    return Cart;
}(Serializable());

module.exports = Cart;

},{"../util/serializable":20,"./headers":2,"./memory/memory":4,"debug":18}],2:[function(require,module,exports){
'use strict';

/**
 * 0147 - Cartridge Type
 *
 * Specifies which Memory Bank Controller (if any) is used in the cartridge,
 * and if further external hardware exists in the cartridge.
 *
 * 00h  ROM ONLY                 13h  MBC3+RAM+BATTERY
 * 01h  MBC1                     15h  MBC4
 * 02h  MBC1+RAM                 16h  MBC4+RAM
 * 03h  MBC1+RAM+BATTERY         17h  MBC4+RAM+BATTERY
 * 05h  MBC2                     19h  MBC5
 * 06h  MBC2+BATTERY             1Ah  MBC5+RAM
 * 08h  ROM+RAM                  1Bh  MBC5+RAM+BATTERY
 * 09h  ROM+RAM+BATTERY          1Ch  MBC5+RUMBLE
 * 0Bh  MMM01                    1Dh  MBC5+RUMBLE+RAM
 * 0Ch  MMM01+RAM                1Eh  MBC5+RUMBLE+RAM+BATTERY
 * 0Dh  MMM01+RAM+BATTERY        FCh  POCKET CAMERA
 * 0Fh  MBC3+TIMER+BATTERY       FDh  BANDAI TAMA5
 * 10h  MBC3+TIMER+RAM+BATTERY   FEh  HuC3
 * 11h  MBC3                     FFh  HuC1+RAM+BATTERY
 * 12h  MBC3+RAM
 */

var CART_TYPE = exports.CART_TYPE = [];

CART_TYPE[0] = 'ROM ONLY';
CART_TYPE[1] = 'MBC1';
CART_TYPE[2] = 'MBC1+RAM';
CART_TYPE[3] = 'MBC1+RAM+BATTERY';

/**
 * 0148 - ROM Size
 *
 * Specifies the ROM Size of the cartridge. Typically calculated as
 * "32KB shl N".
 *
 * 00h -  32KByte (no ROM banking)
 * 01h -  64KByte (4 banks)
 * 02h - 128KByte (8 banks)
 * 03h - 256KByte (16 banks)
 * 04h - 512KByte (32 banks)
 * 05h -   1MByte (64 banks)  - only 63 banks used by MBC1
 * 06h -   2MByte (128 banks) - only 125 banks used by MBC1
 * 07h -   4MByte (256 banks)
 * 52h - 1.1MByte (72 banks)
 * 53h - 1.2MByte (80 banks)
 * 54h - 1.5MByte (96 banks)
 */

var ROM_SIZE = exports.ROM_SIZE = [];

ROM_SIZE[0] = 2;
ROM_SIZE[1] = 4;
ROM_SIZE[2] = 8;
ROM_SIZE[3] = 16;
ROM_SIZE[4] = 32;
ROM_SIZE[5] = 64;
ROM_SIZE[6] = 128;
ROM_SIZE[7] = 256;
ROM_SIZE[0x52] = 72;
ROM_SIZE[0x53] = 80;
ROM_SIZE[0x54] = 96;

/**
 * 0149 - RAM Size
 *
 * Specifies the size of the external RAM in the cartridge (if any).
 *
 * 00h - None
 * 01h - 2 KBytes
 * 02h - 8 Kbytes
 * 03h - 32 KBytes (4 banks of 8KBytes each)
 * 04h - 128 KBytes (16 banks of 8KBytes each)
 * 05h - 64 KBytes (8 banks of 8KBytes each)
 *
 * When using a MBC2 chip 00h must be specified in this entry, even though the
 * MBC2 includes a built-in RAM of 512 x 4 bits
 */

var RAM_SIZE = exports.RAM_SIZE = [];

RAM_SIZE[0] = 0;
RAM_SIZE[1] = 1;
RAM_SIZE[2] = 1;
RAM_SIZE[3] = 4;
RAM_SIZE[4] = 16;
RAM_SIZE[5] = 8;

},{}],3:[function(require,module,exports){
'use strict';

var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

function _possibleConstructorReturn(self, call) { if (!self) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return call && (typeof call === "object" || typeof call === "function") ? call : self; }

function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function, not " + typeof superClass); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } }); if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass; }

var debug = require('debug')('gameboy:cart:mbc1');
var Serializable = require('../../util/serializable');

var _require = require('../headers'),
    ROM_SIZE = _require.ROM_SIZE,
    RAM_SIZE = _require.RAM_SIZE;

var NINTENDO_LOGO = [0xce, 0xed, 0x66, 0x66, 0xcc, 0x0d, 0x00, 0x0b, 0x03, 0x73, 0x00, 0x83, 0x00, 0x0c, 0x00, 0x0d, 0x00, 0x08, 0x11, 0x1f, 0x88, 0x89, 0x00, 0x0e, 0xdc, 0xcc, 0x6e, 0xe6, 0xdd, 0xdd, 0xd9, 0x99, 0xbb, 0xbb, 0x67, 0x63, 0x6e, 0x0e, 0xec, 0xcc, 0xdd, 0xdc, 0x99, 0x9f, 0xbb, 0xb9, 0x33, 0x3e];

function isMulticart(data, romSize) {
    if (ROM_SIZE[romSize] != 64) {
        return false;
    }

    var count = 0;
    for (var i = 0; i < data.length; i += 0x4000) {
        var offset = 0x104 + i;
        var logo = data.slice(offset, offset + NINTENDO_LOGO.length);

        var match = true;
        for (var j = 0; j < logo.length; j++) {
            match = match && data[offset + j] == NINTENDO_LOGO[j];
            if (!match) break;
        }
        if (match) count++;
    }
    return count > 1;
}

var createMemory = function createMemory(count, size) {
    var data = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : [];
    return new Array(count).fill(null).map(function (v, i) {
        var offset = i * size;
        if (offset + size <= data.length) {
            return data.slice(offset, offset + size);
        }
        return new Uint8Array(size);
    });
};

var wrap = function wrap(array, i) {
    return array[i & array.length - 1];
};

var MBC1 = function (_Serializable) {
    _inherits(MBC1, _Serializable);

    function MBC1(data, romSize, ramSize) {
        _classCallCheck(this, MBC1);

        var _this = _possibleConstructorReturn(this, (MBC1.__proto__ || Object.getPrototypeOf(MBC1)).call(this));

        _this._lbank = 1;
        _this._hbank = 0;
        _this._ramEnabled = false;
        _this._isMulticart = isMulticart(data, romSize);
        _this._mode = 0;

        _this._rom = createMemory(ROM_SIZE[romSize], 0x4000, data);
        _this._ram = createMemory(RAM_SIZE[ramSize], 0x2000);
        return _this;
    }

    _createClass(MBC1, [{
        key: 'readByte',
        value: function readByte(addr) {
            switch (addr >> 12) {
                case 0x0:case 0x1:
                case 0x2:case 0x3:
                    {
                        var bank = 0;
                        if (this._mode == 1) {
                            if (this._isMulticart) bank = this._hbank << 4;else bank = this._hbank << 5;
                        }
                        return wrap(this._rom, bank)[addr];
                    }
                case 0x4:case 0x5:
                case 0x6:case 0x7:
                    {
                        var _bank = void 0;
                        if (this._isMulticart) {
                            _bank = this._lbank & 0xf | (this._hbank & 0x3) << 4;
                        } else {
                            _bank = this._lbank | this._hbank << 5;
                        }
                        return wrap(this._rom, _bank)[addr & 0x3fff];
                    }
                case 0xa:case 0xb:
                    {
                        if (!this._ramEnabled) {
                            debug('cannot read ram while disabled');
                            return 0xff;
                        } else if (this._ram.length == 0) {
                            throw new Error('cannot read ram if not created');
                        }
                        var _bank2 = 0;
                        if (this._mode == 1) _bank2 = this._hbank;
                        return wrap(this._ram, _bank2)[addr & 0x1fff];
                    }
            }

            throw new Error('unmapped address 0x' + addr.toString(16));
        }
    }, {
        key: 'writeByte',
        value: function writeByte(addr, val) {
            switch (addr >> 12) {
                case 0x0:case 0x1:
                    return this._ramEnabled = (val & 0xf) == 0xa;
                case 0x2:case 0x3:
                    val &= 0x1f;
                    if (val == 0) val = 1;
                    return this._lbank = val;
                case 0x4:case 0x5:
                    return this._hbank = val & 3;
                case 0x6:case 0x7:
                    return this._mode = val & 1;
                case 0xa:case 0xb:
                    {
                        if (!this._ramEnabled) {
                            return debug('cannot write ram while disabled');
                        } else if (this._ram.length == 0) {
                            throw new Error('cannot write ram if not created');
                        }
                        var bank = 0;
                        if (this._mode == 1) bank = this._hbank;
                        return wrap(this._ram, bank)[addr & 0x1fff] = val;
                    }
            }

            throw new Error('unmapped address 0x' + addr.toString(16));
        }
    }]);

    return MBC1;
}(Serializable({ exclude: ['_rom'] }));

module.exports = MBC1;

},{"../../util/serializable":20,"../headers":2,"debug":18}],4:[function(require,module,exports){
'use strict';

var memory = new Array(0xff).fill(function () {
    throw new Error('Unsupported memory type');
});

memory[0] = require('./rom-only');
memory[1] = memory[2] = memory[3] = require('./mbc1');

module.exports = memory;

},{"./mbc1":3,"./rom-only":5}],5:[function(require,module,exports){
'use strict';

var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

function _possibleConstructorReturn(self, call) { if (!self) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return call && (typeof call === "object" || typeof call === "function") ? call : self; }

function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function, not " + typeof superClass); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } }); if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass; }

var debug = require('debug')('gameboy:cart:rom-only');
var Serializable = require('../../util/serializable');

var RomOnly = function (_Serializable) {
    _inherits(RomOnly, _Serializable);

    function RomOnly(data) {
        _classCallCheck(this, RomOnly);

        var _this = _possibleConstructorReturn(this, (RomOnly.__proto__ || Object.getPrototypeOf(RomOnly)).call(this));

        _this._rom = data.slice(0, 0x8000);
        return _this;
    }

    _createClass(RomOnly, [{
        key: 'readByte',
        value: function readByte(addr) {
            if (addr < 0x8000) return this._rom[addr];
            throw new Error('unmapped address 0x' + addr.toString(16));
        }
    }, {
        key: 'writeByte',
        value: function writeByte(addr) {
            debug('writing to an unmapped address: 0x%s', addr.toString(16));
        }
    }]);

    return RomOnly;
}(Serializable({ exclude: ['_rom'] }));

module.exports = RomOnly;

},{"../../util/serializable":20,"debug":18}],6:[function(require,module,exports){
'use strict';

var _slicedToArray = function () { function sliceIterator(arr, i) { var _arr = []; var _n = true; var _d = false; var _e = undefined; try { for (var _i = arr[Symbol.iterator](), _s; !(_n = (_s = _i.next()).done); _n = true) { _arr.push(_s.value); if (i && _arr.length === i) break; } } catch (err) { _d = true; _e = err; } finally { try { if (!_n && _i["return"]) _i["return"](); } finally { if (_d) throw _e; } } return _arr; } return function (arr, i) { if (Array.isArray(arr)) { return arr; } else if (Symbol.iterator in Object(arr)) { return sliceIterator(arr, i); } else { throw new TypeError("Invalid attempt to destructure non-iterable instance"); } }; }();

var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

function _possibleConstructorReturn(self, call) { if (!self) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return call && (typeof call === "object" || typeof call === "function") ? call : self; }

function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function, not " + typeof superClass); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } }); if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass; }

var debug = require('debug')('gameboy:cpu');
var cycle = require('debug')('gameboy:cpu:cycle');
var int = require('debug')('gameboy:cpu:int');
var raf = require('raf');
var opcodes = require('./opcodes');
var Serializable = require('../util/serializable');

var _require = require('../interrupts'),
    INT_40 = _require.INT_40,
    INT_48 = _require.INT_48,
    INT_50 = _require.INT_50,
    INT_58 = _require.INT_58,
    INT_60 = _require.INT_60;

var MAX_FRAME_CYCLES = 69905;

var exclude = ['_mmu', '_timer', '_lcd', '_loop'];

var Cpu = function (_Serializable) {
    _inherits(Cpu, _Serializable);

    function Cpu(mmu, timer, lcd) {
        _classCallCheck(this, Cpu);

        var _this = _possibleConstructorReturn(this, (Cpu.__proto__ || Object.getPrototypeOf(Cpu)).call(this));

        _this._mmu = mmu;
        _this._timer = timer;
        _this._lcd = lcd;

        // Gameloop

        _this._loop = null;

        // Interrupt Master Enable

        _this.ime = false;

        // 8-bit registers

        _this._a = 0;_this._f = 0;
        _this._b = 0;_this._c = 0;
        _this._d = 0;_this._e = 0;
        _this._h = 0;_this._l = 0;

        // 16-bit registers

        _this._sp = 0;
        _this._pc = 0;
        return _this;
    }

    // 8-bit registers

    _createClass(Cpu, [{
        key: 'init',
        value: function init() {
            this.ime = false;

            this._a = 0;this._f = 0;
            this._b = 0;this._c = 0;
            this._d = 0;this._e = 0;
            this._h = 0;this._l = 0;

            this._sp = 0;
            this._pc = 0;
        }
    }, {
        key: 'start',
        value: function start() {
            var _this2 = this;

            debug('start');

            var tick = function tick() {
                _this2._step();
                _this2._loop = raf(tick);
            };
            this._loop = raf(tick);
        }
    }, {
        key: 'stop',
        value: function stop() {
            debug('stop');
            raf.cancel(this._loop);
        }
    }, {
        key: '_step',
        value: function _step() {
            var frameCycles = 0;
            var t = 0;

            while (frameCycles < MAX_FRAME_CYCLES) {
                var cycles = this._runCycle() + t;
                this._timer.step(cycles);
                this._lcd.step(cycles);
                t = this._handleInterrupts();
                frameCycles += cycles;
            }
        }
    }, {
        key: '_runCycle',
        value: function _runCycle() {
            var opcode = this._mmu.readByte(this._pc);
            var insts = opcodes.$;

            if (opcode == 0xcb) {
                opcode = this._mmu.readByte(this._pc + 1);
                insts = opcodes.$[0xcb];
            }

            var _insts$opcode = _slicedToArray(insts[opcode], 2),
                mnemonic = _insts$opcode[0],
                fn = _insts$opcode[1];

            cycle('%s; $%s', mnemonic, this._pc.toString(16));
            return fn(this, this._mmu);
        }
    }, {
        key: '_handleInterrupts',
        value: function _handleInterrupts() {
            /**
             * IME - Interrupt Master Enable Flag (Write Only)
             *
             * 0 - Disable all Interrupts
             * 1 - Enable all Interrupts that are enabled in IE Register (FFFF)
             */
            if (!this.ime) return 0;

            var flags = this._mmu.ie & this._mmu.if;
            if (flags == 0) return 0;

            int('flags 0b%s', flags.toString(2));

            var addr = void 0;
            if (flags & INT_40) {
                this._mmu.if &= ~INT_40;addr = 0x40;
            } else if (flags & INT_48) {
                this._mmu.if &= ~INT_48;addr = 0x48;
            } else if (flags & INT_50) {
                this._mmu.if &= ~INT_50;addr = 0x50;
            } else if (flags & INT_58) {
                this._mmu.if &= ~INT_58;addr = 0x58;
            } else if (flags & INT_60) {
                this._mmu.if &= ~INT_60;addr = 0x60;
            }

            this.ime = false;

            this._mmu.writeWord(this._sp -= 2, this._pc);
            this._pc = addr;

            return 20;
        }
    }, {
        key: 'a',
        get: function get() {
            return this._a;
        },
        set: function set(v) {
            this._a = v & 0xff;
        }
    }, {
        key: 'f',
        get: function get() {
            return this._f;
        },
        set: function set(v) {
            this._f = v & 0xf0;
        }
    }, {
        key: 'b',
        get: function get() {
            return this._b;
        },
        set: function set(v) {
            this._b = v & 0xff;
        }
    }, {
        key: 'c',
        get: function get() {
            return this._c;
        },
        set: function set(v) {
            this._c = v & 0xff;
        }
    }, {
        key: 'd',
        get: function get() {
            return this._d;
        },
        set: function set(v) {
            this._d = v & 0xff;
        }
    }, {
        key: 'e',
        get: function get() {
            return this._e;
        },
        set: function set(v) {
            this._e = v & 0xff;
        }
    }, {
        key: 'h',
        get: function get() {
            return this._h;
        },
        set: function set(v) {
            this._h = v & 0xff;
        }
    }, {
        key: 'l',
        get: function get() {
            return this._l;
        },
        set: function set(v) {
            this._l = v & 0xff;
        }

        // Paired 8-bit registers

    }, {
        key: 'af',
        get: function get() {
            return this._a << 8 | this._f;
        },
        set: function set(v) {
            this.a = v >> 8;this.f = v;
        }
    }, {
        key: 'bc',
        get: function get() {
            return this._b << 8 | this._c;
        },
        set: function set(v) {
            this.b = v >> 8;this.c = v;
        }
    }, {
        key: 'de',
        get: function get() {
            return this._d << 8 | this._e;
        },
        set: function set(v) {
            this.d = v >> 8;this.e = v;
        }
    }, {
        key: 'hl',
        get: function get() {
            return this._h << 8 | this._l;
        },
        set: function set(v) {
            this.h = v >> 8;this.l = v;
        }

        // 16-bit registers

    }, {
        key: 'sp',
        get: function get() {
            return this._sp;
        },
        set: function set(v) {
            this._sp = v & 0xffff;
        }
    }, {
        key: 'pc',
        get: function get() {
            return this._pc;
        },
        set: function set(v) {
            this._pc = v & 0xffff;
        }
    }]);

    return Cpu;
}(Serializable({ exclude: exclude }));

module.exports = Cpu;

},{"../interrupts":13,"../util/serializable":20,"./opcodes":7,"debug":18,"raf":24}],7:[function(require,module,exports){
'use strict';

require('../util/number');

var unknown = function unknown() {
    var prefix = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : '';
    return function (cpu, mmu) {
        var opcode = mmu.readByte(cpu.pc);

        var value = '' + prefix.toString(16) + opcode.toString(16);
        var addr = cpu.pc.toString(16);
        throw new Error('unknown opcode 0x' + value + '; $' + addr);
    };
};

var $ = exports.$ = new Array(0xff).fill([null, unknown()]);
var $cb = $[0xcb] = new Array(0xff).fill([null, unknown(0xcb)]);

/**
 * The Flag Register (lower 8bit of AF register)
 *
 * Bit  Name  Set Clr  Expl.
 * 7    zf    Z   NZ   Zero Flag
 * 6    n     -   -    Add/Sub-Flag (BCD)
 * 5    h     -   -    Half Carry Flag (BCD)
 * 4    cy    C   NC   Carry Flag
 * 3-0  -     -   -    Not used (always zero)
 */

var FLAG_Z = 0x80;
var FLAG_N = 0x40;
var FLAG_H = 0x20;
var FLAG_C = 0x10;

// 8-Bit Loads

/**
 * LD nn,n
 *
 * Description:
 * Put value nn into n.
 *
 * Use with:
 * nn = B, C, D, E, H, L, BC, DE, HL, SP
 * n = 8 bit immediate value
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * LD             B,n           06        8
 * LD             C,n           0E        8
 * LD             D,n           16        8
 * LD             E,n           1E        8
 * LD             H,n           26        8
 * LD             L,n           2E        8
 */

var LD_nn_n = function LD_nn_n(nn) {
    return function (cpu, mmu) {
        cpu[nn] = mmu.readByte(cpu.pc + 1);
        cpu.pc += 2;

        return 8;
    };
};

$[0x06] = ['LD B,n', LD_nn_n('b')];
$[0x0e] = ['LD C,n', LD_nn_n('c')];
$[0x16] = ['LD D,n', LD_nn_n('d')];
$[0x1e] = ['LD E,n', LD_nn_n('e')];
$[0x26] = ['LD H,n', LD_nn_n('h')];
$[0x2e] = ['LD L,n', LD_nn_n('l')];

/**
 * LD r1,r2
 *
 * Description:
 * Put value r2 into r1.
 *
 * Use with:
 * r1,r2 = A, B, C, D, E, H, L, (HL)
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * LD             A,A           7F        4
 * LD             A,B           78        4
 * LD             A,C           79        4
 * LD             A,D           7A        4
 * LD             A,E           7B        4
 * LD             A,H           7C        4
 * LD             A,L           7D        4
 * LD             A,(HL)        7E        8
 * LD             B,B           40        4
 * LD             B,C           41        4
 * LD             B,D           42        4
 * LD             B,E           43        4
 * LD             B,H           44        4
 * LD             B,L           45        4
 * LD             B,(HL)        46        8
 * LD             C,B           48        4
 * LD             C,C           49        4
 * LD             C,D           4A        4
 * LD             C,E           4B        4
 * LD             C,H           4C        4
 * LD             C,L           4D        4
 * LD             C,(HL)        4E        8
 * LD             D,B           50        4
 * LD             D,C           51        4
 * LD             D,D           52        4
 * LD             D,E           53        4
 * LD             D,H           54        4
 * LD             D,L           55        4
 * LD             D,(HL)        56        8
 * LD             E,B           58        4
 * LD             E,C           59        4
 * LD             E,D           5A        4
 * LD             E,E           5B        4
 * LD             E,H           5C        4
 * LD             E,L           5D        4
 * LD             E,(HL)        5E        8
 * LD             H,B           60        4
 * LD             H,C           61        4
 * LD             H,D           62        4
 * LD             H,E           63        4
 * LD             H,H           64        4
 * LD             H,L           65        4
 * LD             H,(HL)        66        8
 * LD             L,B           68        4
 * LD             L,C           69        4
 * LD             L,D           6A        4
 * LD             L,E           6B        4
 * LD             L,H           6C        4
 * LD             L,L           6D        4
 * LD             L,(HL)        6E        8
 * LD             (HL),B        70        8
 * LD             (HL),C        71        8
 * LD             (HL),D        73        8
 * LD             (HL),E        74        8
 * LD             (HL),H        75        8
 * LD             (HL),L        76        8
 * LD             (HL),n        36        12
 */

var LD_r1_r2 = function LD_r1_r2(r1, r2) {
    return function (cpu) {
        cpu[r1] = cpu[r2];
        cpu.pc += 1;

        return 4;
    };
};

$[0x78] = ['LD A,B', LD_r1_r2('a', 'b')];
$[0x79] = ['LD A,C', LD_r1_r2('a', 'c')];
$[0x7a] = ['LD A,D', LD_r1_r2('a', 'd')];
$[0x7b] = ['LD A,E', LD_r1_r2('a', 'e')];
$[0x7c] = ['LD A,H', LD_r1_r2('a', 'h')];
$[0x7d] = ['LD A,L', LD_r1_r2('a', 'l')];
$[0x7f] = ['LD A,A', LD_r1_r2('a', 'a')];

$[0x40] = ['LD B,B', LD_r1_r2('b', 'b')];
$[0x41] = ['LD B,C', LD_r1_r2('b', 'c')];
$[0x42] = ['LD B,D', LD_r1_r2('b', 'd')];
$[0x43] = ['LD B,E', LD_r1_r2('b', 'e')];
$[0x44] = ['LD B,H', LD_r1_r2('b', 'h')];
$[0x45] = ['LD B,L', LD_r1_r2('b', 'l')];

$[0x48] = ['LD C,B', LD_r1_r2('c', 'b')];
$[0x49] = ['LD C,C', LD_r1_r2('c', 'c')];
$[0x4a] = ['LD C,D', LD_r1_r2('c', 'd')];
$[0x4b] = ['LD C,E', LD_r1_r2('c', 'e')];
$[0x4c] = ['LD C,H', LD_r1_r2('c', 'h')];
$[0x4d] = ['LD C,L', LD_r1_r2('c', 'l')];

$[0x50] = ['LD D,B', LD_r1_r2('d', 'b')];
$[0x51] = ['LD D,C', LD_r1_r2('d', 'c')];
$[0x52] = ['LD D,D', LD_r1_r2('d', 'd')];
$[0x53] = ['LD D,E', LD_r1_r2('d', 'e')];
$[0x54] = ['LD D,H', LD_r1_r2('d', 'h')];
$[0x55] = ['LD D,L', LD_r1_r2('d', 'l')];

$[0x58] = ['LD E,B', LD_r1_r2('e', 'b')];
$[0x59] = ['LD E,C', LD_r1_r2('e', 'c')];
$[0x5a] = ['LD E,D', LD_r1_r2('e', 'd')];
$[0x5b] = ['LD E,E', LD_r1_r2('e', 'e')];
$[0x5c] = ['LD E,H', LD_r1_r2('e', 'h')];
$[0x5d] = ['LD E,L', LD_r1_r2('e', 'l')];

$[0x60] = ['LD H,B', LD_r1_r2('h', 'b')];
$[0x61] = ['LD H,C', LD_r1_r2('h', 'c')];
$[0x62] = ['LD H,D', LD_r1_r2('h', 'd')];
$[0x63] = ['LD H,E', LD_r1_r2('h', 'e')];
$[0x64] = ['LD H,H', LD_r1_r2('h', 'h')];
$[0x65] = ['LD H,L', LD_r1_r2('h', 'l')];

$[0x68] = ['LD L,B', LD_r1_r2('l', 'b')];
$[0x69] = ['LD L,C', LD_r1_r2('l', 'c')];
$[0x6a] = ['LD L,D', LD_r1_r2('l', 'd')];
$[0x6b] = ['LD L,E', LD_r1_r2('l', 'e')];
$[0x6c] = ['LD L,H', LD_r1_r2('l', 'h')];
$[0x6d] = ['LD L,L', LD_r1_r2('l', 'l')];

var LD_r_$HL = function LD_r_$HL(r) {
    return function (cpu, mmu) {
        cpu[r] = mmu.readByte(cpu.hl);
        cpu.pc += 1;

        return 8;
    };
};

$[0x46] = ['LD B,(HL)', LD_r_$HL('b')];
$[0x4e] = ['LD C,(HL)', LD_r_$HL('c')];
$[0x56] = ['LD D,(HL)', LD_r_$HL('d')];
$[0x5e] = ['LD E,(HL)', LD_r_$HL('e')];
$[0x66] = ['LD H,(HL)', LD_r_$HL('h')];
$[0x6e] = ['LD L,(HL)', LD_r_$HL('l')];
$[0x7e] = ['LD A,(HL)', LD_r_$HL('a')];

var LD_$HL_r = function LD_$HL_r(r) {
    return function (cpu, mmu) {
        mmu.writeByte(cpu.hl, cpu[r]);
        cpu.pc += 1;

        return 8;
    };
};

$[0x70] = ['LD (HL),B', LD_$HL_r('b')];
$[0x71] = ['LD (HL),C', LD_$HL_r('c')];
$[0x72] = ['LD (HL),D', LD_$HL_r('d')];
$[0x73] = ['LD (HL),E', LD_$HL_r('e')];
$[0x74] = ['LD (HL),H', LD_$HL_r('h')];
$[0x75] = ['LD (HL),L', LD_$HL_r('l')];

$[0x36] = ['LD (HL),n', function (cpu, mmu) {
    mmu.writeByte(cpu.hl, mmu.readByte(cpu.pc + 1));
    cpu.pc += 2;

    return 12;
}];

/**
 * LD A,n
 *
 * Description:
 * Put value n into A.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (BC), (DE), (HL), (nn), #
 * nn = two byte immediate value. (LS byte first.)
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * LD             A,A           7F        4
 * LD             A,B           78        4
 * LD             A,C           79        4
 * LD             A,D           7A        4
 * LD             A,E           7B        4
 * LD             A,H           7C        4
 * LD             A,L           7D        4
 * LD             A,(BC)        0A        8
 * LD             A,(DE)        1A        8
 * LD             A,(HL)        7E        8
 * LD             A,(nn)        FA        16
 * LD             A,#           3E        8
 */

var LD_A_n = function LD_A_n(n) {
    return function (cpu) {
        cpu.a = cpu[n];
        cpu.pc += 1;

        return 4;
    };
};

$[0x78] = ['LD A,B', LD_A_n('b')];
$[0x79] = ['LD A,C', LD_A_n('c')];
$[0x7a] = ['LD A,D', LD_A_n('d')];
$[0x7b] = ['LD A,E', LD_A_n('e')];
$[0x7c] = ['LD A,H', LD_A_n('h')];
$[0x7d] = ['LD A,L', LD_A_n('l')];
$[0x7f] = ['LD A,A', LD_A_n('a')];

var LD_A_$n = function LD_A_$n(n) {
    return function (cpu, mmu) {
        cpu.a = mmu.readByte(cpu[n]);
        cpu.pc += 1;

        return 8;
    };
};

$[0x0a] = ['LD A,(BC)', LD_A_$n('bc')];
$[0x1a] = ['LD A,(DE)', LD_A_$n('de')];
$[0x7e] = ['LD A,(HL)', LD_A_$n('hl')];

$[0xfa] = ['LD A,(nn)', function (cpu, mmu) {
    cpu.a = mmu.readByte(mmu.readWord(cpu.pc + 1));
    cpu.pc += 3;

    return 16;
}];

$[0x3e] = ['LD A,n', function (cpu, mmu) {
    cpu.a = mmu.readByte(cpu.pc + 1);
    cpu.pc += 2;

    return 8;
}];

/**
 * LD n,A
 *
 * Description:
 * Put value A into n.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (BC), (DE), (HL), (nn)
 * nn = two byte immediate value. (LS byte first.)
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * LD             A,A           7F        4
 * LD             B,A           47        4
 * LD             C,A           4F        4
 * LD             D,A           57        4
 * LD             E,A           5F        4
 * LD             H,A           67        4
 * LD             L,A           6F        4
 * LD             (BC),A        02        8
 * LD             (DE),A        12        8
 * LD             (HL),A        77        8
 * LD             (nn),A        EA        16
 */

var LD_n_A = function LD_n_A(n) {
    return function (cpu) {
        cpu[n] = cpu.a;
        cpu.pc += 1;

        return 4;
    };
};

$[0x47] = ['LD B,A', LD_n_A('b')];
$[0x4f] = ['LD C,A', LD_n_A('c')];
$[0x57] = ['LD D,A', LD_n_A('d')];
$[0x5f] = ['LD E,A', LD_n_A('e')];
$[0x67] = ['LD H,A', LD_n_A('h')];
$[0x6f] = ['LD L,A', LD_n_A('l')];
$[0x7f] = ['LD A,A', LD_n_A('a')];

var LD_$n_A = function LD_$n_A(n) {
    return function (cpu, mmu) {
        mmu.writeByte(cpu[n], cpu.a);
        cpu.pc += 1;

        return 8;
    };
};

$[0x02] = ['LD (BC),A', LD_$n_A('bc')];
$[0x12] = ['LD (DE),A', LD_$n_A('de')];
$[0x77] = ['LD (HL),A', LD_$n_A('hl')];

$[0xea] = ['LD (nn),A', function (cpu, mmu) {
    mmu.writeByte(mmu.readWord(cpu.pc + 1), cpu.a);
    cpu.pc += 3;

    return 16;
}];

/**
 * LD A,(C)
 *
 * Description:
 * Put value at address $FF00 + register C into A.
 * Same as: LDA,($FF00+C)
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * LD             A,(C)         F2        8
 */

$[0xf2] = ['LD A,(C)', function (cpu, mmu) {
    cpu.a = mmu.readByte(0xff00 + cpu.c);
    cpu.pc += 1;

    return 8;
}];

/**
 * LD (C),A
 *
 * Description:
 * Put A into address $FF00 + register C.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * LD             ($FF00+C),A   E2        8
 */

$[0xe2] = ['LD (C),A', function (cpu, mmu) {
    mmu.writeByte(0xff00 + cpu.c, cpu.a);
    cpu.pc += 1;

    return 8;
}];

/**
 * LD A,(HLD)
 * LD A,(HL-)
 * LDD A,(HL)
 *
 * Description:
 * Put value at address HL into A. Decrement HL.
 * Same as: LDA,(HL) - DEC HL
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * LD             A,(HLD)       3A        8
 * LD             A,(HL-)       3A        8
 * LDD            A,(HL)        3A        8
 */

$[0x3a] = ['LD A,(HL-)', function (cpu, mmu) {
    cpu.a = mmu.readByte(cpu.hl--);
    cpu.pc += 1;

    return 8;
}];

/**
 * LD (HLD),A
 * LD (HL-),A
 * LDD (HL),A
 *
 * Description:
 * Put A into memory address HL. Decrement HL.
 * Same as: LD(HL),A - DEC HL
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * LD             (HLD),A       32        8
 * LD             (HL-),A       32        8
 * LDD            (HL),A        32        8
 */

$[0x32] = ['LD (HL-),A', function (cpu, mmu) {
    mmu.writeByte(cpu.hl--, cpu.a);
    cpu.pc += 1;

    return 8;
}];

/**
 * LD A,(HLI)
 * LD A,(HL+)
 * LDI A,(HL)
 *
 * Description:
 * Put value at address HL into A. Increment HL.
 * Same as: LDA,(HL) - INC HL
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * LD             A,(HLI)       2A        8
 * LD             A,(HL+)       2A        8
 * LDI            A,(HL)        2A        8
 */

$[0x2a] = ['LD A,(HL+)', function (cpu, mmu) {
    cpu.a = mmu.readByte(cpu.hl++);
    cpu.pc += 1;

    return 8;
}];

/**
 * LD (HLI),A
 * LD (HL+),A
 * LDI (HL),A
 *
 * Description:
 * Put A into memory address HL. Increment HL.
 * Same as: LD(HL),A - INC HL
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * LD             (HLI),A       22        8
 * LD             (HL+),A       22        8
 * LDI            (HL),A        22        8
 */

$[0x22] = ['LD (HL+),A', function (cpu, mmu) {
    mmu.writeByte(cpu.hl++, cpu.a);
    cpu.pc += 1;

    return 8;
}];

/**
 * LDH (n),A
 *
 * Description:
 * Put A into memory address $FF00+n.
 *
 * Use with:
 * n = one byte immediate value.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * LD             ($FF00+n),A   E0        12
 */

$[0xe0] = ['LDH (n),A', function (cpu, mmu) {
    var n = mmu.readByte(cpu.pc + 1);
    mmu.writeByte(0xff00 + n, cpu.a);
    cpu.pc += 2;

    return 12;
}];

/**
 * LDH A,(n)
 *
 * Description:
 * Put memory address $FF00+n into A.
 *
 * Use with:
 * n = one byte immediate value.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * LD             A,($FF00+n)   F0        12
 */

$[0xf0] = ['LDH A,(n)', function (cpu, mmu) {
    var n = mmu.readByte(cpu.pc + 1);
    cpu.a = mmu.readByte(0xff00 + n);
    cpu.pc += 2;

    return 12;
}];

// 16-Bit Loads

/**
 * LD n,nn
 *
 * Description:
 * Put value nn into n.
 *
 * Use with:
 * n = BC, DE, HL, SP
 * nn = 16 bit immediate value
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * LD             BC,nn         01        12
 * LD             DE,nn         11        12
 * LD             HL,nn         21        12
 * LD             SP,nn         31        12
 */

var LD_n_nn = function LD_n_nn(n) {
    return function (cpu, mmu) {
        cpu[n] = mmu.readWord(cpu.pc + 1);
        cpu.pc += 3;

        return 12;
    };
};

$[0x01] = ['LD BC,nn', LD_n_nn('bc')];
$[0x11] = ['LD DE,nn', LD_n_nn('de')];
$[0x21] = ['LD HL,nn', LD_n_nn('hl')];
$[0x31] = ['LD SP,nn', LD_n_nn('sp')];

/**
 * LD SP,HL
 *
 * Description:
 * Put HL into Stack Pointer (SP).
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * LD             SP,HL         F9        8
 */

$[0xf9] = ['LD SP,HL', function (cpu) {
    cpu.sp = cpu.hl;
    cpu.pc += 1;

    return 8;
}];

/**
 * LD HL,SP+n
 * LDHL SP,n
 *
 * Description
 * Put SP + n effective address into HL.
 *
 * Use with:
 * n = one byte signed immediate value.
 *
 * Flags affected:
 * Z - Reset.
 * N - Reset.
 * H - Set or reset according to operation.
 * C - Set or reset according to operation.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * LDHL           SP,n          F8        12
 */

function add_sp_n(cpu, mmu) {
    var n = mmu.readByte(cpu.pc + 1).signed();
    var r = cpu.sp + n;

    var op = cpu.sp ^ n ^ r;

    cpu.f = 0;
    if ((op & 0x10) != 0) cpu.f |= FLAG_H;
    if ((op & 0x100) != 0) cpu.f |= FLAG_C;

    return r;
}

$[0xf8] = ['LD HL,SP+n', function (cpu, mmu) {
    cpu.hl = add_sp_n(cpu, mmu);
    cpu.pc += 2;

    return 12;
}];

/**
 * LD (nn),SP
 *
 * Description:
 * Put Stack Pointer (SP) at address n.
 *
 * Use with:
 * nn = two byte immediate address.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * LD             (nn),SP       08        20
 */

$[0x08] = ['LD (nn),SP', function (cpu, mmu) {
    mmu.writeWord(mmu.readWord(cpu.pc + 1), cpu.sp);
    cpu.pc += 3;

    return 20;
}];

/**
 * PUSH nn
 *
 * Description:
 * Push register pair nn onto stack. Decrement Stack Pointer (SP) twice.
 *
 * Use with:
 * nn = AF, BC, DE, HL
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * PUSH           AF            F5        16
 * PUSH           BC            C5        16
 * PUSH           DE            D5        16
 * PUSH           HL            E5        16
 */

var PUSH_nn = function PUSH_nn(nn) {
    return function (cpu, mmu) {
        mmu.writeWord(cpu.sp -= 2, cpu[nn]);
        cpu.pc += 1;

        return 16;
    };
};

$[0xc5] = ['PUSH BC', PUSH_nn('bc')];
$[0xd5] = ['PUSH DE', PUSH_nn('de')];
$[0xe5] = ['PUSH HL', PUSH_nn('hl')];
$[0xf5] = ['PUSH AF', PUSH_nn('af')];

/**
 * POP nn
 *
 * Description:
 * Pop two bytes off stack into register pair nn. Increment Stack Pointer (SP)
 * twice.
 *
 * Use with:
 * nn = AF, BC, DE, HL
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * POP            AF            F1        12
 * POP            BC            C1        12
 * POP            DE            D1        12
 * POP            HL            E1        12
 */

var POP_nn = function POP_nn(nn) {
    return function (cpu, mmu) {
        cpu[nn] = mmu.readWord(cpu.sp);
        cpu.sp += 2;
        cpu.pc += 1;

        return 12;
    };
};

$[0xc1] = ['POP BC', POP_nn('bc')];
$[0xd1] = ['POP DE', POP_nn('de')];
$[0xe1] = ['POP HL', POP_nn('hl')];
$[0xf1] = ['POP AF', POP_nn('af')];

// 8-Bit ALU

/**
 * ADD A,n
 *
 * Description:
 * Add n to A.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL), #
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Set if carry from bit 3.
 * C - Set if carry from bit 7.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * ADD            A,A           87        4
 * ADD            A,B           80        4
 * ADD            A,C           81        4
 * ADD            A,D           82        4
 * ADD            A,E           83        4
 * ADD            A,H           84        4
 * ADD            A,L           85        4
 * ADD            A,(HL)        86        8
 * ADD            A,#           C6        8
 */

function add(cpu, n) {
    var r = cpu.a + n;

    cpu.f = 0;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;
    if (((cpu.a ^ n ^ r) & 0x10) != 0) cpu.f |= FLAG_H;
    if ((r & 0x100) != 0) cpu.f |= FLAG_C;

    return r;
}

var ADD_A_n = function ADD_A_n(n) {
    return function (cpu) {
        cpu.a = add(cpu, cpu[n]);
        cpu.pc += 1;

        return 4;
    };
};

$[0x80] = ['ADD A,B', ADD_A_n('b')];
$[0x81] = ['ADD A,C', ADD_A_n('c')];
$[0x82] = ['ADD A,D', ADD_A_n('d')];
$[0x83] = ['ADD A,E', ADD_A_n('e')];
$[0x84] = ['ADD A,H', ADD_A_n('h')];
$[0x85] = ['ADD A,L', ADD_A_n('l')];
$[0x87] = ['ADD A,A', ADD_A_n('a')];

$[0x86] = ['ADD A,(HL)', function (cpu, mmu) {
    var n = mmu.readByte(cpu.hl);
    cpu.a = add(cpu, n);
    cpu.pc += 1;

    return 8;
}];

$[0xc6] = ['ADD A,#', function (cpu, mmu) {
    var n = mmu.readByte(cpu.pc + 1);
    cpu.a = add(cpu, n);
    cpu.pc += 2;

    return 8;
}];

/**
 * ADC A,n
 *
 * Description:
 * Add n + Carry flag to A.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL), #
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Set if carry from bit 3.
 * C - Set if carry from bit 7.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * ADC            A,A           8F        4
 * ADC            A,B           88        4
 * ADC            A,C           89        4
 * ADC            A,D           8A        4
 * ADC            A,E           8B        4
 * ADC            A,H           8C        4
 * ADC            A,L           8D        4
 * ADC            A,(HL)        8E        8
 * ADC            A,#           CE        8
 */

function adc(cpu, n) {
    var cy = cpu.f >> 4 & 1;
    var r = cpu.a + n + cy;

    cpu.f = 0;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;
    if (((cpu.a ^ n ^ r) & 0x10) != 0) cpu.f |= FLAG_H;
    if ((r & 0x100) != 0) cpu.f |= FLAG_C;

    return r;
}

var ADC_A_n = function ADC_A_n(n) {
    return function (cpu) {
        cpu.a = adc(cpu, cpu[n]);
        cpu.pc += 1;

        return 4;
    };
};

$[0x88] = ['ADC A,B', ADC_A_n('b')];
$[0x89] = ['ADC A,C', ADC_A_n('c')];
$[0x8a] = ['ADC A,D', ADC_A_n('d')];
$[0x8b] = ['ADC A,E', ADC_A_n('e')];
$[0x8c] = ['ADC A,H', ADC_A_n('h')];
$[0x8d] = ['ADC A,L', ADC_A_n('l')];
$[0x8f] = ['ADC A,A', ADC_A_n('a')];

$[0x8e] = ['ADC A,(HL)', function (cpu, mmu) {
    cpu.a = adc(cpu, mmu.readByte(cpu.hl));
    cpu.pc += 1;

    return 8;
}];

$[0xce] = ['ADC A,#', function (cpu, mmu) {
    cpu.a = adc(cpu, mmu.readByte(cpu.pc + 1));
    cpu.pc += 2;

    return 8;
}];

/**
 * SUB n
 *
 * Description:
 * Subtract n from A.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL), #
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Set.
 * H - Set if no borrow from bit 4.
 * C - Set if no borrow.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * SUB            A             97        4
 * SUB            B             90        4
 * SUB            C             91        4
 * SUB            D             92        4
 * SUB            E             93        4
 * SUB            H             94        4
 * SUB            L             95        4
 * SUB            (HL)          96        8
 * SUB            #             D6        8
 */

function sub(cpu, n) {
    var r = cpu.a - n;

    cpu.f = FLAG_N;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;
    if (((cpu.a ^ n ^ r) & 0x10) != 0) cpu.f |= FLAG_H;
    if ((r & 0x100) != 0) cpu.f |= FLAG_C;

    return r;
}

var SUB_n = function SUB_n(n) {
    return function (cpu) {
        cpu.a = sub(cpu, cpu[n]);
        cpu.pc += 1;

        return 4;
    };
};

$[0x90] = ['SUB B', SUB_n('b')];
$[0x91] = ['SUB C', SUB_n('c')];
$[0x92] = ['SUB D', SUB_n('d')];
$[0x93] = ['SUB E', SUB_n('e')];
$[0x94] = ['SUB H', SUB_n('h')];
$[0x95] = ['SUB L', SUB_n('l')];
$[0x97] = ['SUB A', SUB_n('a')];

$[0x96] = ['SUB (HL)', function (cpu, mmu) {
    cpu.a = sub(cpu, mmu.readByte(cpu.hl));
    cpu.pc += 1;

    return 8;
}];

$[0xd6] = ['SUB #', function (cpu, mmu) {
    cpu.a = sub(cpu, mmu.readByte(cpu.pc + 1));
    cpu.pc += 2;

    return 8;
}];

/**
 * SBC A,n
 *
 * Description:
 * Subtract n + Carry flag from A.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL), #
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Set.
 * H - Set if no borrow from bit 4.
 * C - Set if no borrow.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * SBC            A,A           9F        4
 * SBC            A,B           98        4
 * SBC            A,C           99        4
 * SBC            A,D           9A        4
 * SBC            A,E           9B        4
 * SBC            A,H           9C        4
 * SBC            A,L           9D        4
 * SBC            A,(HL)        9E        8
 * SBC            A,#           DE        8
 */

function sbc(cpu, n) {
    var cy = cpu.f >> 4 & 1;
    var r = cpu.a - n - cy;

    cpu.f = FLAG_N;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;
    if (((cpu.a ^ n ^ r) & 0x10) != 0) cpu.f |= FLAG_H;
    if ((r & 0x100) != 0) cpu.f |= FLAG_C;

    return r;
}

var SBC_A_n = function SBC_A_n(n) {
    return function (cpu) {
        cpu.a = sbc(cpu, cpu[n]);
        cpu.pc += 1;

        return 4;
    };
};

$[0x98] = ['SBC A,B', SBC_A_n('b')];
$[0x99] = ['SBC A,C', SBC_A_n('c')];
$[0x9a] = ['SBC A,D', SBC_A_n('d')];
$[0x9b] = ['SBC A,E', SBC_A_n('e')];
$[0x9c] = ['SBC A,H', SBC_A_n('h')];
$[0x9d] = ['SBC A,L', SBC_A_n('l')];
$[0x9f] = ['SBC A,A', SBC_A_n('a')];

$[0x9e] = ['SBC A,(HL)', function (cpu, mmu) {
    cpu.a = sbc(cpu, mmu.readByte(cpu.hl));
    cpu.pc += 1;

    return 8;
}];

$[0xde] = ['SBC A,#', function (cpu, mmu) {
    cpu.a = sbc(cpu, mmu.readByte(cpu.pc + 1));
    cpu.pc += 2;

    return 8;
}];

/**
 * AND n
 *
 * Description:
 * Logically AND n with A, result in A.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL), #
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Set.
 * C - Reset.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * AND            A             A7        4
 * AND            B             A0        4
 * AND            C             A1        4
 * AND            D             A2        4
 * AND            E             A3        4
 * AND            H             A4        4
 * AND            L             A5        4
 * AND            (HL)          A6        8
 * AND            #             E6        8
 */

function and(cpu, n) {
    var r = cpu.a & n;

    cpu.f = FLAG_H;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;

    return r;
}

var AND_n = function AND_n(n) {
    return function (cpu) {
        cpu.a = and(cpu, cpu[n]);
        cpu.pc += 1;

        return 4;
    };
};

$[0xa0] = ['AND B', AND_n('b')];
$[0xa1] = ['AND C', AND_n('c')];
$[0xa2] = ['AND D', AND_n('d')];
$[0xa3] = ['AND E', AND_n('e')];
$[0xa4] = ['AND H', AND_n('h')];
$[0xa5] = ['AND L', AND_n('l')];
$[0xa7] = ['AND A', AND_n('a')];

$[0xa6] = ['AND (HL)', function (cpu, mmu) {
    cpu.a = and(cpu, mmu.readByte(cpu.hl));
    cpu.pc += 1;

    return 8;
}];

$[0xe6] = ['AND #', function (cpu, mmu) {
    cpu.a = and(cpu, mmu.readByte(cpu.pc + 1));
    cpu.pc += 2;

    return 8;
}];

/**
 * OR n
 *
 * Description:
 * Logical OR n with register A, result in A.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL), #
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Reset.
 * C - Reset.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * OR             A             B7        4
 * OR             B             B0        4
 * OR             C             B1        4
 * OR             D             B2        4
 * OR             E             B3        4
 * OR             H             B4        4
 * OR             L             B5        4
 * OR             (HL)          B6        8
 * OR             #             F6        8
 */

function or(cpu, n) {
    var r = cpu.a | n;

    cpu.f = 0;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;

    return r;
}

var OR_n = function OR_n(n) {
    return function (cpu) {
        cpu.a = or(cpu, cpu[n]);
        cpu.pc += 1;

        return 4;
    };
};

$[0xb0] = ['OR B', OR_n('b')];
$[0xb1] = ['OR C', OR_n('c')];
$[0xb2] = ['OR D', OR_n('d')];
$[0xb3] = ['OR E', OR_n('e')];
$[0xb4] = ['OR H', OR_n('h')];
$[0xb5] = ['OR L', OR_n('l')];
$[0xb7] = ['OR A', OR_n('a')];

$[0xb6] = ['OR (HL)', function (cpu, mmu) {
    cpu.a = or(cpu, mmu.readByte(cpu.hl));
    cpu.pc += 1;

    return 4;
}];

$[0xf6] = ['OR #', function (cpu, mmu) {
    cpu.a = or(cpu, mmu.readByte(cpu.pc + 1));
    cpu.pc += 2;

    return 4;
}];

/**
 * XOR n
 *
 * Description:
 * Logical exclusive OR n with register A, result in A.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL), #
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Reset.
 * C - Reset.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * XOR            A             AF        4
 * XOR            B             A8        4
 * XOR            C             A9        4
 * XOR            D             AA        4
 * XOR            E             AB        4
 * XOR            H             AC        4
 * XOR            L             AD        4
 * XOR            (HL)          AE        8
 * XOR            #             EE        8
 */

function xor(cpu, n) {
    var r = cpu.a ^ n;

    cpu.f = 0;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;

    return r;
}

var XOR_n = function XOR_n(n) {
    return function (cpu) {
        cpu.a = xor(cpu, cpu[n]);
        cpu.pc += 1;

        return 4;
    };
};

$[0xa8] = ['XOR B', XOR_n('b')];
$[0xa9] = ['XOR C', XOR_n('c')];
$[0xaa] = ['XOR D', XOR_n('d')];
$[0xab] = ['XOR E', XOR_n('e')];
$[0xac] = ['XOR H', XOR_n('h')];
$[0xad] = ['XOR L', XOR_n('l')];
$[0xaf] = ['XOR A', XOR_n('a')];

$[0xae] = ['XOR (HL)', function (cpu, mmu) {
    cpu.a = xor(cpu, mmu.readByte(cpu.hl));
    cpu.pc += 1;

    return 8;
}];

$[0xee] = ['XOR #', function (cpu, mmu) {
    cpu.a = xor(cpu, mmu.readByte(cpu.pc + 1));
    cpu.pc += 2;

    return 8;
}];

/**
 * CP n
 *
 * Description:
 * Compare A with n. This is basically an A - n subtraction instruction but the
 * results are thrown away.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL), #
 *
 * Flags affected:
 * Z - Set if result is zero. (Set if A=n.)
 * N - Set.
 * H - Set if no borrow from bit 4.
 * C - Set for no borrow. (Set if A<n.)
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * CP             A             BF        4
 * CP             B             B8        4
 * CP             C             B9        4
 * CP             D             BA        4
 * CP             E             BB        4
 * CP             H             BC        4
 * CP             L             BD        4
 * CP             (HL)          BE        8
 * CP             #             FE        8
 */

var CP_n = function CP_n(n) {
    return function (cpu) {
        sub(cpu, cpu[n]);
        cpu.pc += 1;

        return 4;
    };
};

$[0xb8] = ['CP B', CP_n('b')];
$[0xb9] = ['CP C', CP_n('c')];
$[0xba] = ['CP D', CP_n('d')];
$[0xbb] = ['CP E', CP_n('e')];
$[0xbc] = ['CP H', CP_n('h')];
$[0xbd] = ['CP L', CP_n('l')];
$[0xbf] = ['CP A', CP_n('a')];

$[0xbe] = ['CP (HL)', function (cpu, mmu) {
    sub(cpu, mmu.readByte(cpu.hl));
    cpu.pc += 1;

    return 8;
}];

$[0xfe] = ['CP #', function (cpu, mmu) {
    sub(cpu, mmu.readByte(cpu.pc + 1));
    cpu.pc += 2;

    return 8;
}];

/**
 * INC n
 *
 * Description:
 * Increment register n.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL)
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Set if carry from bit 3.
 * C - Not affected.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * INC            A             3C        4
 * INC            B             04        4
 * INC            C             0C        4
 * INC            D             14        4
 * INC            E             1C        4
 * INC            H             24        4
 * INC            L             2C        4
 * INC            (HL)          34        12
 */

function inc(cpu, n) {
    var r = n + 1;

    cpu.f &= ~0xe0;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;
    if ((n & 0xf) == 0xf) cpu.f |= FLAG_H;

    return r;
}

var INC_n = function INC_n(n) {
    return function (cpu) {
        cpu[n] = inc(cpu, cpu[n]);
        cpu.pc += 1;

        return 4;
    };
};

$[0x04] = ['INC B', INC_n('b')];
$[0x0c] = ['INC C', INC_n('c')];
$[0x14] = ['INC D', INC_n('d')];
$[0x1c] = ['INC E', INC_n('e')];
$[0x24] = ['INC H', INC_n('h')];
$[0x2c] = ['INC L', INC_n('l')];
$[0x3c] = ['INC A', INC_n('a')];

$[0x34] = ['INC (HL)', function (cpu, mmu) {
    var n = mmu.readByte(cpu.hl);
    mmu.writeByte(cpu.hl, inc(cpu, n));
    cpu.pc += 1;

    return 12;
}];

/**
 * DEC n
 *
 * Description:
 * Decrement register n.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL)
 *
 * Flags affected:
 * Z - Set if reselt is zero.
 * N - Set.
 * H - Set if no borrow from bit 4.
 * C - Not affected.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * DEC            A             3D        4
 * DEC            B             05        4
 * DEC            C             0D        4
 * DEC            D             15        4
 * DEC            E             1D        4
 * DEC            H             25        4
 * DEC            L             2D        4
 * DEC            (HL)          35        12
 */

function dec(cpu, n) {
    var r = n - 1;

    cpu.f &= ~0xe0;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;
    cpu.f |= FLAG_N;
    if ((n & 0xf) == 0) cpu.f |= FLAG_H;

    return r;
}

var DEC_n = function DEC_n(n) {
    return function (cpu) {
        cpu[n] = dec(cpu, cpu[n]);
        cpu.pc += 1;

        return 4;
    };
};

$[0x05] = ['DEC B', DEC_n('b')];
$[0x0d] = ['DEC C', DEC_n('c')];
$[0x15] = ['DEC D', DEC_n('d')];
$[0x1d] = ['DEC E', DEC_n('e')];
$[0x25] = ['DEC H', DEC_n('h')];
$[0x2d] = ['DEC L', DEC_n('l')];
$[0x3d] = ['DEC A', DEC_n('a')];

$[0x35] = ['DEC (HL)', function (cpu, mmu) {
    var n = mmu.readByte(cpu.hl);
    mmu.writeByte(cpu.hl, dec(cpu, n));
    cpu.pc += 1;

    return 12;
}];

// 16-Bit Arithmetic

/**
 * ADD HL,n
 *
 * Description:
 * Add n to HL.
 *
 * Use with:
 * n = BC, DE, HL, SP
 *
 * Flags affected:
 * Z - Not affected.
 * N - Reset.
 * H - Set if carry from bit 11.
 * C - Set if carry from bit 15.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * ADD            HL,BC         09        8
 * ADD            HL,DE         19        8
 * ADD            HL,HL         29        8
 * ADD            HL,SP         39        8
 */

var ADD_HL_n = function ADD_HL_n(n) {
    return function (cpu, mmu) {
        var r = cpu.hl + cpu[n];

        cpu.f &= ~0x70;
        if (((cpu.hl ^ cpu[n] ^ r) & 0x1000) != 0) cpu.f |= FLAG_H;
        if ((r & 0x10000) != 0) cpu.f |= FLAG_C;

        cpu.hl = r;
        cpu.pc += 1;

        return 8;
    };
};

$[0x09] = ['ADD HL,BC', ADD_HL_n('bc')];
$[0x19] = ['ADD HL,DE', ADD_HL_n('de')];
$[0x29] = ['ADD HL,HL', ADD_HL_n('hl')];
$[0x39] = ['ADD HL,SP', ADD_HL_n('sp')];

/**
 * ADD SP,n
 *
 * Description:
 * Add n to Stack Pointer (SP).
 *
 * Use with:
 * n = one byte signed immediate value (#).
 *
 * Flags affected:
 * Z - Reset.
 * N - Reset.
 * H - Set or reset according to operation.
 * C - Set or reset according to operation.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * ADD            SP,#          E8        16
 */

$[0xe8] = ['ADD SP,#', function (cpu, mmu) {
    cpu.sp = add_sp_n(cpu, mmu);
    cpu.pc += 2;

    return 16;
}];

/**
 * INC nn
 *
 * Description:
 * Increment register nn.
 *
 * Use with:
 * nn = BC, DE, HL, SP
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * INC            BC            03        8
 * INC            DE            13        8
 * INC            HL            23        8
 * INC            SP            33        8
 */

var INC_nn = function INC_nn(nn) {
    return function (cpu) {
        cpu[nn]++;
        cpu.pc += 1;

        return 8;
    };
};

$[0x03] = ['INC BC', INC_nn('bc')];
$[0x13] = ['INC DE', INC_nn('de')];
$[0x23] = ['INC HL', INC_nn('hl')];
$[0x33] = ['INC SP', INC_nn('sp')];

/**
 * DEC nn
 *
 * Description:
 * Decrement register nn.
 *
 * Use with:
 * nn = BC, DE, HL, SP
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * DEC            BC            0B        8
 * DEC            DE            1B        8
 * DEC            HL            2B        8
 * DEC            SP            3B        8
 */

var DEC_nn = function DEC_nn(nn) {
    return function (cpu) {
        cpu[nn]--;
        cpu.pc += 1;

        return 8;
    };
};

$[0x0b] = ['DEC BC', DEC_nn('bc')];
$[0x1b] = ['DEC DE', DEC_nn('de')];
$[0x2b] = ['DEC HL', DEC_nn('hl')];
$[0x3b] = ['DEC SP', DEC_nn('sp')];

// Miscellaneous

/**
 * SWAP n
 *
 * Description:
 * Swap upper & lower nibles of n.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL)
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Reset.
 * C - Reset.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * SWAP           A             CB 37     8
 * SWAP           B             CB 30     8
 * SWAP           C             CB 31     8
 * SWAP           D             CB 32     8
 * SWAP           E             CB 33     8
 * SWAP           H             CB 34     8
 * SWAP           L             CB 35     8
 * SWAP           (HL)          CB 36     16
 */

function swap(cpu, n) {
    var r = n << 4 | n >> 4;

    cpu.f = 0;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;

    return r;
}

var SWAP_n = function SWAP_n(n) {
    return function (cpu) {
        cpu[n] = swap(cpu, cpu[n]);
        cpu.pc += 2;

        return 8;
    };
};

$cb[0x30] = ['SWAP B', SWAP_n('b')];
$cb[0x31] = ['SWAP C', SWAP_n('c')];
$cb[0x32] = ['SWAP D', SWAP_n('d')];
$cb[0x33] = ['SWAP E', SWAP_n('e')];
$cb[0x34] = ['SWAP H', SWAP_n('h')];
$cb[0x35] = ['SWAP L', SWAP_n('l')];
$cb[0x37] = ['SWAP A', SWAP_n('a')];

$cb[0x36] = ['SWAP (HL)', function (cpu, mmu) {
    var n = mmu.readByte(cpu.hl);
    mmu.writeByte(cpu.hl, swap(cpu, n));
    cpu.pc += 2;

    return 16;
}];

/**
 * DAA
 *
 * Description:
 * Decimal adjust register A.
 * This instruction adjusts register A so that the correct representation of
 * Binary Coded Decimal (BCD) is obtained.
 *
 * Flags affected:
 * Z - Set if register A is zero.
 * N - Not affected.
 * H - Reset.
 * C - Set or reset according to operation
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * DAA            - / -         27        4
 */

$[0x27] = ['DAA', function (cpu) {
    var r = void 0;
    var adjust = 0;

    if (cpu.f & FLAG_H) adjust |= 0x06;
    if (cpu.f & FLAG_C) adjust |= 0x60;

    if (cpu.f & FLAG_N) r = cpu.a - adjust;else {
        if ((cpu.a & 0xf) > 0x9) adjust |= 0x06;
        if (cpu.a > 0x99) adjust |= 0x60;
        r = cpu.a + adjust;
    }

    cpu.f &= ~0xb0;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;
    if ((adjust & 0x60) != 0) cpu.f |= FLAG_C;

    cpu.a = r;
    cpu.pc += 1;

    return 4;
}];

/**
 * CPL
 *
 * Description:
 * Complement A register. (Flip all bits.)
 *
 * Flags affected:
 * Z - Not affected.
 * N - Set.
 * H - Set.
 * C - Not affected.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * CPL            - / -         2F        4
 */

$[0x2f] = ['CPL', function (cpu) {
    cpu.a ^= 0xff;
    cpu.f |= 0x60;

    cpu.pc += 1;

    return 4;
}];

/**
 * CCF
 *
 * Description:
 * Complement carry flag.
 * If C flag is set, then reset it.
 * If C flag is reset, then set it.
 *
 * Flags affected:
 * Z - Not affected.
 * N - Reset.
 * H - Reset.
 * C - Complemented.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * CFF            - / -         3F        4
 */

$[0x3f] = ['CCF', function (cpu) {
    cpu.f &= ~0x60;
    cpu.f ^= FLAG_C;

    cpu.pc += 1;

    return 4;
}];

/**
 * SCF
 *
 * Description:
 * Set Carry flag.
 *
 * Flags affected:
 * Z - Not affected.
 * N - Reset.
 * H - Reset.
 * C - Set.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * SCF            - / -         37        4
 */

$[0x37] = ['SCF', function (cpu) {
    cpu.f &= ~0x60;
    cpu.f |= FLAG_C;

    cpu.pc += 1;

    return 4;
}];

/**
 * NOP
 *
 * Description:
 * No operation.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * NOP            - / -         00        4
 */

$[0x00] = ['NOP', function (cpu) {
    cpu.pc += 1;

    return 4;
}];

/**
 * HALT
 *
 * Description:
 * Power down CPU until an interrupt occurs. Use this when ever possible to
 * reduce energy consumption.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * NOP            - / -         76        4
 */

$[0x76] = ['HALT', function (cpu) {
    cpu.pc += 1;

    return 4;
}];

/**
 * STOP
 *
 * Description:
 * Halt CPU & LCD display until button pressed.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * STOP           - / -         10 00     4
 */

$[0x10] = ['STOP', function (cpu) {
    cpu.pc += 2;

    return 4;
}];

/**
 * DI
 *
 * Description:
 * This instruction disables interrupts but not immediately. Interrupts
 * instruction after DI is executed.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * DI             - / -         F3        4
 */

$[0xf3] = ['DI', function (cpu) {
    cpu.ime = false;
    cpu.pc += 1;

    return 4;
}];

/**
 * EI
 *
 * Description:
 * Enable interrupts. This intruction enables interrupts but not immediately.
 * Interrupts are enabled after instruction after EI is executed.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * EI             - / -         FB        4
 */

$[0xfb] = ['EI', function (cpu) {
    cpu.ime = true;
    cpu.pc += 1;

    return 4;
}];

// Rotates & Shifts

/**
 * RLCA
 *
 * Description:
 * Rotate A left. Old bit 7 to Carry flag.
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Reset.
 * C - Contains old bit 7 data.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * RLCA           - / -         07        4
 */

$[0x07] = ['RLCA', function (cpu) {
    var cy = cpu.a >> 7;

    cpu.f = 0;
    if (cy != 0) cpu.f |= FLAG_C;

    cpu.a = cpu.a << 1 | cy;
    cpu.pc += 1;

    return 4;
}];

/**
 * RLA
 *
 * Description:
 * Rotate A left through Carry flag.
 *
 * Flags affected:
 * Z - Set if result is zero
 * N - Reset.
 * H - Reset.
 * C - Contains old bit 7 data.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * RLA            - / -          17        4
 */

$[0x17] = ['RLA', function (cpu) {
    var newcarry = cpu.a >> 7;
    var oldcarry = cpu.f >> 4 & 1;

    cpu.f = 0;
    if (newcarry != 0) cpu.f |= FLAG_C;

    cpu.a = cpu.a << 1 | oldcarry;
    cpu.pc += 1;

    return 4;
}];

/**
 * RRCA
 *
 * Description:
 * Rotate A right. Old bit 0 to Carry flag.
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Reset.
 * C - Contains old bit 0 data.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * RRCA           - / -         0F        4
 */

$[0x0f] = ['RRCA', function (cpu) {
    var cy = cpu.a & 1;

    cpu.f = 0;
    if (cy != 0) cpu.f |= FLAG_C;

    cpu.a = cpu.a >> 1 | cy << 7;
    cpu.pc += 1;

    return 4;
}];

/**
 * RRA
 *
 * Description:
 * Rotate A right through Carry flag.
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Reset.
 * C - Contains old bit 0 data.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * RRA            - / -         1F        4
 */

$[0x1f] = ['RRA', function (cpu) {
    var newcarry = cpu.a & 1;
    var oldcarry = cpu.f >> 4 & 1;

    cpu.f = 0;
    if (newcarry != 0) cpu.f |= FLAG_C;

    cpu.a = cpu.a >> 1 | oldcarry << 7;
    cpu.pc += 1;

    return 4;
}];

/**
 * RLC n
 *
 * Description
 * Rotate n left. Old bit 7 to Carry flag.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL)
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Reset.
 * C - Contains old bit 7 data.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * RLC            A             CB 07     8
 * RLC            B             CB 00     8
 * RLC            C             CB 01     8
 * RLC            D             CB 02     8
 * RLC            E             CB 03     8
 * RLC            H             CB 04     8
 * RLC            L             CB 05     8
 * RLC            (HL)          CB 06     16
 */

function rlc(cpu, n) {
    var r = n << 1 | n >> 7;

    cpu.f = 0;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;
    if ((n & 0x80) != 0) cpu.f |= FLAG_C;

    return r;
}

var RLC_n = function RLC_n(n) {
    return function (cpu) {
        cpu[n] = rlc(cpu, cpu[n]);
        cpu.pc += 2;

        return 8;
    };
};

$cb[0x00] = ['RLC B', RLC_n('b')];
$cb[0x01] = ['RLC C', RLC_n('c')];
$cb[0x02] = ['RLC D', RLC_n('d')];
$cb[0x03] = ['RLC E', RLC_n('e')];
$cb[0x04] = ['RLC H', RLC_n('h')];
$cb[0x05] = ['RLC L', RLC_n('l')];
$cb[0x07] = ['RLC A', RLC_n('a')];

$cb[0x06] = ['RLC (HL)', function (cpu, mmu) {
    var n = mmu.readByte(cpu.hl);
    mmu.writeByte(cpu.hl, rlc(cpu, n));
    cpu.pc += 2;

    return 16;
}];

/**
 * RL n
 *
 * Description:
 * Rotate n left through Carry flag.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL)
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Reset.
 * C - Contains old bit 7 data.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * RL             A             CB 17     8
 * RL             B             CB 10     8
 * RL             C             CB 11     8
 * RL             D             CB 12     8
 * RL             E             CB 13     8
 * RL             H             CB 14     8
 * RL             L             CB 15     8
 * RL             (HL)          CB 16     16
 */

function rl(cpu, n) {
    var cy = cpu.f >> 4 & 1;
    var r = n << 1 | cy;

    cpu.f = 0;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;
    if ((n & 0x80) != 0) cpu.f |= FLAG_C;

    return r;
}

var RL_n = function RL_n(n) {
    return function (cpu) {
        cpu[n] = rl(cpu, cpu[n]);
        cpu.pc += 2;

        return 8;
    };
};

$cb[0x10] = ['RL B', RL_n('b')];
$cb[0x11] = ['RL C', RL_n('c')];
$cb[0x12] = ['RL D', RL_n('d')];
$cb[0x13] = ['RL E', RL_n('e')];
$cb[0x14] = ['RL H', RL_n('h')];
$cb[0x15] = ['RL L', RL_n('l')];
$cb[0x17] = ['RL A', RL_n('a')];

$cb[0x16] = ['RL (HL)', function (cpu, mmu) {
    var n = mmu.readByte(cpu.hl);
    mmu.writeByte(cpu.hl, rl(cpu, n));
    cpu.pc += 2;

    return 16;
}];

/**
 * RRC n
 *
 * Description:
 * Rotate n right. Old bit 0 to Carry flag.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL)
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Reset.
 * C - Contains old bit 0 data.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * RRC            A             CB 0F     8
 * RRC            B             CB 08     8
 * RRC            C             CB 09     8
 * RRC            D             CB 0A     8
 * RRC            E             CB 0B     8
 * RRC            H             CB 0C     8
 * RRC            L             CB 0D     8
 * RRC            (HL)          CB 0E     16
 */

function rrc(cpu, n) {
    var r = n >> 1 | n << 7;

    cpu.f = 0;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;
    if ((n & 1) != 0) cpu.f |= FLAG_C;

    return r;
}

var RRC_n = function RRC_n(n) {
    return function (cpu) {
        cpu[n] = rrc(cpu, cpu[n]);
        cpu.pc += 2;

        return 8;
    };
};

$cb[0x08] = ['RRC B', RRC_n('b')];
$cb[0x09] = ['RRC C', RRC_n('c')];
$cb[0x0a] = ['RRC D', RRC_n('d')];
$cb[0x0b] = ['RRC E', RRC_n('e')];
$cb[0x0c] = ['RRC H', RRC_n('h')];
$cb[0x0d] = ['RRC L', RRC_n('l')];
$cb[0x0f] = ['RRC A', RRC_n('a')];

$cb[0x0e] = ['RRC (HL)', function (cpu, mmu) {
    var n = mmu.readByte(cpu.hl);
    mmu.writeByte(cpu.hl, rrc(cpu, n));
    cpu.pc += 2;

    return 16;
}];

/**
 * RR n
 *
 * Description:
 * Rotate n right through Carry flag.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL)
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Reset.
 * C - Contains old bit 0 data.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * RR             A             CB 1F     8
 * RR             B             CB 18     8
 * RR             C             CB 19     8
 * RR             D             CB 1A     8
 * RR             E             CB 1B     8
 * RR             H             CB 1C     8
 * RR             L             CB 1D     8
 * RR             (HL)          CB 1E     16
 */

function rr(cpu, n) {
    var cy = cpu.f >> 4 & 1;
    var r = cy << 7 | n >> 1;

    cpu.f = 0;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;
    if ((n & 1) != 0) cpu.f |= FLAG_C;

    return r;
}

var RR_n = function RR_n(n) {
    return function (cpu) {
        cpu[n] = rr(cpu, cpu[n]);
        cpu.pc += 2;

        return 8;
    };
};

$cb[0x18] = ['RR B', RR_n('b')];
$cb[0x19] = ['RR C', RR_n('c')];
$cb[0x1a] = ['RR D', RR_n('d')];
$cb[0x1b] = ['RR E', RR_n('e')];
$cb[0x1c] = ['RR H', RR_n('h')];
$cb[0x1d] = ['RR L', RR_n('l')];
$cb[0x1f] = ['RR A', RR_n('a')];

$cb[0x1e] = ['RR (HL)', function (cpu, mmu) {
    var n = mmu.readByte(cpu.hl);
    mmu.writeByte(cpu.hl, rr(cpu, n));
    cpu.pc += 2;

    return 16;
}];

/**
 * SLA n
 *
 * Description:
 * Shift n left into Carry. LSB of n set to 0.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL)
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Reset.
 * C - Contains old bit 7 data.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * SLA            A             CB 27     8
 * SLA            B             CB 20     8
 * SLA            C             CB 21     8
 * SLA            D             CB 22     8
 * SLA            E             CB 23     8
 * SLA            H             CB 24     8
 * SLA            L             CB 25     8
 * SLA            (HL)          CB 26     16
 */

function sla(cpu, n) {
    var r = n << 1;

    cpu.f = 0;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;
    if ((n & 0x80) != 0) cpu.f |= FLAG_C;

    return r;
}

var SLA_n = function SLA_n(n) {
    return function (cpu) {
        cpu[n] = sla(cpu, cpu[n]);
        cpu.pc += 2;

        return 8;
    };
};

$cb[0x20] = ['SLA B', SLA_n('b')];
$cb[0x21] = ['SLA C', SLA_n('c')];
$cb[0x22] = ['SLA D', SLA_n('d')];
$cb[0x23] = ['SLA E', SLA_n('e')];
$cb[0x24] = ['SLA H', SLA_n('h')];
$cb[0x25] = ['SLA L', SLA_n('l')];
$cb[0x27] = ['SLA A', SLA_n('a')];

$cb[0x26] = ['SLA (HL)', function (cpu, mmu) {
    var n = mmu.readByte(cpu.hl);
    mmu.writeByte(cpu.hl, sla(cpu, n));
    cpu.pc += 2;

    return 16;
}];

/**
 * SRA n
 *
 * Description:
 * Shift n right into Carry. MSB doesn't change.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL)
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Reset.
 * C - Contains old bit 0 data.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * SRA            A             CB 2F     8
 * SRA            B             CB 28     8
 * SRA            C             CB 29     8
 * SRA            D             CB 2A     8
 * SRA            E             CB 2B     8
 * SRA            H             CB 2C     8
 * SRA            L             CB 2D     8
 * SRA            (HL)          CB 2E     16
 */

function sra(cpu, n) {
    var r = n & 0x80 | n >> 1;

    cpu.f = 0;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;
    if ((n & 1) != 0) cpu.f |= FLAG_C;

    return r;
}

var SRA_n = function SRA_n(n) {
    return function (cpu) {
        cpu[n] = sra(cpu, cpu[n]);
        cpu.pc += 2;

        return 8;
    };
};

$cb[0x28] = ['SRA B', SRA_n('b')];
$cb[0x29] = ['SRA C', SRA_n('c')];
$cb[0x2a] = ['SRA D', SRA_n('d')];
$cb[0x2b] = ['SRA E', SRA_n('e')];
$cb[0x2c] = ['SRA H', SRA_n('h')];
$cb[0x2d] = ['SRA L', SRA_n('l')];
$cb[0x2f] = ['SRA A', SRA_n('a')];

$cb[0x2e] = ['SRA (HL)', function (cpu, mmu) {
    var n = mmu.readByte(cpu.hl);
    mmu.writeByte(cpu.hl, sra(cpu, n));
    cpu.pc += 2;

    return 16;
}];

/**
 * SRL n
 *
 * Description
 * Shift n right into Carry. MSB set to 0.
 *
 * Use with:
 * n = A, B, C, D, E, H, L, (HL)
 *
 * Flags affected:
 * Z - Set if result is zero.
 * N - Reset.
 * H - Reset.
 * C - Contains old bit 0 data.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * SRL            A             CB 3F     8
 * SRL            B             CB 38     8
 * SRL            C             CB 39     8
 * SRL            D             CB 3A     8
 * SRL            E             CB 3B     8
 * SRL            H             CB 3C     8
 * SRL            L             CB 3D     8
 * SRL            (HL)          CB 3E     16
 */

function srl(cpu, n) {
    var r = n >> 1;

    cpu.f = 0;
    if ((r & 0xff) == 0) cpu.f |= FLAG_Z;
    if ((n & 1) != 0) cpu.f |= FLAG_C;

    return r;
}

var SRL_n = function SRL_n(n) {
    return function (cpu) {
        cpu[n] = srl(cpu, cpu[n]);
        cpu.pc += 2;

        return 8;
    };
};

$cb[0x38] = ['SRL B', SRL_n('b')];
$cb[0x39] = ['SRL C', SRL_n('c')];
$cb[0x3a] = ['SRL D', SRL_n('d')];
$cb[0x3b] = ['SRL E', SRL_n('e')];
$cb[0x3c] = ['SRL H', SRL_n('h')];
$cb[0x3d] = ['SRL L', SRL_n('l')];
$cb[0x3f] = ['SRL A', SRL_n('a')];

$cb[0x3e] = ['SRL (HL)', function (cpu, mmu) {
    var n = mmu.readByte(cpu.hl);
    mmu.writeByte(cpu.hl, srl(cpu, n));
    cpu.pc += 2;

    return 16;
}];

// Bit Opcodes

/**
 * BIT b,r
 *
 * Description:
 * Test bit b in register r.
 *
 * Use with:
 * b = 0 - 7, r = A, B, C, D, E, H, L, (HL)
 *
 * Flags affected:
 * Z - Set if bit b of register r is 0.
 * N - Reset.
 * H - Set.
 * C - Not affected.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * BIT            b,A           CB 47     8
 * BIT            b,B           CB 40     8
 * BIT            b,C           CB 41     8
 * BIT            b,D           CB 42     8
 * BIT            b,E           CB 43     8
 * BIT            b,H           CB 44     8
 * BIT            b,L           CB 45     8
 * BIT            b,(HL)        CB 46     16
 */

function bit(cpu, b, n) {
    var r = n & 1 << b;

    cpu.f &= ~0xe0;
    if (r == 0) cpu.f |= FLAG_Z;
    cpu.f |= FLAG_H;

    return r;
}

var BIT_b_r = function BIT_b_r(b, r) {
    return function (cpu) {
        bit(cpu, b, cpu[r]);
        cpu.pc += 2;

        return 8;
    };
};

$cb[0x40] = ['BIT 0,B', BIT_b_r(0, 'b')];
$cb[0x41] = ['BIT 0,C', BIT_b_r(0, 'c')];
$cb[0x42] = ['BIT 0,D', BIT_b_r(0, 'd')];
$cb[0x43] = ['BIT 0,E', BIT_b_r(0, 'e')];
$cb[0x44] = ['BIT 0,H', BIT_b_r(0, 'h')];
$cb[0x45] = ['BIT 0,L', BIT_b_r(0, 'l')];
$cb[0x47] = ['BIT 0,A', BIT_b_r(0, 'a')];

$cb[0x48] = ['BIT 1,B', BIT_b_r(1, 'b')];
$cb[0x49] = ['BIT 1,C', BIT_b_r(1, 'c')];
$cb[0x4a] = ['BIT 1,D', BIT_b_r(1, 'd')];
$cb[0x4b] = ['BIT 1,E', BIT_b_r(1, 'e')];
$cb[0x4c] = ['BIT 1,H', BIT_b_r(1, 'h')];
$cb[0x4d] = ['BIT 1,L', BIT_b_r(1, 'l')];
$cb[0x4f] = ['BIT 1,A', BIT_b_r(1, 'a')];

$cb[0x50] = ['BIT 2,B', BIT_b_r(2, 'b')];
$cb[0x51] = ['BIT 2,C', BIT_b_r(2, 'c')];
$cb[0x52] = ['BIT 2,D', BIT_b_r(2, 'd')];
$cb[0x53] = ['BIT 2,E', BIT_b_r(2, 'e')];
$cb[0x54] = ['BIT 2,H', BIT_b_r(2, 'h')];
$cb[0x55] = ['BIT 2,L', BIT_b_r(2, 'l')];
$cb[0x57] = ['BIT 2,A', BIT_b_r(2, 'a')];

$cb[0x58] = ['BIT 3,B', BIT_b_r(3, 'b')];
$cb[0x59] = ['BIT 3,C', BIT_b_r(3, 'c')];
$cb[0x5a] = ['BIT 3,D', BIT_b_r(3, 'd')];
$cb[0x5b] = ['BIT 3,E', BIT_b_r(3, 'e')];
$cb[0x5c] = ['BIT 3,H', BIT_b_r(3, 'h')];
$cb[0x5d] = ['BIT 3,L', BIT_b_r(3, 'l')];
$cb[0x5f] = ['BIT 3,A', BIT_b_r(3, 'a')];

$cb[0x60] = ['BIT 4,B', BIT_b_r(4, 'b')];
$cb[0x61] = ['BIT 4,C', BIT_b_r(4, 'c')];
$cb[0x62] = ['BIT 4,D', BIT_b_r(4, 'd')];
$cb[0x63] = ['BIT 4,E', BIT_b_r(4, 'e')];
$cb[0x64] = ['BIT 4,H', BIT_b_r(4, 'h')];
$cb[0x65] = ['BIT 4,L', BIT_b_r(4, 'l')];
$cb[0x67] = ['BIT 4,A', BIT_b_r(4, 'a')];

$cb[0x68] = ['BIT 5,B', BIT_b_r(5, 'b')];
$cb[0x69] = ['BIT 5,C', BIT_b_r(5, 'c')];
$cb[0x6a] = ['BIT 5,D', BIT_b_r(5, 'd')];
$cb[0x6b] = ['BIT 5,E', BIT_b_r(5, 'e')];
$cb[0x6c] = ['BIT 5,H', BIT_b_r(5, 'h')];
$cb[0x6d] = ['BIT 5,L', BIT_b_r(5, 'l')];
$cb[0x6f] = ['BIT 5,A', BIT_b_r(5, 'a')];

$cb[0x70] = ['BIT 6,B', BIT_b_r(6, 'b')];
$cb[0x71] = ['BIT 6,C', BIT_b_r(6, 'c')];
$cb[0x72] = ['BIT 6,D', BIT_b_r(6, 'd')];
$cb[0x73] = ['BIT 6,E', BIT_b_r(6, 'e')];
$cb[0x74] = ['BIT 6,H', BIT_b_r(6, 'h')];
$cb[0x75] = ['BIT 6,L', BIT_b_r(6, 'l')];
$cb[0x77] = ['BIT 6,A', BIT_b_r(6, 'a')];

$cb[0x78] = ['BIT 7,B', BIT_b_r(7, 'b')];
$cb[0x79] = ['BIT 7,C', BIT_b_r(7, 'c')];
$cb[0x7a] = ['BIT 7,D', BIT_b_r(7, 'd')];
$cb[0x7b] = ['BIT 7,E', BIT_b_r(7, 'e')];
$cb[0x7c] = ['BIT 7,H', BIT_b_r(7, 'h')];
$cb[0x7d] = ['BIT 7,L', BIT_b_r(7, 'l')];
$cb[0x7f] = ['BIT 7,A', BIT_b_r(7, 'a')];

var BIT_b_$HL = function BIT_b_$HL(b) {
    return function (cpu, mmu) {
        bit(cpu, b, mmu.readByte(cpu.hl));
        cpu.pc += 2;

        return 16;
    };
};

$cb[0x46] = ['BIT 0,(HL)', BIT_b_$HL(0)];
$cb[0x4e] = ['BIT 1,(HL)', BIT_b_$HL(1)];
$cb[0x56] = ['BIT 2,(HL)', BIT_b_$HL(2)];
$cb[0x5e] = ['BIT 3,(HL)', BIT_b_$HL(3)];
$cb[0x66] = ['BIT 4,(HL)', BIT_b_$HL(4)];
$cb[0x6e] = ['BIT 5,(HL)', BIT_b_$HL(5)];
$cb[0x76] = ['BIT 6,(HL)', BIT_b_$HL(6)];
$cb[0x7e] = ['BIT 7,(HL)', BIT_b_$HL(7)];

/**
 * SET b,r
 *
 * Description:
 * Set bit b in register r.
 *
 * Use with:
 * b = 0 - 7, r = A, B, C, D, E, H, L, (HL)
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * SET            b,A           CB C7     8
 * SET            b,B           CB C0     8
 * SET            b,C           CB C1     8
 * SET            b,D           CB C2     8
 * SET            b,E           CB C3     8
 * SET            b,H           CB C4     8
 * SET            b,L           CB C5     8
 * SET            b,(HL)        CB C6     16
 */

var SET_b_r = function SET_b_r(b, r) {
    return function (cpu) {
        cpu[r] |= 1 << b;
        cpu.pc += 2;

        return 8;
    };
};

$cb[0xc0] = ['SET 0,B', SET_b_r(0, 'b')];
$cb[0xc1] = ['SET 0,C', SET_b_r(0, 'c')];
$cb[0xc2] = ['SET 0,D', SET_b_r(0, 'd')];
$cb[0xc3] = ['SET 0,E', SET_b_r(0, 'e')];
$cb[0xc4] = ['SET 0,H', SET_b_r(0, 'h')];
$cb[0xc5] = ['SET 0,L', SET_b_r(0, 'l')];
$cb[0xc7] = ['SET 0,A', SET_b_r(0, 'a')];

$cb[0xc8] = ['SET 1,B', SET_b_r(1, 'b')];
$cb[0xc9] = ['SET 1,C', SET_b_r(1, 'c')];
$cb[0xca] = ['SET 1,D', SET_b_r(1, 'd')];
$cb[0xcb] = ['SET 1,E', SET_b_r(1, 'e')];
$cb[0xcc] = ['SET 1,H', SET_b_r(1, 'h')];
$cb[0xcd] = ['SET 1,L', SET_b_r(1, 'l')];
$cb[0xcf] = ['SET 1,A', SET_b_r(1, 'a')];

$cb[0xd0] = ['SET 2,B', SET_b_r(2, 'b')];
$cb[0xd1] = ['SET 2,C', SET_b_r(2, 'c')];
$cb[0xd2] = ['SET 2,D', SET_b_r(2, 'd')];
$cb[0xd3] = ['SET 2,E', SET_b_r(2, 'e')];
$cb[0xd4] = ['SET 2,H', SET_b_r(2, 'h')];
$cb[0xd5] = ['SET 2,L', SET_b_r(2, 'l')];
$cb[0xd7] = ['SET 2,A', SET_b_r(2, 'a')];

$cb[0xd8] = ['SET 3,B', SET_b_r(3, 'b')];
$cb[0xd9] = ['SET 3,C', SET_b_r(3, 'c')];
$cb[0xda] = ['SET 3,D', SET_b_r(3, 'd')];
$cb[0xdb] = ['SET 3,E', SET_b_r(3, 'e')];
$cb[0xdc] = ['SET 3,H', SET_b_r(3, 'h')];
$cb[0xdd] = ['SET 3,L', SET_b_r(3, 'l')];
$cb[0xdf] = ['SET 3,A', SET_b_r(3, 'a')];

$cb[0xe0] = ['SET 4,B', SET_b_r(4, 'b')];
$cb[0xe1] = ['SET 4,C', SET_b_r(4, 'c')];
$cb[0xe2] = ['SET 4,D', SET_b_r(4, 'd')];
$cb[0xe3] = ['SET 4,E', SET_b_r(4, 'e')];
$cb[0xe4] = ['SET 4,H', SET_b_r(4, 'h')];
$cb[0xe5] = ['SET 4,L', SET_b_r(4, 'l')];
$cb[0xe7] = ['SET 4,A', SET_b_r(4, 'a')];

$cb[0xe8] = ['SET 5,B', SET_b_r(5, 'b')];
$cb[0xe9] = ['SET 5,C', SET_b_r(5, 'c')];
$cb[0xea] = ['SET 5,D', SET_b_r(5, 'd')];
$cb[0xeb] = ['SET 5,E', SET_b_r(5, 'e')];
$cb[0xec] = ['SET 5,H', SET_b_r(5, 'h')];
$cb[0xed] = ['SET 5,L', SET_b_r(5, 'l')];
$cb[0xef] = ['SET 5,A', SET_b_r(5, 'a')];

$cb[0xf0] = ['SET 6,B', SET_b_r(6, 'b')];
$cb[0xf1] = ['SET 6,C', SET_b_r(6, 'c')];
$cb[0xf2] = ['SET 6,D', SET_b_r(6, 'd')];
$cb[0xf3] = ['SET 6,E', SET_b_r(6, 'e')];
$cb[0xf4] = ['SET 6,H', SET_b_r(6, 'h')];
$cb[0xf5] = ['SET 6,L', SET_b_r(6, 'l')];
$cb[0xf7] = ['SET 6,A', SET_b_r(6, 'a')];

$cb[0xf8] = ['SET 7,B', SET_b_r(7, 'b')];
$cb[0xf9] = ['SET 7,C', SET_b_r(7, 'c')];
$cb[0xfa] = ['SET 7,D', SET_b_r(7, 'd')];
$cb[0xfb] = ['SET 7,E', SET_b_r(7, 'e')];
$cb[0xfc] = ['SET 7,H', SET_b_r(7, 'h')];
$cb[0xfd] = ['SET 7,L', SET_b_r(7, 'l')];
$cb[0xff] = ['SET 7,A', SET_b_r(7, 'a')];

var SET_b_$HL = function SET_b_$HL(b) {
    return function (cpu, mmu) {
        mmu.writeByte(cpu.hl, mmu.readByte(cpu.hl) | 1 << b);
        cpu.pc += 2;

        return 16;
    };
};

$cb[0xc6] = ['SET 0,(HL)', SET_b_$HL(0)];
$cb[0xce] = ['SET 1,(HL)', SET_b_$HL(1)];
$cb[0xd6] = ['SET 2,(HL)', SET_b_$HL(2)];
$cb[0xde] = ['SET 3,(HL)', SET_b_$HL(3)];
$cb[0xe6] = ['SET 4,(HL)', SET_b_$HL(4)];
$cb[0xee] = ['SET 5,(HL)', SET_b_$HL(5)];
$cb[0xf6] = ['SET 6,(HL)', SET_b_$HL(6)];
$cb[0xfe] = ['SET 7,(HL)', SET_b_$HL(7)];

/**
 * RES b,r
 *
 * Description:
 * Reset bit b in register r.
 *
 * Use with:
 * b = 0 - 7, r = A, B, C, D, E, H, L, (HL)
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * RES            b,A           CB 87     8
 * RES            b,B           CB 80     8
 * RES            b,C           CB 81     8
 * RES            b,D           CB 82     8
 * RES            b,E           CB 83     8
 * RES            b,H           CB 84     8
 * RES            b,L           CB 85     8
 * RES            b,(HL)        CB 86     16
 */

var RES_b_r = function RES_b_r(b, r) {
    return function (cpu) {
        cpu[r] &= ~(1 << b);
        cpu.pc += 2;

        return 8;
    };
};

$cb[0x80] = ['RES 0,B', RES_b_r(0, 'b')];
$cb[0x81] = ['RES 0,C', RES_b_r(0, 'c')];
$cb[0x82] = ['RES 0,D', RES_b_r(0, 'd')];
$cb[0x83] = ['RES 0,E', RES_b_r(0, 'e')];
$cb[0x84] = ['RES 0,H', RES_b_r(0, 'h')];
$cb[0x85] = ['RES 0,L', RES_b_r(0, 'l')];
$cb[0x87] = ['RES 0,A', RES_b_r(0, 'a')];

$cb[0x88] = ['RES 1,B', RES_b_r(1, 'b')];
$cb[0x89] = ['RES 1,C', RES_b_r(1, 'c')];
$cb[0x8a] = ['RES 1,D', RES_b_r(1, 'd')];
$cb[0x8b] = ['RES 1,E', RES_b_r(1, 'e')];
$cb[0x8c] = ['RES 1,H', RES_b_r(1, 'h')];
$cb[0x8d] = ['RES 1,L', RES_b_r(1, 'l')];
$cb[0x8f] = ['RES 1,A', RES_b_r(1, 'a')];

$cb[0x90] = ['RES 2,B', RES_b_r(2, 'b')];
$cb[0x91] = ['RES 2,C', RES_b_r(2, 'c')];
$cb[0x92] = ['RES 2,D', RES_b_r(2, 'd')];
$cb[0x93] = ['RES 2,E', RES_b_r(2, 'e')];
$cb[0x94] = ['RES 2,H', RES_b_r(2, 'h')];
$cb[0x95] = ['RES 2,L', RES_b_r(2, 'l')];
$cb[0x97] = ['RES 2,A', RES_b_r(2, 'a')];

$cb[0x98] = ['RES 3,B', RES_b_r(3, 'b')];
$cb[0x99] = ['RES 3,C', RES_b_r(3, 'c')];
$cb[0x9a] = ['RES 3,D', RES_b_r(3, 'd')];
$cb[0x9b] = ['RES 3,E', RES_b_r(3, 'e')];
$cb[0x9c] = ['RES 3,H', RES_b_r(3, 'h')];
$cb[0x9d] = ['RES 3,L', RES_b_r(3, 'l')];
$cb[0x9f] = ['RES 3,A', RES_b_r(3, 'a')];

$cb[0xa0] = ['RES 4,B', RES_b_r(4, 'b')];
$cb[0xa1] = ['RES 4,C', RES_b_r(4, 'c')];
$cb[0xa2] = ['RES 4,D', RES_b_r(4, 'd')];
$cb[0xa3] = ['RES 4,E', RES_b_r(4, 'e')];
$cb[0xa4] = ['RES 4,H', RES_b_r(4, 'h')];
$cb[0xa5] = ['RES 4,L', RES_b_r(4, 'l')];
$cb[0xa7] = ['RES 4,A', RES_b_r(4, 'a')];

$cb[0xa8] = ['RES 5,B', RES_b_r(5, 'b')];
$cb[0xa9] = ['RES 5,C', RES_b_r(5, 'c')];
$cb[0xaa] = ['RES 5,D', RES_b_r(5, 'd')];
$cb[0xab] = ['RES 5,E', RES_b_r(5, 'e')];
$cb[0xac] = ['RES 5,H', RES_b_r(5, 'h')];
$cb[0xad] = ['RES 5,L', RES_b_r(5, 'l')];
$cb[0xaf] = ['RES 5,A', RES_b_r(5, 'a')];

$cb[0xb0] = ['RES 6,B', RES_b_r(6, 'b')];
$cb[0xb1] = ['RES 6,C', RES_b_r(6, 'c')];
$cb[0xb2] = ['RES 6,D', RES_b_r(6, 'd')];
$cb[0xb3] = ['RES 6,E', RES_b_r(6, 'e')];
$cb[0xb4] = ['RES 6,H', RES_b_r(6, 'h')];
$cb[0xb5] = ['RES 6,L', RES_b_r(6, 'l')];
$cb[0xb7] = ['RES 6,A', RES_b_r(6, 'a')];

$cb[0xb8] = ['RES 7,B', RES_b_r(7, 'b')];
$cb[0xb9] = ['RES 7,C', RES_b_r(7, 'c')];
$cb[0xba] = ['RES 7,D', RES_b_r(7, 'd')];
$cb[0xbb] = ['RES 7,E', RES_b_r(7, 'e')];
$cb[0xbc] = ['RES 7,H', RES_b_r(7, 'h')];
$cb[0xbd] = ['RES 7,L', RES_b_r(7, 'l')];
$cb[0xbf] = ['RES 7,A', RES_b_r(7, 'a')];

var RES_b_$HL = function RES_b_$HL(b) {
    return function (cpu, mmu) {
        mmu.writeByte(cpu.hl, mmu.readByte(cpu.hl) & ~(1 << b));
        cpu.pc += 2;

        return 16;
    };
};

$cb[0x86] = ['RES 0,(HL)', RES_b_$HL(0)];
$cb[0x8e] = ['RES 1,(HL)', RES_b_$HL(1)];
$cb[0x96] = ['RES 2,(HL)', RES_b_$HL(2)];
$cb[0x9e] = ['RES 3,(HL)', RES_b_$HL(3)];
$cb[0xa6] = ['RES 4,(HL)', RES_b_$HL(4)];
$cb[0xae] = ['RES 5,(HL)', RES_b_$HL(5)];
$cb[0xb6] = ['RES 6,(HL)', RES_b_$HL(6)];
$cb[0xbe] = ['RES 7,(HL)', RES_b_$HL(7)];

// Jumps

/**
 * JP nn
 *
 * Description:
 * Jump to address nn.
 *
 * Use with:
 * nn = two byte immediate value. (LS byte first.)
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * JP             nn            C3        12
 */

$[0xc3] = ['JP nn', function (cpu, mmu) {
    cpu.pc = mmu.readWord(cpu.pc + 1);

    return 16;
}];

/**
 * JP cc,nn
 *
 * Description:
 * Jump to address n if following condition is true:
 * cc = NZ, Jump if Z flag is reset.
 * cc = Z, Jump if Z flag is set.
 * cc = NC, Jump if C flag is reset.
 * cc = C, Jump if C flag is set.
 *
 * Use with:
 * nn = two byte immediate value. (LS byte first.)
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * JP             NZ,nn         C2        12
 * JP             Z,nn          CA        12
 * JP             NC,nn         D2        12
 * JP             C,nn          DA        12
 */

var JP_cc_nn = function JP_cc_nn(cpu, mmu, cc) {
    if (cc) {
        cpu.pc = mmu.readWord(cpu.pc + 1);
        return 16;
    }
    cpu.pc += 3;

    return 12;
};

$[0xc2] = ['JP NZ,nn', function (cpu, mmu) {
    return JP_cc_nn(cpu, mmu, !(cpu.f & FLAG_Z));
}];
$[0xd2] = ['JP NC,nn', function (cpu, mmu) {
    return JP_cc_nn(cpu, mmu, !(cpu.f & FLAG_C));
}];

$[0xca] = ['JP Z,nn', function (cpu, mmu) {
    return JP_cc_nn(cpu, mmu, cpu.f & FLAG_Z);
}];
$[0xda] = ['JP C,nn', function (cpu, mmu) {
    return JP_cc_nn(cpu, mmu, cpu.f & FLAG_C);
}];

/**
 * JP (HL)
 *
 * Description:
 * Jump to address contained in HL.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * JP             (HL)          E9        4
 */

$[0xe9] = ['JP (HL)', function (cpu) {
    cpu.pc = cpu.hl;

    return 4;
}];

/**
 * JR n
 *
 * Description:
 * Add n to current address and jump to it.
 *
 * Use with:
 * n = one byte signed immediate value
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * JR             n             18        8
 */

$[0x18] = ['JR n', function (cpu, mmu) {
    cpu.pc += 2 + mmu.readByte(cpu.pc + 1).signed();

    return 12;
}];

/**
 * JR cc,n
 *
 * Description:
 * If following condition is true then add n address and jump to it:
 *
 * Use with:
 * n = one byte signed immediate value
 * cc = NZ, Jump if Z flag is reset.
 * cc = Z, Jump if Z flag is set.
 * cc = NC, Jump if C flag is reset.
 * cc = C, Jump if C flag is set.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * JR             NZ,*          20        8
 * JR             Z,*           28        8
 * JR             NC,*          30        8
 * JR             C,*           38        8
 */

var JR_cc_n = function JR_cc_n(cpu, mmu, cc) {
    if (cc) {
        cpu.pc += 2 + mmu.readByte(cpu.pc + 1).signed();
        return 12;
    }
    cpu.pc += 2;

    return 8;
};

$[0x20] = ['JR NZ,n', function (cpu, mmu) {
    return JR_cc_n(cpu, mmu, !(cpu.f & FLAG_Z));
}];
$[0x30] = ['JR NC,n', function (cpu, mmu) {
    return JR_cc_n(cpu, mmu, !(cpu.f & FLAG_C));
}];

$[0x28] = ['JR Z,n', function (cpu, mmu) {
    return JR_cc_n(cpu, mmu, cpu.f & FLAG_Z);
}];
$[0x38] = ['JR C,n', function (cpu, mmu) {
    return JR_cc_n(cpu, mmu, cpu.f & FLAG_C);
}];

// Calls

/**
 * CALL nn
 *
 * Description:
 * Push address of next instruction onto stack and then jump to address nn.
 *
 * Use with:
 * nn = two byte immediate value. (LS byte first.)
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * CALL           nn            CD        12
 */

$[0xcd] = ['CALL nn', function (cpu, mmu) {
    mmu.writeWord(cpu.sp -= 2, cpu.pc + 3);
    cpu.pc = mmu.readWord(cpu.pc + 1);

    return 24;
}];

/**
 * CALL cc,nn
 *
 * Description:
 * Call address n if following condition is true:
 * cc = NZ, Call if Z flag is reset.
 * cc = Z, Call if Z flag is set.
 * cc = NC, Call if C flag is reset.
 * cc = C, Call if C flag is set.
 *
 * Use with:
 * nn = two byte immediate value. (LS byte first.)
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * CALL           NZ,nn         C4        12
 * CALL           Z,nn          CC        12
 * CALL           NC,nn         D4        12
 * CALL           C,nn          DC        12
 */

var CALL_cc_nn = function CALL_cc_nn(cpu, mmu, cc) {
    if (cc) {
        mmu.writeWord(cpu.sp -= 2, cpu.pc + 3);
        cpu.pc = mmu.readWord(cpu.pc + 1);

        return 24;
    }
    cpu.pc += 3;

    return 12;
};

$[0xc4] = ['CALL NZ,nn', function (cpu, mmu) {
    return CALL_cc_nn(cpu, mmu, !(cpu.f & FLAG_Z));
}];
$[0xd4] = ['CALL NC,nn', function (cpu, mmu) {
    return CALL_cc_nn(cpu, mmu, !(cpu.f & FLAG_C));
}];

$[0xcc] = ['CALL Z,nn', function (cpu, mmu) {
    return CALL_cc_nn(cpu, mmu, cpu.f & FLAG_Z);
}];
$[0xdc] = ['CALL C,nn', function (cpu, mmu) {
    return CALL_cc_nn(cpu, mmu, cpu.f & FLAG_C);
}];

// Restarts

/**
 * RST n
 *
 * Description:
 * Push present address onto stack. Jump to address $0000 + n.
 *
 * Use with:
 * n = $00, $08, $10, $18, $20, $28, $30, $38
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * RST            00H           C7        32
 * RST            08H           CF        32
 * RST            10H           D7        32
 * RST            08H           DF        32
 * RST            20H           E7        32
 * RST            28H           EF        32
 * RST            30H           F7        32
 * RST            38H           FF        32
 */

var RST_n = function RST_n(n) {
    return function (cpu, mmu) {
        mmu.writeWord(cpu.sp -= 2, cpu.pc + 1);
        cpu.pc = n;

        return 16;
    };
};

$[0xc7] = ['RST 00H', RST_n(0x00)];
$[0xcf] = ['RST 08H', RST_n(0x08)];
$[0xd7] = ['RST 10H', RST_n(0x10)];
$[0xdf] = ['RST 18H', RST_n(0x18)];
$[0xe7] = ['RST 20H', RST_n(0x20)];
$[0xef] = ['RST 28H', RST_n(0x28)];
$[0xf7] = ['RST 30H', RST_n(0x30)];
$[0xff] = ['RST 38H', RST_n(0x38)];

// Returns

/**
 * RET
 *
 * Description:
 * Pop two bytes from stack & jump to that address.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * RET            - / -         C9        8
 */

$[0xc9] = ['RET', function (cpu, mmu) {
    cpu.pc = mmu.readWord(cpu.sp);
    cpu.sp += 2;

    return 16;
}];

/**
 * RET cc
 *
 * Description:
 * Return if following condition is true:
 *
 * Use with:
 * cc = NZ, Return if Z flag is reset.
 * cc = Z, Return if Z flag is set.
 * cc = NC, Return if C flag is reset.
 * cc = C, Return if C flag is set.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * RET            NZ            C0        8
 * RET            Z             C8        8
 * RET            NC            D0        8
 * RET            C             D8        8
 */

var RET_cc = function RET_cc(cpu, mmu, cc) {
    if (cc) {
        cpu.pc = mmu.readWord(cpu.sp);
        cpu.sp += 2;

        return 20;
    }
    cpu.pc += 1;

    return 8;
};

$[0xc0] = ['RET NZ', function (cpu, mmu) {
    return RET_cc(cpu, mmu, !(cpu.f & FLAG_Z));
}];
$[0xd0] = ['RET NC', function (cpu, mmu) {
    return RET_cc(cpu, mmu, !(cpu.f & FLAG_C));
}];

$[0xc8] = ['RET Z', function (cpu, mmu) {
    return RET_cc(cpu, mmu, cpu.f & FLAG_Z);
}];
$[0xd8] = ['RET C', function (cpu, mmu) {
    return RET_cc(cpu, mmu, cpu.f & FLAG_C);
}];

/**
 * RETI
 *
 * Description:
 * Pop two bytes from stack & jump to that address then enable interrupts.
 *
 * Opcodes:
 * Instruction    Parameters    Opcode    Cycles
 * RETI           - / -         D9        8
 */

$[0xd9] = ['RETI', function (cpu, mmu) {
    cpu.pc = mmu.readWord(cpu.sp);
    cpu.sp += 2;
    cpu.ime = true;

    return 16;
}];

},{"../util/number":19}],8:[function(require,module,exports){
'use strict';

var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

function _possibleConstructorReturn(self, call) { if (!self) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return call && (typeof call === "object" || typeof call === "function") ? call : self; }

function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function, not " + typeof superClass); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } }); if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass; }

var _step = require('debug')('gameboy:timer:step');
var divider = require('debug')('gameboy:timer:divider');
var counter = require('debug')('gameboy:timer:counter');
var Serializable = require('../util/serializable');

var _require = require('../registers'),
    DIV = _require.DIV,
    TIMA = _require.TIMA,
    TMA = _require.TMA,
    TAC = _require.TAC;

var _require2 = require('../interrupts'),
    INT_50 = _require2.INT_50;

var MAX_DIVIDER = 16384;

// Timer Clock Select

var CLOCK_SELECT = [];

CLOCK_SELECT[0] = 4096; // 00: CPU Clock / 1024
CLOCK_SELECT[1] = 262144; // 01: CPU Clock / 16
CLOCK_SELECT[2] = 65536; // 10: CPU Clock / 64
CLOCK_SELECT[3] = 16384; // 11: CPU Clock / 256


var Timer = function (_Serializable) {
    _inherits(Timer, _Serializable);

    function Timer(mmu) {
        _classCallCheck(this, Timer);

        var _this = _possibleConstructorReturn(this, (Timer.__proto__ || Object.getPrototypeOf(Timer)).call(this));

        _this._mmu = mmu;

        // Registers

        _this._div = 0;
        _this._tima = 0;
        _this._tma = 0;
        _this._tac = 0;

        // Timers

        _this._divider = MAX_DIVIDER;
        _this._t = CLOCK_SELECT[0];
        return _this;
    }

    _createClass(Timer, [{
        key: 'init',
        value: function init() {
            this._div = 0;
            this._tima = 0;
            this._tma = 0;
            this._tac = 0;

            this._divider = MAX_DIVIDER;
            this._t = CLOCK_SELECT[0];
        }
    }, {
        key: 'step',
        value: function step(cycles) {
            _step('%d', cycles);

            // Divider

            this._divider -= cycles;
            if (this._divider <= 0) {
                this._div = ++this._div & 0xff;
                divider('0x%s', this._div.toString(16));

                this._divider += MAX_DIVIDER;
            }

            // Timer

            if ((this._tac & 4) == 0) return;

            this._t -= cycles;
            if (this._t > 0) return;

            this._tima = ++this._tima & 0xff;
            if (this._tima == 0) {
                this._tima = this._tma;
                this._mmu.if |= INT_50;
            }
            counter('0x%s', this._tima.toString(16));

            this._t += CLOCK_SELECT[this._tac & 3];
        }
    }, {
        key: 'readByte',
        value: function readByte(addr) {
            switch (addr) {
                case DIV:
                    return this._div;
                case TIMA:
                    return this._tima;
                case TMA:
                    return this._tma;
                case TAC:
                    return this._tac;
            }

            throw new Error('unmapped address 0x' + addr.toString(16));
        }
    }, {
        key: 'writeByte',
        value: function writeByte(addr, val) {
            switch (addr) {
                case DIV:
                    return this._div = 0;
                case TIMA:
                    return this._tima = val;
                case TMA:
                    return this._tma = val;
                case TAC:
                    return this._tac = val;
            }

            throw new Error('unmapped address 0x' + addr.toString(16));
        }
    }]);

    return Timer;
}(Serializable({ exclude: ['_mmu'] }));

module.exports = Timer;

},{"../interrupts":13,"../registers":16,"../util/serializable":20,"debug":18}],9:[function(require,module,exports){
'use strict';

var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

function _possibleConstructorReturn(self, call) { if (!self) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return call && (typeof call === "object" || typeof call === "function") ? call : self; }

function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function, not " + typeof superClass); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } }); if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass; }

var Video = require('./gpu/video');
var Timer = require('./cpu/timer');
var Lcd = require('./gpu/lcd');
var Mmu = require('./mmu');
var Gpu = require('./gpu/gpu');
var Cpu = require('./cpu/cpu');
var Cart = require('./cart/cart');
var Joypad = require('./joypad');
var Serializable = require('./util/serializable');

var exclude = ['_joypad', '_useBios', '_isRunning'];

var Gameboy = function (_Serializable) {
    _inherits(Gameboy, _Serializable);

    function Gameboy() {
        var bios = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : null;

        _classCallCheck(this, Gameboy);

        var _this = _possibleConstructorReturn(this, (Gameboy.__proto__ || Object.getPrototypeOf(Gameboy)).call(this));

        var mmu = new Mmu(bios);

        var video = new Video();
        var gpu = new Gpu(video);
        var timer = new Timer(mmu);
        var lcd = new Lcd(mmu, gpu);
        var cpu = new Cpu(mmu, timer, lcd);
        var joypad = new Joypad(mmu);

        _this._video = video;
        _this._timer = timer;
        _this._lcd = lcd;
        _this._mmu = mmu;
        _this._gpu = gpu;
        _this._cpu = cpu;
        _this._joypad = joypad;

        // Mappings

        mmu.video = video;
        mmu.timer = timer;
        mmu.lcd = lcd;
        mmu.gpu = gpu;
        mmu.joypad = joypad;

        // Use Bootstrap

        _this._useBios = bios != null && bios.length > 0;

        // Gameloop

        _this._isRunning = false;
        return _this;
    }

    _createClass(Gameboy, [{
        key: 'loadCart',
        value: function loadCart(buffer) {
            this._isRunning = false;
            this._cpu.stop();
            this._mmu.loadCart(new Cart(buffer));
        }
    }, {
        key: 'start',
        value: function start() {
            this._isRunning = true;
            this._init();
            this._cpu.start();
        }
    }, {
        key: 'pauseResume',
        value: function pauseResume() {
            this._isRunning = !this._isRunning;
            if (this._isRunning) this._cpu.start();else this._cpu.stop();
        }
    }, {
        key: 'reset',
        value: function reset() {
            this._isRunning = false;
            this._cpu.stop();
            this.start();
        }
    }, {
        key: '_init',
        value: function _init() {
            this._timer.init();
            this._lcd.init();
            this._mmu.init();
            this._cpu.init();

            if (!this._useBios) {
                this._cpu.pc = 0x100;
                this._cpu.af = 0x1b0;
                this._cpu.bc = 0x13;
                this._cpu.de = 0xd8;
                this._cpu.hl = 0x14d;
                this._cpu.sp = 0xfffe;

                this._mmu.writeByte(0xff05, 0x00); // TIMA
                this._mmu.writeByte(0xff06, 0x00); // TMA
                this._mmu.writeByte(0xff07, 0x00); // TAC
                this._mmu.writeByte(0xff10, 0x80); // NR10
                this._mmu.writeByte(0xff11, 0xbf); // NR11
                this._mmu.writeByte(0xff12, 0xf3); // NR12
                this._mmu.writeByte(0xff14, 0xbf); // NR14
                this._mmu.writeByte(0xff16, 0x3f); // NR21
                this._mmu.writeByte(0xff17, 0x00); // NR22
                this._mmu.writeByte(0xff19, 0xbf); // NR24
                this._mmu.writeByte(0xff1a, 0x7f); // NR30
                this._mmu.writeByte(0xff1b, 0xff); // NR31
                this._mmu.writeByte(0xff1c, 0x9f); // NR32
                this._mmu.writeByte(0xff1e, 0xbf); // NR33
                this._mmu.writeByte(0xff20, 0xff); // NR41
                this._mmu.writeByte(0xff21, 0x00); // NR42
                this._mmu.writeByte(0xff22, 0x00); // NR43
                this._mmu.writeByte(0xff23, 0xbf); // NR30
                this._mmu.writeByte(0xff24, 0x77); // NR50
                this._mmu.writeByte(0xff25, 0xf3); // NR51
                this._mmu.writeByte(0xff26, 0xf1); // NR52
                this._mmu.writeByte(0xff40, 0x91); // LCDC
                this._mmu.writeByte(0xff42, 0x00); // SCY
                this._mmu.writeByte(0xff43, 0x00); // SCX
                this._mmu.writeByte(0xff45, 0x00); // LYC
                this._mmu.writeByte(0xff47, 0xfc); // BGP
                this._mmu.writeByte(0xff48, 0xff); // OBP0
                this._mmu.writeByte(0xff49, 0xff); // OBP1
                this._mmu.writeByte(0xff4a, 0x00); // WY
                this._mmu.writeByte(0xff4b, 0x00); // WX
                this._mmu.writeByte(0xffff, 0x00); // IE
            }
        }
    }, {
        key: 'gpu',
        get: function get() {
            return this._gpu;
        }
    }, {
        key: 'joypad',
        get: function get() {
            return this._joypad;
        }
    }, {
        key: 'cart',
        get: function get() {
            return this._mmu.cart;
        }
    }]);

    return Gameboy;
}(Serializable({ exclude: exclude }));

Gameboy.version = '0.5.2';

module.exports = Gameboy;

},{"./cart/cart":1,"./cpu/cpu":6,"./cpu/timer":8,"./gpu/gpu":10,"./gpu/lcd":11,"./gpu/video":12,"./joypad":14,"./mmu":15,"./util/serializable":20}],10:[function(require,module,exports){
'use strict';

var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();

var _get = function get(object, property, receiver) { if (object === null) object = Function.prototype; var desc = Object.getOwnPropertyDescriptor(object, property); if (desc === undefined) { var parent = Object.getPrototypeOf(object); if (parent === null) { return undefined; } else { return get(parent, property, receiver); } } else if ("value" in desc) { return desc.value; } else { var getter = desc.get; if (getter === undefined) { return undefined; } return getter.call(receiver); } };

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

function _possibleConstructorReturn(self, call) { if (!self) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return call && (typeof call === "object" || typeof call === "function") ? call : self; }

function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function, not " + typeof superClass); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } }); if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass; }

var _render = require('debug')('gameboy:gpu:render');
var control = require('debug')('gameboy:gpu:control');
var EventEmitter = require('events').EventEmitter;
var Canvas = require('canvas');
var Serializable = require('../util/serializable');

var _require = require('../registers'),
    LCDC = _require.LCDC,
    SCY = _require.SCY,
    SCX = _require.SCX,
    WY = _require.WY,
    WX = _require.WX,
    BGP = _require.BGP,
    OBP0 = _require.OBP0,
    OBP1 = _require.OBP1;

require('../util/number');

// Non CGB gray shades

var GRAY_SHADES = [];

GRAY_SHADES[0] = [255, 255, 255];
GRAY_SHADES[1] = [192, 192, 192];
GRAY_SHADES[2] = [96, 96, 96];
GRAY_SHADES[3] = [0, 0, 0];

var FRAME_WIDTH = 160;
var FRAME_HEIGHT = 144;

var MAX_SPRITES = 10;

var include = ['_lcdc', '_scy', '_scx', '_wy', '_wx', '_bgp', '_obp0', '_obp1'];

var Gpu = function (_Serializable) {
    _inherits(Gpu, _Serializable);

    function Gpu(video) {
        _classCallCheck(this, Gpu);

        var _this = _possibleConstructorReturn(this, (Gpu.__proto__ || Object.getPrototypeOf(Gpu)).call(this));

        _this._video = video;

        // Registers

        _this._lcdc = 0;
        _this._scy = 0;
        _this._scx = 0;
        _this._wy = 0;
        _this._wx = 0;
        _this._bgp = 0;
        _this._obp0 = 0;
        _this._obp1 = 0;

        // Display

        _this._bgpal = null;
        _this._objpal = [];

        // Canvas

        _this._canvas = new Canvas(FRAME_WIDTH, FRAME_HEIGHT);
        _this._ctx = _this._canvas.getContext('2d');
        _this._image = _this._ctx.getImageData(0, 0, FRAME_WIDTH, FRAME_HEIGHT);
        _this._data = _this._image.data;
        return _this;
    }

    _createClass(Gpu, [{
        key: 'fromJSON',
        value: function fromJSON(obj) {
            _get(Gpu.prototype.__proto__ || Object.getPrototypeOf(Gpu.prototype), 'fromJSON', this).call(this, obj);

            this._bgpal = this._createPalette(obj._bgp);
            this._objpal[0] = this._createPalette(obj._obp0);
            this._objpal[1] = this._createPalette(obj._obp1);
        }
    }, {
        key: 'readByte',
        value: function readByte(addr) {
            switch (addr) {
                case LCDC:
                    return this._lcdc;
                case SCY:
                    return this._scy;
                case SCX:
                    return this._scx;
                case BGP:
                    return this._bgp;
                case OBP0:
                    return this._obp0;
                case OBP1:
                    return this._obp1;
                case WY:
                    return this._wy;
                case WX:
                    return this._wx;
            }

            throw new Error('unmapped address 0x' + addr.toString(16));
        }
    }, {
        key: 'writeByte',
        value: function writeByte(addr, val) {
            switch (addr) {
                case LCDC:
                    return this._lcdc = val;
                case SCY:
                    return this._scy = val;
                case SCX:
                    return this._scx = val;
                case BGP:
                    this._bgpal = this._createPalette(val);
                    return this._bgp = val;
                case OBP0:
                    this._objpal[0] = this._createPalette(val);
                    return this._obp0 = val;
                case OBP1:
                    this._objpal[1] = this._createPalette(val);
                    return this._obp1 = val;
                case WY:
                    return this._wy = val;
                case WX:
                    return this._wx = val;
            }

            throw new Error('unmapped address 0x' + addr.toString(16));
        }
    }, {
        key: 'drawLine',
        value: function drawLine(line) {
            var data = this._lcdc >> 4 & 1;

            // Background

            if (this._lcdc & 1) {
                var map = this._lcdc >> 3 & 1;
                this._drawBackground(line, this._scx, this._scy, map, data);
            }

            // Window

            if (this._lcdc & 0x20 && line >= this._wy) {
                var _map = this._lcdc >> 6 & 1;
                this._drawWindow(line, this._wx - 7, this._wy, _map, data);
            }

            // Sprites

            if (this._lcdc & 2) {
                this._drawSprites(line);
            }
        }
    }, {
        key: 'render',
        value: function render() {
            _render('frame');

            // LCD Display Enable

            control('%s', this._lcdc.toString(2));

            if (this._lcdc & 0x80) {
                this._ctx.putImageData(this._image, 0, 0);
                this._ctx.drawImage(this._canvas, 0, 0);
            } else {
                this._ctx.clearRect(0, 0, FRAME_WIDTH, FRAME_HEIGHT);
            }

            this.emit('frame', this._canvas);
        }
    }, {
        key: '_createPalette',
        value: function _createPalette(palette) {
            return [GRAY_SHADES[palette & 3], GRAY_SHADES[palette >> 2 & 3], GRAY_SHADES[palette >> 4 & 3], GRAY_SHADES[palette >> 6 & 3]];
        }
    }, {
        key: '_drawBackground',
        value: function _drawBackground(line, offsetX, offsetY, mapSelect, dataSelect) {
            var map = this._video.bgMap[mapSelect];
            var y = offsetY + line;

            for (var i = 0; i < FRAME_WIDTH; i++) {
                var x = offsetX + i;

                var col = (x & 0xff) >> 3;
                var row = (y & 0xff) >> 3;

                var n = map[row * 32 + col];
                var tile = this._video.tiles[dataSelect ? n : 256 + n.signed()];
                var shade = this._bgpal[tile[y & 7][x & 7]];

                var offset = (line * FRAME_WIDTH + i) * 4;

                this._data[offset] = shade[0];
                this._data[++offset] = shade[1];
                this._data[++offset] = shade[2];
                this._data[++offset] = 255;
            }
        }
    }, {
        key: '_drawWindow',
        value: function _drawWindow(line, posX, posY, mapSelect, dataSelect) {
            var map = this._video.bgMap[mapSelect];
            var y = line - posY;

            for (var i = posX; i < FRAME_WIDTH; i++) {
                var x = i - posX;

                var col = x >> 3;
                var row = y >> 3;

                var n = map[row * 32 + col];
                var tile = this._video.tiles[dataSelect ? n : 256 + n.signed()];
                var shade = this._bgpal[tile[y & 7][x & 7]];

                var offset = (line * FRAME_WIDTH + i) * 4;

                this._data[offset] = shade[0];
                this._data[++offset] = shade[1];
                this._data[++offset] = shade[2];
                this._data[++offset] = 255;
            }
        }
    }, {
        key: '_drawSprites',
        value: function _drawSprites(line) {
            var height = this._lcdc & 4 ? 16 : 8;
            var sprites = this._video.sprites.filter(function (sprite) {
                var sy = sprite[0] - 16;
                return line >= sy && line < sy + height;
            }).filter(function (sprite) {
                return sprite[1] - 8 < FRAME_WIDTH;
            }).slice(0, MAX_SPRITES);

            for (var i = sprites.length - 1; i > -1; i--) {
                var sprite = sprites[i];

                // Attributes/Flags

                var attrs = sprite[3];

                var palette = this._objpal[attrs >> 4 & 1];
                var priority = attrs >> 7 & 1;
                var yflip = attrs >> 6 & 1;
                var xflip = attrs >> 5 & 1;
                var sy = sprite[0] - 16;
                var sx = sprite[1] - 8;

                // Tile/Pattern Number

                var n = this._lcdc & 4 ? sprite[2] & 0xfe : sprite[2];

                // Draw

                var py = yflip ? height - 1 - (line - sy) : line - sy;

                for (var x = sx; x < sx + 8 && x < FRAME_WIDTH; x++) {
                    if (x < 0) continue;

                    var offset = (line * FRAME_WIDTH + x) * 4;

                    var tile = this._video.tiles[n + (py >> 3 & 1)];
                    var color = tile[py & 7][xflip ? 7 - (x - sx) : x - sx];

                    // Lower 2 bits in OBP1 and OBP2 are transparent
                    if (color == 0) continue;

                    // OBJ-to-BG Priority
                    // - 0: OBJ Above BG
                    // - 1: OBJ Behind BG color 1-3

                    if (priority && this._data[offset] != this._bgpal[0][0] && this._data[offset + 1] != this._bgpal[0][1] && this._data[offset + 2] != this._bgpal[0][2]) continue;

                    var shade = palette[color];

                    this._data[offset] = shade[0];
                    this._data[offset + 1] = shade[1];
                    this._data[offset + 2] = shade[2];
                    this._data[offset + 3] = 255;
                }
            };
        }
    }]);

    return Gpu;
}(Serializable({ include: include }, EventEmitter));

module.exports = Gpu;

},{"../registers":16,"../util/number":19,"../util/serializable":20,"canvas":17,"debug":18,"events":21}],11:[function(require,module,exports){
'use strict';

var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

function _possibleConstructorReturn(self, call) { if (!self) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return call && (typeof call === "object" || typeof call === "function") ? call : self; }

function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function, not " + typeof superClass); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } }); if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass; }

var _step = require('debug')('gameboy:lcd:step');
var stat = require('debug')('gameboy:lcd:stat');
var Serializable = require('../util/serializable');

var _require = require('../registers'),
    STAT = _require.STAT,
    LY = _require.LY,
    LYC = _require.LYC;

var _require2 = require('../interrupts'),
    INT_40 = _require2.INT_40,
    INT_48 = _require2.INT_48;

var Lcd = function (_Serializable) {
    _inherits(Lcd, _Serializable);

    function Lcd(mmu, gpu) {
        _classCallCheck(this, Lcd);

        var _this = _possibleConstructorReturn(this, (Lcd.__proto__ || Object.getPrototypeOf(Lcd)).call(this));

        _this._mmu = mmu;
        _this._gpu = gpu;

        // Registers

        _this._stat = 0;
        _this._ly = 0;
        _this._lyc = 0;

        // Timer

        _this._t = 0;
        return _this;
    }

    _createClass(Lcd, [{
        key: 'init',
        value: function init() {
            this._stat = 0;
            this._ly = 0;
            this._lyc = 0;

            this._t = 0;
        }
    }, {
        key: 'step',
        value: function step(cycles) {
            _step('%d', cycles);

            this._t += cycles;

            /**
             * Mode Flag
             *
             * The two lower STAT bits show the current status of the LCD
             * controller.
             *
             * Mode 0: The LCD controller is in the H-Blank period and
             *         the CPU can access both the display RAM (8000h-9FFFh)
             *         and OAM (FE00h-FE9Fh)
             *
             * Mode 1: The LCD contoller is in the V-Blank period (or the
             *         display is disabled) and the CPU can access both the
             *         display RAM (8000h-9FFFh) and OAM (FE00h-FE9Fh)
             *
             * Mode 2: The LCD controller is reading from OAM memory.
             *         The CPU <cannot> access OAM memory (FE00h-FE9Fh)
             *         during this period.
             *
             * Mode 3: The LCD controller is reading from both OAM and VRAM,
             *         The CPU <cannot> access OAM and VRAM during this period.
             *         CGB Mode: Cannot access Palette Data (FF69,FF6B) either.
             *
             * The following are typical when the display is enabled:
             * Mode 2  2_____2_____2_____2_____2_____2___________________2____
             * Mode 3  _33____33____33____33____33____33__________________3___
             * Mode 0  ___000___000___000___000___000___000________________000
             * Mode 1  ____________________________________11111111111111_____
             *
             * The Mode Flag goes through the values 0, 2, and 3 at a cycle of
             * about 109uS. 0 is present about 48.6uS, 2 about 19uS, and 3 about
             * 41uS. This is interrupted every 16.6ms by the VBlank (1). The mode
             * flag stays set at 1 for about 1.08 ms.
             *
             * Mode 0 is present between 201-207 clks, 2 about 77-83 clks, and 3
             * about 169-175 clks. A complete cycle through these states takes 456
             * clks. VBlank lasts 4560 clks. A complete screen refresh occurs every
             * 70224 clks.)
             */

            var mode = this._stat & 3;

            switch (mode) {
                case 2:
                    if (this._t >= 80) {
                        this._t -= 80;
                        this._changeMode(3);
                    }
                    break;
                case 3:
                    if (this._t >= 172) {
                        this._t -= 172;
                        this._changeMode(0);
                        this._gpu.drawLine(this._ly);
                    }
                    break;
                case 0:
                    if (this._t >= 204) {
                        this._t -= 204;
                        this._ly++;
                        this._checkCoincidence();

                        if (this._ly == 144) {
                            this._changeMode(1);
                            this._mmu.if |= INT_40;
                            this._gpu.render();
                        } else this._changeMode(2);
                    }
                    break;
                case 1:
                    if (this._t >= 456) {
                        this._t -= 456;
                        this._ly++;

                        if (this._ly > 153) {
                            this._ly = 0;
                            this._changeMode(2);
                        }
                        this._checkCoincidence();
                    }
                    break;
            }

            stat('mode=%d; ly=%d', this._stat & 3, this._ly);
        }
    }, {
        key: 'readByte',
        value: function readByte(addr) {
            switch (addr) {
                case STAT:
                    return this._stat;
                case LY:
                    return this._ly;
                case LYC:
                    return this._lyc;
            }

            throw new Error('unmapped address 0x' + addr.toString(16));
        }
    }, {
        key: 'writeByte',
        value: function writeByte(addr, val) {
            switch (addr) {
                case STAT:
                    return this._stat = this._stat & ~0x78 | val & 0xf8;
                case LY:
                    return this._ly = 0;
                case LYC:
                    return this._lyc = val;
            }

            throw new Error('unmapped address 0x' + addr.toString(16));
        }
    }, {
        key: '_changeMode',
        value: function _changeMode(mode) {
            var intf = false;

            switch (mode) {
                case 0:
                    if (this._stat & 8) intf = true;break;
                case 1:
                    if (this._stat & 0x10) intf = true;break;
                case 2:
                    if (this._stat & 0x20) intf = true;break;
            }
            if (intf) this._mmu.if |= INT_48;

            this._stat = this._stat & ~3 | mode;
        }
    }, {
        key: '_checkCoincidence',
        value: function _checkCoincidence() {
            if (this._lyc == this._ly) {
                this._stat |= 1 << 2;
                if (this._stat & 0x40) this._mmu.if |= INT_48;
            } else this._stat &= ~(1 << 2);
        }
    }]);

    return Lcd;
}(Serializable({ exclude: ['_mmu', '_gpu'] }));

module.exports = Lcd;

},{"../interrupts":13,"../registers":16,"../util/serializable":20,"debug":18}],12:[function(require,module,exports){
'use strict';

var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();

var _get = function get(object, property, receiver) { if (object === null) object = Function.prototype; var desc = Object.getOwnPropertyDescriptor(object, property); if (desc === undefined) { var parent = Object.getPrototypeOf(object); if (parent === null) { return undefined; } else { return get(parent, property, receiver); } } else if ("value" in desc) { return desc.value; } else { var getter = desc.get; if (getter === undefined) { return undefined; } return getter.call(receiver); } };

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

function _possibleConstructorReturn(self, call) { if (!self) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return call && (typeof call === "object" || typeof call === "function") ? call : self; }

function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function, not " + typeof superClass); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } }); if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass; }

var dma = require('debug')('gameboy:video:dma');
var Serializable = require('../util/serializable');

var Video = function (_Serializable) {
    _inherits(Video, _Serializable);

    function Video() {
        _classCallCheck(this, Video);

        var _this = _possibleConstructorReturn(this, (Video.__proto__ || Object.getPrototypeOf(Video)).call(this));

        _this._ram = new Uint8Array(0x2000);
        _this._oam = new Uint8Array(0xa0);

        _this.bgMap = [new Array(0x400).fill(0), new Array(0x400).fill(0)];
        _this.tiles = _this._initTiles(32 * 32);
        _this.sprites = _this._initSprites(40);
        return _this;
    }

    _createClass(Video, [{
        key: 'fromJSON',
        value: function fromJSON(obj) {
            var _this2 = this;

            _get(Video.prototype.__proto__ || Object.getPrototypeOf(Video.prototype), 'fromJSON', this).call(this, obj);

            this._ram = new Uint8Array(obj._ram);
            this._oam = new Uint8Array(obj._oam);

            this._ram.forEach(function (v, i) {
                return _this2.writeByte(0x8000 + i, v);
            });
            this._oam.forEach(function (v, i) {
                return _this2.writeByte(0xfe00 + i, v);
            });
        }
    }, {
        key: 'transfer',
        value: function transfer(mmu, val) {
            var start = (val & 0xff) << 8;

            dma('transfer from 0x%s', start.toString(16));

            for (var addr = start; addr < start + 0xa0; addr++) {
                var data = mmu.readByte(addr);
                var pos = addr & 0xff;

                dma('copy $%s = 0x%s', addr.toString(16), data.toString(16));

                this.sprites[pos >> 2][pos & 3] = data;
                this._oam[pos] = data;
            }
        }
    }, {
        key: 'readByte',
        value: function readByte(addr) {
            switch (addr >> 12) {
                case 0x8:case 0x9:
                    return this._ram[addr & 0x1fff];
                case 0xf:
                    if (addr > 0xfe9f) break;
                    if (addr > 0xfdff) return this._oam[addr & 0xff];
            }

            throw new Error('unmapped address 0x' + addr.toString(16));
        }
    }, {
        key: 'writeByte',
        value: function writeByte(addr, val) {
            switch (addr >> 12) {
                case 0x8:case 0x9:
                    if (addr > 0x97ff) {
                        this.bgMap[addr >> 10 & 1][addr & 0x3ff] = val;
                    } else {
                        var pos = addr & 0x1fff;
                        var res = this._sumBytes(this._ram[pos - 1], val);
                        this.tiles[pos >> 4][pos >> 1 & 7] = res;
                    }
                    return this._ram[addr & 0x1fff] = val;
                case 0xf:
                    if (addr > 0xfe9f) break;
                    if (addr > 0xfdff) {
                        var _pos = addr & 0xff;
                        this.sprites[_pos >> 2][_pos & 3] = val;
                        return this._oam[_pos] = val;
                    }
            }

            throw new Error('unmapped address 0x' + addr.toString(16));
        }
    }, {
        key: '_initTiles',
        value: function _initTiles(length) {
            var tiles = [];
            for (var i = 0; i < length; i++) {
                tiles[i] = [[0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]];
            }return tiles;
        }
    }, {
        key: '_initSprites',
        value: function _initSprites(length) {
            var sprites = [];
            for (var i = 0; i < length; i++) {
                sprites[i] = [0, 0, 0, 0];
            }return sprites;
        }
    }, {
        key: '_sumBytes',
        value: function _sumBytes(x, y) {
            var line = [];
            for (var b = 7; b > -1; b--) {
                var val = x >> b & 1 | (y >> b & 1) << 1;
                line[7 - b] = val;
            }

            return line;
        }
    }]);

    return Video;
}(Serializable());

module.exports = Video;

},{"../util/serializable":20,"debug":18}],13:[function(require,module,exports){
'use strict';

/**
 * INT 40 - V-Blank Interrupt
 *
 * The V-Blank interrupt occurs ca. 59.7 times a second on a regular GB and ca.
 * 61.1 times a second on a Super GB (SGB). This interrupt occurs at the
 * beginning of the V-Blank period (LY=144).
 * During this period video hardware is not using video ram so it may be freely
 * accessed. This period lasts approximately 1.1 milliseconds.
 */

exports.INT_40 = 1;

/**
 * INT 48 - LCDC Status Interrupt
 *
 * There are various reasons for this interrupt to occur as described by the
 * STAT register ($FF40). One very popular reason is to indicate to the user
 * when the video hardware is about to redraw a given LCD line. This can be
 * useful for dynamically controlling the SCX/SCY registers ($FF43/$FF42) to
 * perform special video effects.
 */
exports.INT_48 = 1 << 1;

/**
 * INT 50 - Timer Interrupt
 *
 * Each time when the timer overflows (ie. when TIMA gets bigger than FFh), then
 * an interrupt is requested by setting Bit 2 in the IF Register (FF0F). When
 * that interrupt is enabled, then the CPU will execute it by calling the timer
 * interrupt vector at 0050h.
 */
exports.INT_50 = 1 << 2;

/**
 * INT 58 - Serial Interrupt
 *
 * When the transfer has completed (ie. after sending/receiving 8 bits, if any)
 * then an interrupt is requested by setting Bit 3 of the IF Register (FF0F).
 * When that interrupt is enabled, then the Serial Interrupt vector at 0058 is
 * called.
 */
exports.INT_58 = 1 << 3;

/**
 * INT 60 - Joypad Interrupt
 *
 * Joypad interrupt is requested when any of the above Input lines changes from
 * High to Low. Generally this should happen when a key becomes pressed
 * (provided that the button/direction key is enabled by above Bit4/5), however,
 * because of switch bounce, one or more High to Low transitions are usually
 * produced both when pressing or releasing a key.
 */
exports.INT_60 = 1 << 4;

},{}],14:[function(require,module,exports){
'use strict';

var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

var debug = require('debug')('gameboy:joypad');

var _require = require('./registers'),
    JOYP = _require.JOYP;

var _require2 = require('./interrupts'),
    INT_60 = _require2.INT_60;

var Joypad = function () {
    function Joypad(mmu) {
        _classCallCheck(this, Joypad);

        this._mmu = mmu;
        this._keys = {};

        // Registers

        this._select = 0;
        this._joyp = [0xf, 0xf];
    }

    _createClass(Joypad, [{
        key: 'keyDown',
        value: function keyDown(code) {
            debug('keydown %d', code);

            this._keys[code] = true;
            this._update();
        }
    }, {
        key: 'keyUp',
        value: function keyUp(code) {
            debug('keyup %d', code);

            this._keys[code] = false;
            this._update();
        }
    }, {
        key: 'readByte',
        value: function readByte(addr) {
            if (addr == JOYP) {
                return this._joyp[this._select];
            }

            throw new Error('unmapped address 0x' + addr.toString(16));
        }
    }, {
        key: 'writeByte',
        value: function writeByte(addr, val) {
            if (addr == JOYP) {
                switch (val & 0x30) {
                    case 0x10:
                        this._select = 0;break; // button keys
                    case 0x20:
                        this._select = 1;break; // direction keys
                }
                return this._joyp[this._select];
            }

            throw new Error('unmapped address 0x' + addr.toString(16));
        }
    }, {
        key: '_update',
        value: function _update() {
            this._joyp = [0xf, 0xf];

            if (this._keys[40]) this._joyp[1] &= ~8; // down
            if (this._keys[13]) this._joyp[0] &= ~8; // start
            if (this._keys[38]) this._joyp[1] &= ~4; // up
            if (this._keys[16]) this._joyp[0] &= ~4; // select
            if (this._keys[37]) this._joyp[1] &= ~2; // left
            if (this._keys[90]) this._joyp[0] &= ~2; // a
            if (this._keys[39]) this._joyp[1] &= ~1; // right
            if (this._keys[88]) this._joyp[0] &= ~1; // b

            this._mmu.if |= INT_60;
        }
    }]);

    return Joypad;
}();

module.exports = Joypad;

},{"./interrupts":13,"./registers":16,"debug":18}],15:[function(require,module,exports){
(function (process){
'use strict';

var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();

var _get = function get(object, property, receiver) { if (object === null) object = Function.prototype; var desc = Object.getOwnPropertyDescriptor(object, property); if (desc === undefined) { var parent = Object.getPrototypeOf(object); if (parent === null) { return undefined; } else { return get(parent, property, receiver); } } else if ("value" in desc) { return desc.value; } else { var getter = desc.get; if (getter === undefined) { return undefined; } return getter.call(receiver); } };

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

function _possibleConstructorReturn(self, call) { if (!self) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return call && (typeof call === "object" || typeof call === "function") ? call : self; }

function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function, not " + typeof superClass); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } }); if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass; }

var read = require('debug')('gameboy:mmu:read');
var write = require('debug')('gameboy:mmu:write');
var Serializable = require('./util/serializable');

var _require = require('./registers'),
    IF = _require.IF,
    IE = _require.IE;

/**
 * GameBoy Memory Areas
 *
 * $FFFF        Interrupt Enable Flag
 * $FF80-$FFFE  Zero Page - 127 bytes
 * $FF00-$FF7F  Hardware I/O Registers
 * $FEA0-$FEFF  Unusable Memory
 * $FE00-$FE9F  OAM - Object Attribute Memory
 * $E000-$FDFF  Echo RAM - Reserved, Do Not Use
 * $D000-$DFFF  Internal RAM - Bank 1-7 (switchable - CGB only)
 * $C000-$CFFF  Internal RAM - Bank 0 (fixed)
 * $A000-$BFFF  Cartridge RAM (If Available)
 * $9C00-$9FFF  BG Map Data 2
 * $9800-$9BFF  BG Map Data 1
 * $8000-$97FF  Character RAM
 * $4000-$7FFF  Cartridge ROM - Switchable Banks 1-xx
 * $0150-$3FFF  Cartridge ROM - Bank 0 (fixed)
 * $0100-$014F  Cartridge Header Area
 * $0000-$00FF  Restart and Interrupt Vectors
 */

var exclude = ['video', 'timer', 'lcd', 'gpu', 'joypad'];

var Mmu = function (_Serializable) {
    _inherits(Mmu, _Serializable);

    function Mmu() {
        var bios = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : [];

        _classCallCheck(this, Mmu);

        var _this = _possibleConstructorReturn(this, (Mmu.__proto__ || Object.getPrototypeOf(Mmu)).call(this));

        _this._bios = new Uint8Array(bios);
        _this._biosDisabled = _this._bios.length == 0;

        // Mappings

        _this.video = null;
        _this.timer = null;
        _this.lcd = null;
        _this.gpu = null;
        _this.joypad = null;

        // Memory Map

        _this._wram = new Uint8Array(0x2000);
        _this._io = new Uint8Array(0x80);
        _this._zram = new Uint8Array(0x7f);
        _this.cart = null;

        _this.if = 0;
        _this.ie = 0;
        return _this;
    }

    _createClass(Mmu, [{
        key: 'init',
        value: function init() {
            this._biosDisabled = this._bios.length == 0;

            this.if = 0;
            this.ie = 0;
        }
    }, {
        key: 'fromJSON',
        value: function fromJSON(obj) {
            _get(Mmu.prototype.__proto__ || Object.getPrototypeOf(Mmu.prototype), 'fromJSON', this).call(this, obj);

            this._bios = new Uint8Array(obj._bios);
            this._wram = new Uint8Array(obj._wram);
            this._io = new Uint8Array(obj._io);
            this._zram = new Uint8Array(obj._zram);
        }
    }, {
        key: 'loadCart',
        value: function loadCart(cart) {
            this.cart = cart;
        }
    }, {
        key: 'readByte',
        value: function readByte(addr) {
            addr &= 0xffff;

            read('$%s', addr.toString(16));

            switch (addr >> 12) {
                case 0x0:
                    if (!this._biosDisabled && addr < 0x100) {
                        return this._bios[addr];
                    }
                case 0x1:case 0x2:
                case 0x3:case 0x4:
                case 0x5:case 0x6:
                case 0x7:case 0xa:
                case 0xb:
                    return this.cart.readByte(addr);
                case 0x8:case 0x9:
                    return this.video.readByte(addr);
                case 0xc:case 0xd:
                    return this._wram[addr & 0x1fff];
                case 0xe:case 0xf:
                    if (addr == IE) return this.ie;
                    if (addr == IF) return this.if;
                    if (addr > 0xff7f) return this._zram[addr & 0x7f];
                    if (addr > 0xfeff) {
                        switch (addr & 0xff) {
                            case 0:
                                return this.joypad.readByte(addr);
                            case 0x04:case 0x05:
                            case 0x06:case 0x07:
                                return this.timer.readByte(addr);
                            case 0x40:case 0x42:
                            case 0x43:case 0x47:
                            case 0x48:case 0x49:
                            case 0x4a:case 0x4b:
                                return this.gpu.readByte(addr);
                            case 0x41:case 0x44:
                            case 0x45:
                                return this.lcd.readByte(addr);
                        }
                        return this._io[addr & 0xff];
                    }
                    if (addr > 0xfe9f) return 0;
                    if (addr > 0xfdff) return this.video.readByte(addr);
                    return this._wram[addr & 0x1fff];
            }

            throw new Error('unmapped address 0x' + addr.toString(16));
        }
    }, {
        key: 'readWord',
        value: function readWord(addr) {
            return this.readByte(addr) | this.readByte(addr + 1) << 8;
        }
    }, {
        key: 'writeByte',
        value: function writeByte(addr, val) {
            addr &= 0xffff;
            val &= 0xff;

            write('$%s = 0x%s', addr.toString(16), val.toString(16));

            if (process && process.env.TEST_ROM && addr == 0xff02 && val == 0x81) {
                var char = String.fromCharCode(this.readByte(0xff01));
                process.stdout.write(char);
            }

            switch (addr >> 12) {
                case 0x0:case 0x1:
                case 0x2:case 0x3:
                case 0x4:case 0x5:
                case 0x6:case 0x7:
                case 0xa:case 0xb:
                    return this.cart.writeByte(addr, val);
                case 0x8:case 0x9:
                    return this.video.writeByte(addr, val);
                case 0xc:case 0xd:
                    return this._wram[addr & 0x1fff] = val;
                case 0xe:case 0xf:
                    if (addr == IE) return this.ie = val;
                    if (addr == IF) return this.if = val;
                    if (addr > 0xff7f) return this._zram[addr & 0x7f] = val;
                    if (addr > 0xfeff) {
                        switch (addr & 0xff) {
                            case 0:
                                return this.joypad.writeByte(addr, val);
                            case 0x04:case 0x05:
                            case 0x06:case 0x07:
                                return this.timer.writeByte(addr, val);
                            case 0x40:case 0x42:
                            case 0x43:case 0x47:
                            case 0x48:case 0x49:
                            case 0x4a:case 0x4b:
                                return this.gpu.writeByte(addr, val);
                            case 0x41:case 0x44:
                            case 0x45:
                                return this.lcd.writeByte(addr, val);
                            case 0x46:
                                this.video.transfer(this, val);
                                break;
                            case 0x50:
                                this._biosDisabled = true;
                                break;
                        }
                        return this._io[addr & 0xff] = val;
                    }
                    if (addr > 0xfe9f) return;
                    if (addr > 0xfdff) return this.video.writeByte(addr, val);
                    return this._wram[addr & 0x1fff] = val;
            }

            throw new Error('unmapped address 0x' + addr.toString(16));
        }
    }, {
        key: 'writeWord',
        value: function writeWord(addr, val) {
            this.writeByte(addr, val);
            this.writeByte(addr + 1, val >> 8);
        }
    }]);

    return Mmu;
}(Serializable({ exclude: exclude }));

module.exports = Mmu;

}).call(this,require('_process'))

},{"./registers":16,"./util/serializable":20,"_process":23,"debug":18}],16:[function(require,module,exports){
'use strict';

/**
 * FF00 - JOYP - Joypad (R/W)
 *
 * The eight gameboy buttons/direction keys are arranged in form of a 2x4
 * matrix. Select either button or direction keys by writing to this
 * register, then read-out bit 0-3.
 *
 * Bit 7 - Not used
 * Bit 6 - Not used
 * Bit 5 - P15 Select Button Keys      (0=Select)
 * Bit 4 - P14 Select Direction Keys   (0=Select)
 * Bit 3 - P13 Input Down  or Start    (0=Pressed) (Read Only)
 * Bit 2 - P12 Input Up    or Select   (0=Pressed) (Read Only)
 * Bit 1 - P11 Input Left  or Button B (0=Pressed) (Read Only)
 * Bit 0 - P10 Input Right or Button A (0=Pressed) (Read Only)
 */

exports.JOYP = 0xff00;

/**
 * FF04 - DIV - Divider Register (R/W)
 *
 * This register is incremented at rate of 16384Hz (~16779Hz on SGB).
 * Writing any value to this register resets it to 00h.
 *
 * Note: The divider is affected by CGB double speed mode, and will
 * increment at 32768Hz in double speed.
 */
exports.DIV = 0xff04;

/**
 * FF05 - TIMA - Timer counter (R/W)
 *
 * This timer is incremented by a clock frequency specified by the TAC
 * register ($FF07). When the value overflows (gets bigger than FFh)
 * then it will be reset to the value specified in TMA (FF06), and an
 * interrupt will be requested, as described below.
 */
exports.TIMA = 0xff05;

/**
 * FF06 - TMA - Timer Modulo (R/W)
 *
 * When the TIMA overflows, this data will be loaded.
 */
exports.TMA = 0xff06;

/**
 * FF07 - TAC - Timer Control (R/W)
 *
 * Bit 2    - Timer Enable
 * Bits 1-0 - Input Clock Select
 *      00: CPU Clock / 1024 (DMG, CGB:   4096 Hz, SGB:   ~4194 Hz)
 *      01: CPU Clock / 16   (DMG, CGB: 262144 Hz, SGB: ~268400 Hz)
 *      10: CPU Clock / 64   (DMG, CGB:  65536 Hz, SGB:  ~67110 Hz)
 *      11: CPU Clock / 256  (DMG, CGB:  16384 Hz, SGB:  ~16780 Hz)
 *
 * Note: The "Timer Enable" bit only affects the timer, the divider is
 * ALWAYS counting.
 */
exports.TAC = 0xff07;

/**
 * FF0F - IF - Interrupt Flag (R/W)
 *
 * Bit 0: V-Blank  Interrupt Request (INT 40h)  (1=Request)
 * Bit 1: LCD STAT Interrupt Request (INT 48h)  (1=Request)
 * Bit 2: Timer    Interrupt Request (INT 50h)  (1=Request)
 * Bit 3: Serial   Interrupt Request (INT 58h)  (1=Request)
 * Bit 4: Joypad   Interrupt Request (INT 60h)  (1=Request)
 */
exports.IF = 0xff0f;

/**
 * FF40 - LCDC - LCD Control (R/W)
 *
 * Bit 7 - LCD Display Enable             (0=Off, 1=On)
 * Bit 6 - Window Tile Map Display Select (0=9800-9BFF, 1=9C00-9FFF)
 * Bit 5 - Window Display Enable          (0=Off, 1=On)
 * Bit 4 - BG & Window Tile Data Select   (0=8800-97FF, 1=8000-8FFF)
 * Bit 3 - BG Tile Map Display Select     (0=9800-9BFF, 1=9C00-9FFF)
 * Bit 2 - OBJ (Sprite) Size              (0=8x8, 1=8x16)
 * Bit 1 - OBJ (Sprite) Display Enable    (0=Off, 1=On)
 * Bit 0 - BG Display (for CGB see below) (0=Off, 1=On)
 */
exports.LCDC = 0xff40;

/**
 * FF41 - STAT - LCDC Status (R/W)
 *
 * Bit 6 - LYC=LY Coincidence Interrupt (1=Enable) (Read/Write)
 * Bit 5 - Mode 2 OAM Interrupt         (1=Enable) (Read/Write)
 * Bit 4 - Mode 1 V-Blank Interrupt     (1=Enable) (Read/Write)
 * Bit 3 - Mode 0 H-Blank Interrupt     (1=Enable) (Read/Write)
 * Bit 2 - Coincidence Flag  (0:LYC<>LY, 1:LYC=LY) (Read Only)
 * Bit 1-0 - Mode Flag       (Mode 0-3, see below) (Read Only)
 *           0: During H-Blank
 *           1: During V-Blank
 *           2: During Searching OAM-RAM
 *           3: During Transfering Data to LCD Driver
 */
exports.STAT = 0xff41;

/**
 * FF42 - SCY - Scroll Y (R/W)
 * FF43 - SCX - Scroll X (R/W)
 *
 * Specifies the position in the 256x256 pixels BG map (32x32 tiles) which
 * is to be displayed at the upper/left LCD display position.
 *
 * Values in range from 0-255 may be used for X/Y each, the video
 * controller automatically wraps back to the upper (left) position in BG
 * map when drawing exceeds the lower (right) border of the BG map area.
 */
exports.SCY = 0xff42;
exports.SCX = 0xff43;

/**
 * FF44 - LY - LCDC Y-Coordinate (R)
 *
 * The LY indicates the vertical line to which the present data is
 * transferred to the LCD Driver. The LY can take on any value between 0
 * through 153. The values between 144 and 153 indicate the V-Blank period.
 * Writing will reset the counter.
 */
exports.LY = 0xff44;

/**
 * FF45 - LYC - LY Compare (R/W)
 *
 * The gameboy permanently compares the value of the LYC and LY registers.
 * When both values are identical, the coincident bit in the STAT register
 * becomes set, and (if enabled) a STAT interrupt is requested.
 */
exports.LYC = 0xff45;

/**
 * FF46 - DMA - DMA Transfer and Start Address (W)
 *
 * Writing to this register launches a DMA transfer from ROM or RAM to OAM
 * memory (sprite attribute table). The written value specifies the transfer
 * source address divided by 100h, ie. source & destination are:
 *
 * Source:      XX00-XX9F   ;XX in range from 00-F1h
 * Destination: FE00-FE9F
 */
exports.DMA = 0xff46;

/**
 * FF47 - BGP - BG Palette Data (R/W) - Non CGB Mode Only
 *
 * This register assigns gray shades to the color numbers of the BG and
 * Window tiles.
 *
 * Bit 7-6 - Shade for Color Number 3
 * Bit 5-4 - Shade for Color Number 2
 * Bit 3-2 - Shade for Color Number 1
 * Bit 1-0 - Shade for Color Number 0
 *
 * The four possible gray shades are:
 * 0  White
 * 1  Light gray
 * 2  Dark gray
 * 3  Black
 *
 * In CGB Mode the Color Palettes are taken from CGB Palette Memory instead.
 */
exports.BGP = 0xff47;

/**
 * FF48 - OBP0 - Object Palette 0 Data (R/W) - Non CGB Mode Only
 *
 * This register assigns gray shades for sprite palette 0. It works exactly as
 * BGP (FF47), except that the lower two bits aren't used because sprite data
 * 00 is transparent.
 */
exports.OBP0 = 0xff48;

/**
 * FF49 - OBP1 - Object Palette 1 Data (R/W) - Non CGB Mode Only
 *
 * This register assigns gray shades for sprite palette 1. It works exactly as
 * BGP (FF47), except that the lower two bits aren't used because sprite data
 * 00 is transparent.
 */
exports.OBP1 = 0xff49;

/**
 * FF4A - WY - Window Y Position (R/W)
 * FF4B - WX - Window X Position minus 7 (R/W)
 *
 * Specifies the upper/left positions of the Window area. (The window is an
 * alternate background area which can be displayed above of the normal
 * background. OBJs (sprites) may be still displayed above or behind the
 * window, just as for normal BG.)
 * The window becomes visible (if enabled) when positions are set in range
 * WX=0..166, WY=0..143. A postion of WX=7, WY=0 locates the window at upper
 * left, it is then completly covering normal background.
 */
exports.WY = 0xff4a;
exports.WX = 0xff4b;

/**
 * FFFF - IE - Interrupt Enable (R/W)
 *
 * Bit 0: V-Blank  Interrupt Enable  (INT 40h)  (1=Enable)
 * Bit 1: LCD STAT Interrupt Enable  (INT 48h)  (1=Enable)
 * Bit 2: Timer    Interrupt Enable  (INT 50h)  (1=Enable)
 * Bit 3: Serial   Interrupt Enable  (INT 58h)  (1=Enable)
 * Bit 4: Joypad   Interrupt Enable  (INT 60h)  (1=Enable)
 */
exports.IE = 0xffff;

},{}],17:[function(require,module,exports){
'use strict';

module.exports = function (width, height) {
    var canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
};

},{}],18:[function(require,module,exports){
'use strict';

module.exports = function () {
  return function () {};
};

},{}],19:[function(require,module,exports){
'use strict';

Number.prototype.signed = function () {
    return this & 0x80 ? -((0xff & ~this) + 1) : this;
};

},{}],20:[function(require,module,exports){
'use strict';

var _typeof = typeof Symbol === "function" && typeof Symbol.iterator === "symbol" ? function (obj) { return typeof obj; } : function (obj) { return obj && typeof Symbol === "function" && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj; };

var _createClass = function () { function defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, descriptor.key, descriptor); } } return function (Constructor, protoProps, staticProps) { if (protoProps) defineProperties(Constructor.prototype, protoProps); if (staticProps) defineProperties(Constructor, staticProps); return Constructor; }; }();

function _possibleConstructorReturn(self, call) { if (!self) { throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); } return call && (typeof call === "object" || typeof call === "function") ? call : self; }

function _inherits(subClass, superClass) { if (typeof superClass !== "function" && superClass !== null) { throw new TypeError("Super expression must either be null or a function, not " + typeof superClass); } subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } }); if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass; }

function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }

var Serializable = function Serializable() {
    var opts = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : {};
    var T = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : function () {
        function _class() {
            _classCallCheck(this, _class);
        }

        return _class;
    }();
    return function (_T) {
        _inherits(_class2, _T);

        function _class2() {
            _classCallCheck(this, _class2);

            return _possibleConstructorReturn(this, (_class2.__proto__ || Object.getPrototypeOf(_class2)).apply(this, arguments));
        }

        _createClass(_class2, [{
            key: 'toJSON',
            value: function toJSON() {
                var _this2 = this;

                var exclude = opts.exclude,
                    include = opts.include;


                var exp = function exp() {
                    return true;
                };
                if (exclude) exp = function exp(v) {
                    return exclude.indexOf(v) < 0;
                };
                if (include) exp = function exp(v) {
                    return include.indexOf(v) > -1;
                };

                return Object.keys(this).filter(exp).reduce(function (obj, key) {
                    var value = void 0;

                    var prop = _this2[key];
                    if ('object' == (typeof prop === 'undefined' ? 'undefined' : _typeof(prop))) {
                        if ('function' == typeof prop.toJSON) {
                            value = prop.toJSON();
                        } else if ('Uint8Array' == prop.constructor.name) {
                            value = Array.from(_this2[key]);
                        }
                    } else value = _this2[key];

                    obj[key] = value;
                    return obj;
                }, {});
            }
        }, {
            key: 'fromJSON',
            value: function fromJSON(obj) {
                var _this3 = this;

                Object.keys(obj).filter(function (v) {
                    return _this3.hasOwnProperty(v);
                }).forEach(function (k) {
                    var p = _this3[k];
                    if ('object' == (typeof p === 'undefined' ? 'undefined' : _typeof(p)) && p.fromJSON) p.fromJSON(obj[k]);else _this3[k] = obj[k];
                });
            }
        }]);

        return _class2;
    }(T);
};

module.exports = Serializable;

},{}],21:[function(require,module,exports){
// Copyright Joyent, Inc. and other Node contributors.
//
// Permission is hereby granted, free of charge, to any person obtaining a
// copy of this software and associated documentation files (the
// "Software"), to deal in the Software without restriction, including
// without limitation the rights to use, copy, modify, merge, publish,
// distribute, sublicense, and/or sell copies of the Software, and to permit
// persons to whom the Software is furnished to do so, subject to the
// following conditions:
//
// The above copyright notice and this permission notice shall be included
// in all copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
// OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
// MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN
// NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
// DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
// OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
// USE OR OTHER DEALINGS IN THE SOFTWARE.

var objectCreate = Object.create || objectCreatePolyfill
var objectKeys = Object.keys || objectKeysPolyfill
var bind = Function.prototype.bind || functionBindPolyfill

function EventEmitter() {
  if (!this._events || !Object.prototype.hasOwnProperty.call(this, '_events')) {
    this._events = objectCreate(null);
    this._eventsCount = 0;
  }

  this._maxListeners = this._maxListeners || undefined;
}
module.exports = EventEmitter;

// Backwards-compat with node 0.10.x
EventEmitter.EventEmitter = EventEmitter;

EventEmitter.prototype._events = undefined;
EventEmitter.prototype._maxListeners = undefined;

// By default EventEmitters will print a warning if more than 10 listeners are
// added to it. This is a useful default which helps finding memory leaks.
var defaultMaxListeners = 10;

var hasDefineProperty;
try {
  var o = {};
  if (Object.defineProperty) Object.defineProperty(o, 'x', { value: 0 });
  hasDefineProperty = o.x === 0;
} catch (err) { hasDefineProperty = false }
if (hasDefineProperty) {
  Object.defineProperty(EventEmitter, 'defaultMaxListeners', {
    enumerable: true,
    get: function() {
      return defaultMaxListeners;
    },
    set: function(arg) {
      // check whether the input is a positive number (whose value is zero or
      // greater and not a NaN).
      if (typeof arg !== 'number' || arg < 0 || arg !== arg)
        throw new TypeError('"defaultMaxListeners" must be a positive number');
      defaultMaxListeners = arg;
    }
  });
} else {
  EventEmitter.defaultMaxListeners = defaultMaxListeners;
}

// Obviously not all Emitters should be limited to 10. This function allows
// that to be increased. Set to zero for unlimited.
EventEmitter.prototype.setMaxListeners = function setMaxListeners(n) {
  if (typeof n !== 'number' || n < 0 || isNaN(n))
    throw new TypeError('"n" argument must be a positive number');
  this._maxListeners = n;
  return this;
};

function $getMaxListeners(that) {
  if (that._maxListeners === undefined)
    return EventEmitter.defaultMaxListeners;
  return that._maxListeners;
}

EventEmitter.prototype.getMaxListeners = function getMaxListeners() {
  return $getMaxListeners(this);
};

// These standalone emit* functions are used to optimize calling of event
// handlers for fast cases because emit() itself often has a variable number of
// arguments and can be deoptimized because of that. These functions always have
// the same number of arguments and thus do not get deoptimized, so the code
// inside them can execute faster.
function emitNone(handler, isFn, self) {
  if (isFn)
    handler.call(self);
  else {
    var len = handler.length;
    var listeners = arrayClone(handler, len);
    for (var i = 0; i < len; ++i)
      listeners[i].call(self);
  }
}
function emitOne(handler, isFn, self, arg1) {
  if (isFn)
    handler.call(self, arg1);
  else {
    var len = handler.length;
    var listeners = arrayClone(handler, len);
    for (var i = 0; i < len; ++i)
      listeners[i].call(self, arg1);
  }
}
function emitTwo(handler, isFn, self, arg1, arg2) {
  if (isFn)
    handler.call(self, arg1, arg2);
  else {
    var len = handler.length;
    var listeners = arrayClone(handler, len);
    for (var i = 0; i < len; ++i)
      listeners[i].call(self, arg1, arg2);
  }
}
function emitThree(handler, isFn, self, arg1, arg2, arg3) {
  if (isFn)
    handler.call(self, arg1, arg2, arg3);
  else {
    var len = handler.length;
    var listeners = arrayClone(handler, len);
    for (var i = 0; i < len; ++i)
      listeners[i].call(self, arg1, arg2, arg3);
  }
}

function emitMany(handler, isFn, self, args) {
  if (isFn)
    handler.apply(self, args);
  else {
    var len = handler.length;
    var listeners = arrayClone(handler, len);
    for (var i = 0; i < len; ++i)
      listeners[i].apply(self, args);
  }
}

EventEmitter.prototype.emit = function emit(type) {
  var er, handler, len, args, i, events;
  var doError = (type === 'error');

  events = this._events;
  if (events)
    doError = (doError && events.error == null);
  else if (!doError)
    return false;

  // If there is no 'error' event listener then throw.
  if (doError) {
    if (arguments.length > 1)
      er = arguments[1];
    if (er instanceof Error) {
      throw er; // Unhandled 'error' event
    } else {
      // At least give some kind of context to the user
      var err = new Error('Unhandled "error" event. (' + er + ')');
      err.context = er;
      throw err;
    }
    return false;
  }

  handler = events[type];

  if (!handler)
    return false;

  var isFn = typeof handler === 'function';
  len = arguments.length;
  switch (len) {
      // fast cases
    case 1:
      emitNone(handler, isFn, this);
      break;
    case 2:
      emitOne(handler, isFn, this, arguments[1]);
      break;
    case 3:
      emitTwo(handler, isFn, this, arguments[1], arguments[2]);
      break;
    case 4:
      emitThree(handler, isFn, this, arguments[1], arguments[2], arguments[3]);
      break;
      // slower
    default:
      args = new Array(len - 1);
      for (i = 1; i < len; i++)
        args[i - 1] = arguments[i];
      emitMany(handler, isFn, this, args);
  }

  return true;
};

function _addListener(target, type, listener, prepend) {
  var m;
  var events;
  var existing;

  if (typeof listener !== 'function')
    throw new TypeError('"listener" argument must be a function');

  events = target._events;
  if (!events) {
    events = target._events = objectCreate(null);
    target._eventsCount = 0;
  } else {
    // To avoid recursion in the case that type === "newListener"! Before
    // adding it to the listeners, first emit "newListener".
    if (events.newListener) {
      target.emit('newListener', type,
          listener.listener ? listener.listener : listener);

      // Re-assign `events` because a newListener handler could have caused the
      // this._events to be assigned to a new object
      events = target._events;
    }
    existing = events[type];
  }

  if (!existing) {
    // Optimize the case of one listener. Don't need the extra array object.
    existing = events[type] = listener;
    ++target._eventsCount;
  } else {
    if (typeof existing === 'function') {
      // Adding the second element, need to change to array.
      existing = events[type] =
          prepend ? [listener, existing] : [existing, listener];
    } else {
      // If we've already got an array, just append.
      if (prepend) {
        existing.unshift(listener);
      } else {
        existing.push(listener);
      }
    }

    // Check for listener leak
    if (!existing.warned) {
      m = $getMaxListeners(target);
      if (m && m > 0 && existing.length > m) {
        existing.warned = true;
        var w = new Error('Possible EventEmitter memory leak detected. ' +
            existing.length + ' "' + String(type) + '" listeners ' +
            'added. Use emitter.setMaxListeners() to ' +
            'increase limit.');
        w.name = 'MaxListenersExceededWarning';
        w.emitter = target;
        w.type = type;
        w.count = existing.length;
        if (typeof console === 'object' && console.warn) {
          console.warn('%s: %s', w.name, w.message);
        }
      }
    }
  }

  return target;
}

EventEmitter.prototype.addListener = function addListener(type, listener) {
  return _addListener(this, type, listener, false);
};

EventEmitter.prototype.on = EventEmitter.prototype.addListener;

EventEmitter.prototype.prependListener =
    function prependListener(type, listener) {
      return _addListener(this, type, listener, true);
    };

function onceWrapper() {
  if (!this.fired) {
    this.target.removeListener(this.type, this.wrapFn);
    this.fired = true;
    switch (arguments.length) {
      case 0:
        return this.listener.call(this.target);
      case 1:
        return this.listener.call(this.target, arguments[0]);
      case 2:
        return this.listener.call(this.target, arguments[0], arguments[1]);
      case 3:
        return this.listener.call(this.target, arguments[0], arguments[1],
            arguments[2]);
      default:
        var args = new Array(arguments.length);
        for (var i = 0; i < args.length; ++i)
          args[i] = arguments[i];
        this.listener.apply(this.target, args);
    }
  }
}

function _onceWrap(target, type, listener) {
  var state = { fired: false, wrapFn: undefined, target: target, type: type, listener: listener };
  var wrapped = bind.call(onceWrapper, state);
  wrapped.listener = listener;
  state.wrapFn = wrapped;
  return wrapped;
}

EventEmitter.prototype.once = function once(type, listener) {
  if (typeof listener !== 'function')
    throw new TypeError('"listener" argument must be a function');
  this.on(type, _onceWrap(this, type, listener));
  return this;
};

EventEmitter.prototype.prependOnceListener =
    function prependOnceListener(type, listener) {
      if (typeof listener !== 'function')
        throw new TypeError('"listener" argument must be a function');
      this.prependListener(type, _onceWrap(this, type, listener));
      return this;
    };

// Emits a 'removeListener' event if and only if the listener was removed.
EventEmitter.prototype.removeListener =
    function removeListener(type, listener) {
      var list, events, position, i, originalListener;

      if (typeof listener !== 'function')
        throw new TypeError('"listener" argument must be a function');

      events = this._events;
      if (!events)
        return this;

      list = events[type];
      if (!list)
        return this;

      if (list === listener || list.listener === listener) {
        if (--this._eventsCount === 0)
          this._events = objectCreate(null);
        else {
          delete events[type];
          if (events.removeListener)
            this.emit('removeListener', type, list.listener || listener);
        }
      } else if (typeof list !== 'function') {
        position = -1;

        for (i = list.length - 1; i >= 0; i--) {
          if (list[i] === listener || list[i].listener === listener) {
            originalListener = list[i].listener;
            position = i;
            break;
          }
        }

        if (position < 0)
          return this;

        if (position === 0)
          list.shift();
        else
          spliceOne(list, position);

        if (list.length === 1)
          events[type] = list[0];

        if (events.removeListener)
          this.emit('removeListener', type, originalListener || listener);
      }

      return this;
    };

EventEmitter.prototype.removeAllListeners =
    function removeAllListeners(type) {
      var listeners, events, i;

      events = this._events;
      if (!events)
        return this;

      // not listening for removeListener, no need to emit
      if (!events.removeListener) {
        if (arguments.length === 0) {
          this._events = objectCreate(null);
          this._eventsCount = 0;
        } else if (events[type]) {
          if (--this._eventsCount === 0)
            this._events = objectCreate(null);
          else
            delete events[type];
        }
        return this;
      }

      // emit removeListener for all listeners on all events
      if (arguments.length === 0) {
        var keys = objectKeys(events);
        var key;
        for (i = 0; i < keys.length; ++i) {
          key = keys[i];
          if (key === 'removeListener') continue;
          this.removeAllListeners(key);
        }
        this.removeAllListeners('removeListener');
        this._events = objectCreate(null);
        this._eventsCount = 0;
        return this;
      }

      listeners = events[type];

      if (typeof listeners === 'function') {
        this.removeListener(type, listeners);
      } else if (listeners) {
        // LIFO order
        for (i = listeners.length - 1; i >= 0; i--) {
          this.removeListener(type, listeners[i]);
        }
      }

      return this;
    };

EventEmitter.prototype.listeners = function listeners(type) {
  var evlistener;
  var ret;
  var events = this._events;

  if (!events)
    ret = [];
  else {
    evlistener = events[type];
    if (!evlistener)
      ret = [];
    else if (typeof evlistener === 'function')
      ret = [evlistener.listener || evlistener];
    else
      ret = unwrapListeners(evlistener);
  }

  return ret;
};

EventEmitter.listenerCount = function(emitter, type) {
  if (typeof emitter.listenerCount === 'function') {
    return emitter.listenerCount(type);
  } else {
    return listenerCount.call(emitter, type);
  }
};

EventEmitter.prototype.listenerCount = listenerCount;
function listenerCount(type) {
  var events = this._events;

  if (events) {
    var evlistener = events[type];

    if (typeof evlistener === 'function') {
      return 1;
    } else if (evlistener) {
      return evlistener.length;
    }
  }

  return 0;
}

EventEmitter.prototype.eventNames = function eventNames() {
  return this._eventsCount > 0 ? Reflect.ownKeys(this._events) : [];
};

// About 1.5x faster than the two-arg version of Array#splice().
function spliceOne(list, index) {
  for (var i = index, k = i + 1, n = list.length; k < n; i += 1, k += 1)
    list[i] = list[k];
  list.pop();
}

function arrayClone(arr, n) {
  var copy = new Array(n);
  for (var i = 0; i < n; ++i)
    copy[i] = arr[i];
  return copy;
}

function unwrapListeners(arr) {
  var ret = new Array(arr.length);
  for (var i = 0; i < ret.length; ++i) {
    ret[i] = arr[i].listener || arr[i];
  }
  return ret;
}

function objectCreatePolyfill(proto) {
  var F = function() {};
  F.prototype = proto;
  return new F;
}
function objectKeysPolyfill(obj) {
  var keys = [];
  for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) {
    keys.push(k);
  }
  return k;
}
function functionBindPolyfill(context) {
  var fn = this;
  return function () {
    return fn.apply(context, arguments);
  };
}

},{}],22:[function(require,module,exports){
(function (process){
// Generated by CoffeeScript 1.12.2
(function() {
  var getNanoSeconds, hrtime, loadTime, moduleLoadTime, nodeLoadTime, upTime;

  if ((typeof performance !== "undefined" && performance !== null) && performance.now) {
    module.exports = function() {
      return performance.now();
    };
  } else if ((typeof process !== "undefined" && process !== null) && process.hrtime) {
    module.exports = function() {
      return (getNanoSeconds() - nodeLoadTime) / 1e6;
    };
    hrtime = process.hrtime;
    getNanoSeconds = function() {
      var hr;
      hr = hrtime();
      return hr[0] * 1e9 + hr[1];
    };
    moduleLoadTime = getNanoSeconds();
    upTime = process.uptime() * 1e9;
    nodeLoadTime = moduleLoadTime - upTime;
  } else if (Date.now) {
    module.exports = function() {
      return Date.now() - loadTime;
    };
    loadTime = Date.now();
  } else {
    module.exports = function() {
      return new Date().getTime() - loadTime;
    };
    loadTime = new Date().getTime();
  }

}).call(this);



}).call(this,require('_process'))

},{"_process":23}],23:[function(require,module,exports){
// shim for using process in browser
var process = module.exports = {};

// cached from whatever global is present so that test runners that stub it
// don't break things.  But we need to wrap it in a try catch in case it is
// wrapped in strict mode code which doesn't define any globals.  It's inside a
// function because try/catches deoptimize in certain engines.

var cachedSetTimeout;
var cachedClearTimeout;

function defaultSetTimout() {
    throw new Error('setTimeout has not been defined');
}
function defaultClearTimeout () {
    throw new Error('clearTimeout has not been defined');
}
(function () {
    try {
        if (typeof setTimeout === 'function') {
            cachedSetTimeout = setTimeout;
        } else {
            cachedSetTimeout = defaultSetTimout;
        }
    } catch (e) {
        cachedSetTimeout = defaultSetTimout;
    }
    try {
        if (typeof clearTimeout === 'function') {
            cachedClearTimeout = clearTimeout;
        } else {
            cachedClearTimeout = defaultClearTimeout;
        }
    } catch (e) {
        cachedClearTimeout = defaultClearTimeout;
    }
} ())
function runTimeout(fun) {
    if (cachedSetTimeout === setTimeout) {
        //normal enviroments in sane situations
        return setTimeout(fun, 0);
    }
    // if setTimeout wasn't available but was latter defined
    if ((cachedSetTimeout === defaultSetTimout || !cachedSetTimeout) && setTimeout) {
        cachedSetTimeout = setTimeout;
        return setTimeout(fun, 0);
    }
    try {
        // when when somebody has screwed with setTimeout but no I.E. maddness
        return cachedSetTimeout(fun, 0);
    } catch(e){
        try {
            // When we are in I.E. but the script has been evaled so I.E. doesn't trust the global object when called normally
            return cachedSetTimeout.call(null, fun, 0);
        } catch(e){
            // same as above but when it's a version of I.E. that must have the global object for 'this', hopfully our context correct otherwise it will throw a global error
            return cachedSetTimeout.call(this, fun, 0);
        }
    }


}
function runClearTimeout(marker) {
    if (cachedClearTimeout === clearTimeout) {
        //normal enviroments in sane situations
        return clearTimeout(marker);
    }
    // if clearTimeout wasn't available but was latter defined
    if ((cachedClearTimeout === defaultClearTimeout || !cachedClearTimeout) && clearTimeout) {
        cachedClearTimeout = clearTimeout;
        return clearTimeout(marker);
    }
    try {
        // when when somebody has screwed with setTimeout but no I.E. maddness
        return cachedClearTimeout(marker);
    } catch (e){
        try {
            // When we are in I.E. but the script has been evaled so I.E. doesn't  trust the global object when called normally
            return cachedClearTimeout.call(null, marker);
        } catch (e){
            // same as above but when it's a version of I.E. that must have the global object for 'this', hopfully our context correct otherwise it will throw a global error.
            // Some versions of I.E. have different rules for clearTimeout vs setTimeout
            return cachedClearTimeout.call(this, marker);
        }
    }



}
var queue = [];
var draining = false;
var currentQueue;
var queueIndex = -1;

function cleanUpNextTick() {
    if (!draining || !currentQueue) {
        return;
    }
    draining = false;
    if (currentQueue.length) {
        queue = currentQueue.concat(queue);
    } else {
        queueIndex = -1;
    }
    if (queue.length) {
        drainQueue();
    }
}

function drainQueue() {
    if (draining) {
        return;
    }
    var timeout = runTimeout(cleanUpNextTick);
    draining = true;

    var len = queue.length;
    while(len) {
        currentQueue = queue;
        queue = [];
        while (++queueIndex < len) {
            if (currentQueue) {
                currentQueue[queueIndex].run();
            }
        }
        queueIndex = -1;
        len = queue.length;
    }
    currentQueue = null;
    draining = false;
    runClearTimeout(timeout);
}

process.nextTick = function (fun) {
    var args = new Array(arguments.length - 1);
    if (arguments.length > 1) {
        for (var i = 1; i < arguments.length; i++) {
            args[i - 1] = arguments[i];
        }
    }
    queue.push(new Item(fun, args));
    if (queue.length === 1 && !draining) {
        runTimeout(drainQueue);
    }
};

// v8 likes predictible objects
function Item(fun, array) {
    this.fun = fun;
    this.array = array;
}
Item.prototype.run = function () {
    this.fun.apply(null, this.array);
};
process.title = 'browser';
process.browser = true;
process.env = {};
process.argv = [];
process.version = ''; // empty string to avoid regexp issues
process.versions = {};

function noop() {}

process.on = noop;
process.addListener = noop;
process.once = noop;
process.off = noop;
process.removeListener = noop;
process.removeAllListeners = noop;
process.emit = noop;
process.prependListener = noop;
process.prependOnceListener = noop;

process.listeners = function (name) { return [] }

process.binding = function (name) {
    throw new Error('process.binding is not supported');
};

process.cwd = function () { return '/' };
process.chdir = function (dir) {
    throw new Error('process.chdir is not supported');
};
process.umask = function() { return 0; };

},{}],24:[function(require,module,exports){
(function (global){
var now = require('performance-now')
  , root = typeof window === 'undefined' ? global : window
  , vendors = ['moz', 'webkit']
  , suffix = 'AnimationFrame'
  , raf = root['request' + suffix]
  , caf = root['cancel' + suffix] || root['cancelRequest' + suffix]

for(var i = 0; !raf && i < vendors.length; i++) {
  raf = root[vendors[i] + 'Request' + suffix]
  caf = root[vendors[i] + 'Cancel' + suffix]
      || root[vendors[i] + 'CancelRequest' + suffix]
}

// Some versions of FF have rAF but not cAF
if(!raf || !caf) {
  var last = 0
    , id = 0
    , queue = []
    , frameDuration = 1000 / 60

  raf = function(callback) {
    if(queue.length === 0) {
      var _now = now()
        , next = Math.max(0, frameDuration - (_now - last))
      last = next + _now
      setTimeout(function() {
        var cp = queue.slice(0)
        // Clear queue here to prevent
        // callbacks from appending listeners
        // to the current frame's queue
        queue.length = 0
        for(var i = 0; i < cp.length; i++) {
          if(!cp[i].cancelled) {
            try{
              cp[i].callback(last)
            } catch(e) {
              setTimeout(function() { throw e }, 0)
            }
          }
        }
      }, Math.round(next))
    }
    queue.push({
      handle: ++id,
      callback: callback,
      cancelled: false
    })
    return id
  }

  caf = function(handle) {
    for(var i = 0; i < queue.length; i++) {
      if(queue[i].handle === handle) {
        queue[i].cancelled = true
      }
    }
  }
}

module.exports = function(fn) {
  // Wrap in a new function to prevent
  // `cancel` potentially being assigned
  // to the native rAF function
  return raf.call(root, fn)
}
module.exports.cancel = function() {
  caf.apply(root, arguments)
}
module.exports.polyfill = function(object) {
  if (!object) {
    object = root;
  }
  object.requestAnimationFrame = raf
  object.cancelAnimationFrame = caf
}

}).call(this,typeof global !== "undefined" ? global : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : {})

},{"performance-now":22}]},{},[9])(9)
});

//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm5vZGVfbW9kdWxlcy9icm93c2VyLXBhY2svX3ByZWx1ZGUuanMiLCJsaWIvY2FydC9jYXJ0LmpzIiwibGliL2NhcnQvaGVhZGVycy5qcyIsImxpYi9jYXJ0L21lbW9yeS9pbnB1dC5qcyIsImxpYi9jYXJ0L21lbW9yeS9tZW1vcnkuanMiLCJsaWIvY2FydC9tZW1vcnkvcm9tLW9ubHkuanMiLCJsaWIvY3B1L2NwdS5qcyIsImxpYi9jcHUvb3Bjb2Rlcy5qcyIsImxpYi9jcHUvdGltZXIuanMiLCJsaWIvZ2FtZWJveS5qcyIsImxpYi9ncHUvaW5wdXQuanMiLCJsaWIvZ3B1L2xjZC5qcyIsImxpYi9ncHUvdmlkZW8uanMiLCJsaWIvaW50ZXJydXB0cy5qcyIsImxpYi9qb3lwYWQuanMiLCJsaWIvbW11LmpzIiwibGliL3JlZ2lzdGVycy5qcyIsImxpYi9zaGltcy9jYW52YXMuanMiLCJsaWIvc2hpbXMvZGVidWcuanMiLCJsaWIvdXRpbC9udW1iZXIuanMiLCJsaWIvdXRpbC9zZXJpYWxpemFibGUuanMiLCJub2RlX21vZHVsZXMvZXZlbnRzL2V2ZW50cy5qcyIsIm5vZGVfbW9kdWxlcy9wZXJmb3JtYW5jZS1ub3cvbGliL3BlcmZvcm1hbmNlLW5vdy5qcyIsIm5vZGVfbW9kdWxlcy9wcm9jZXNzL2Jyb3dzZXIuanMiLCJub2RlX21vZHVsZXMvcmFmL2luZGV4LmpzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBO0FDQUE7Ozs7Ozs7Ozs7OztBQUVBLElBQU0sUUFBUSxRQUFRLE9BQVIsRUFBaUIsY0FBakIsQ0FBZDtBQUNBLElBQU0sZUFBZSxRQUFRLHNCQUFSLENBQXJCO0FBQ0EsSUFBTSxTQUFTLFFBQVEsaUJBQVIsQ0FBZjs7ZUFDc0IsUUFBUSxXQUFSLEM7SUFBZCxTLFlBQUEsUzs7QUFHUixJQUFNLGdCQUFnQixTQUFoQixhQUFnQixDQUFDLElBQUQsRUFBTyxLQUFQLEVBQWMsR0FBZDtBQUFBLFdBQXNCLE9BQ3ZDLFlBRHVDLGtDQUN2QixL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VSxDQUFDLFFBQUQsRUFBVyxTQUFTLEdBQVQsRUFBYyxHQUFkLENBQVgsQ0FBVjs7QUFFQSxFQUFFLElBQUYsSUFBVSxDQUFDLFFBQUQsRUFBVyxTQUFTLEdBQVQsRUFBYyxHQUFkLENBQVgsQ0FBVjtBQUNBLEVBQUUsSUFBRixJQUFVLENBQUMsUUFBRCxFQUFXLFNBQVMsR0FBVCxFQUFjLEdBQWQsQ0FBWCxDQUFWO0FBQ0EsRUFBRSxJQUFGLElBQVUsQ0FBQyxRQUFELEVBQVcsU0FBUyxHQUFULEVBQWMsR0FBZCxDQUFYLENBQVY7QUFDQSxFQUFFLElBQUYsSUFBVSxDQUFDLFFBQUQsRUFBVyxTQUFTLEdBQVQsRUFBYyxHQUFkLENBQVgsQ0FBVjtBQUNBLEVBQUUsSUFBRixJQUFVLENBQUMsUUFBRCxFQUFXLFNBQVMsR0FBVCxFQUFjLEdBQWQsQ0FBWCxDQUFWO0FBQ0EsRUFBRSxJQUFGLElBQVUsQ0FBQyxRQUFELEVBQVcsU0FBUyxHQUFULEVBQWMsR0FBZCxDQUFYLENBQVY7O0FBRUEsRUFBRSxJQUFGLElBQVUsQ0FBQyxRQUFELEVBQVcsU0FBUyxHQUFULEVBQWMsR0FBZCxDQUFYLENBQVY7QUFDQSxFQUFFLElBQUYsSUFBVSxDQUFDLFFBQUQsRUFBVyxTQUFTLEdBQVQsRUFBYyxHQUFkLENBQVgsQ0FBVjtBQUNBLEVBQUUsSUFBRixJQUFVLENBQUMsUUFBRCxFQUFXLFNBQVMsR0FBVCxFQUFjLEdBQWQsQ0FBWCxDQUFWO0FBQ0EsRUFBRSxJQUFGLElBQVUsQ0FBQyxRQUFELEVBQVcsU0FBUyxHQUFULEVBQWMsR0FBZCxDQUFYLENBQVY7QUFDQSxFQUFFLElBQUYsSUFBVSxDQUFDLFFBQUQsRUFBVyxTQUFTLEdBQVQsRUFBYyxHQUFkLENBQVgsQ0FBVjtBQUNBLEVBQUUsSUFBRixJQUFVLENBQUMsUUFBRCxFQUFXLFNBQVMsR0FBVCxFQUFjLEdBQWQsQ0FBWCxDQUFWOztBQUVBLEVBQUUsSUFBRixJQUFVLENBQUMsUUFBRCxFQUFXLFNBQVMsR0FBVCxFQUFjLEdBQWQsQ0FBWCxDQUFWO0FBQ0EsRUFBRSxJQUFGLElBQVUsQ0FBQyxRQUFELEVBQVcsU0FBUyxHQUFULEVBQWMsR0FBZCxDQUFYLENBQVY7QUFDQSxFQUFFLElBQUYsSUFBVSxDQUFDLFFBQUQsRUFBVyxTQUFTLEdBQVQsRUFBYyxHQUFkLENBQVgsQ0FBVjtBQUNBLEVBQUUsSUFBRixJQUFVLENBQUMsUUFBRCxFQUFXLFNBQVMsR0FBVCxFQUFjLEdBQWQsQ0FBWCxDQUFWO0FBQ0EsRUFBRSxJQUFGLElBQVUsQ0FBQyxRQUFELEVBQVcsU0FBUyxHQUFULEVBQWMsR0FBZCxDQUFYLENBQVY7QUFDQSxFQUFFLElBQUYsSUFBVSxDQUFDLFFBQUQsRUFBVyxTQUFTLEdBQVQsRUFBYyxHQUFkLENBQVgsQ0FBVjs7QUFFQSxFQUFFLElBQUYsSUFBVSxDQUFDLFFBQUQsRUFBVyxTQUFTLEdBQVQsRUFBYyxHQUFkLENBQVgsQ0FBVjtBQUNBLEVBQUUsSUFBRixJQUFVLENBQUMsUUFBRCxFQUFXLFNBQVMsR0FBVCxFQUFjLEdBQWQsQ0FBWCxDQUFWO0FBQ0EsRUFBRSxJQUFGLElBQVUsQ0FBQyxRQUFELEVBQVcsU0FBUyxHQUFULEVBQWMsR0FBZCxDQUFYLENBQVY7QUFDQSxFQUFFLElBQUYsSUFBVSxDQUFDLFFBQUQsRUFBVyxTQUFTLEdBQVQsRUFBYyxHQUFkLENBQVgsQ0FBVjtBQUNBLEVBQUUsSUFBRixJQUFVLENBQUMsUUFBRCxFQUFXLFNBQVMsR0FBVCxFQUFjLEdBQWQsQ0FBWCxDQUFWO0FBQ0EsRUFBRSxJQUFGLElBQVUsQ0FBQyxRQUFELEVBQVcsU0FBUyxHQUFULEVBQWMsR0FBZCxDQUFYLENBQVY7O0FBRUEsRUFBRSxJQUFGLElBQVUsQ0FBQyxRQUFELEVBQVcsU0FBUyxHQUFULEVBQWMsR0FBZCxDQUFYLENBQVY7QUFDQSxFQUFFLElBQUYsSUFBVSxDQUFDLFFBQUQsRUFBVyxTQUFTLEdBQVQsRUFBYyxHQUFkLENBQVgsQ0FBVjtBQUNBLEVBQUUsSUFBRixJQUFVLENBQUMsUUFBRCxFQUFXLFNBQVMsR0FBVCxFQUFjLEdBQWQsQ0FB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QUEsQ0FBaEI7O0FBT0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7O0FBRUEsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7O0FBRUEsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7O0FBRUEsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7O0FBRUEsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7O0FBRUEsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7O0FBRUEsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7O0FBRUEsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7O0FBRUEsSUFBTSxZQUFZLFNBQVosU0FBWSxDQUFDLENBQUQ7QUFBQSxXQUFPLFVBQVUsR0FBVixFQUFlLEdBQWYsRUFBb0I7QUFDekMsWUFBSSxHQUFKLEVBQVMsQ0FBVCxFQUFZLElBQUksUUFBSixDQUFhLElBQUksRUFBakIsQ0FBWjtBQUNBLFlBQUksRUFBSixJQUFVLENBQVY7O0FBRUEsZUFBTyxFQUFQO0FBQ0gsS0FMaUI7QUFBQSxDQUFsQjs7QUFPQSxJQUFJLElBQUosSUFBWSxDQUFDLFlBQUQsRUFBZSxVQUFVLENBQVYsQ0FBZixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxZQUFELEVBQWUsVUFBVSxDQUFWLENBQWYsQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsWUFBRCxFQUFlLFVBQVUsQ0FBVixDQUFmLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFlBQUQsRUFBZSxVQUFVLENBQVYsQ0FBZixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxZQUFELEVBQWUsVUFBVSxDQUFWLENBQWYsQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsWUFBRCxFQUFlLFVBQVUsQ0FBVixDQUFmLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFlBQUQsRUFBZSxVQUFVLENBQVYsQ0FBZixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxZQUFELEVBQWUsVUFBVSxDQUFWLENBQWYsQ0FBWjs7QUFFQTs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBcUJBLElBQU0sVUFBVSxTQUFWLE9BQVUsQ0FBQyxDQUFELEVBQUksQ0FBSjtBQUFBLFdBQVUsVUFBVSxHQUFWLEVBQWU7QUFDckMsWUFBSSxDQUFKLEtBQVUsS0FBSyxDQUFmO0FBQ0EsWUFBSSxFQUFKLElBQVUsQ0FBVjs7QUFFQSxlQUFPLENBQVA7QUFDSCxLQUxlO0FBQUEsQ0FBaEI7O0FBT0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7O0FBRUEsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7O0FBRUEsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7O0FBRUEsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7O0FBRUEsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7O0FBRUEsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7O0FBRUEsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7O0FBRUEsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7O0FBRUEsSUFBTSxZQUFZLFNBQVosU0FBWSxDQUFDLENBQUQ7QUFBQSxXQUFPLFVBQVUsR0FBVixFQUFlLEdBQWYsRUFBb0I7QUFDekMsWUFBSSxTQUFKLENBQWMsSUFBSSxFQUFsQixFQUFzQixJQUFJLFFBQUosQ0FBYSxJQUFJLEVBQWpCLElBQXdCLEtBQUssQ0FBbkQ7QUFDQSxZQUFJLEVBQUosSUFBVSxDQUFWOztBQUVBLGVBQU8sRUFBUDtBQUNILEtBTGlCO0FBQUEsQ0FBbEI7O0FBT0EsSUFBSSxJQUFKLElBQVksQ0FBQyxZQUFELEVBQWUsVUFBVSxDQUFWLENBQWYsQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsWUFBRCxFQUFlLFVBQVUsQ0FBVixDQUFmLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFlBQUQsRUFBZSxVQUFVLENBQVYsQ0FBZixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxZQUFELEVBQWUsVUFBVSxDQUFWLENBQWYsQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsWUFBRCxFQUFlLFVBQVUsQ0FBVixDQUFmLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFlBQUQsRUFBZSxVQUFVLENBQVYsQ0FBZixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxZQUFELEVBQWUsVUFBVSxDQUFWLENBQWYsQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsWUFBRCxFQUFlLFVBQVUsQ0FBVixDQUFmLENBQVo7O0FBRUE7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQXFCQSxJQUFNLFVBQVUsU0FBVixPQUFVLENBQUMsQ0FBRCxFQUFJLENBQUo7QUFBQSxXQUFVLFVBQVUsR0FBVixFQUFlO0FBQ3JDLFlBQUksQ0FBSixLQUFVLEVBQUUsS0FBSyxDQUFQLENBQVY7QUFDQSxZQUFJLEVBQUosSUFBVSxDQUFWOztBQUVBLGVBQU8sQ0FBUDtBQUNILEtBTGU7QUFBQSxDQUFoQjs7QUFPQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjs7QUFFQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjs7QUFFQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjs7QUFFQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjs7QUFFQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjs7QUFFQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjs7QUFFQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjs7QUFFQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNBQUQsRUFBWSxRQUFRLENBQVIsRUFBVyxHQUFYLENBQVosQ0FBWjtBQUNBLElBQUksSUFBSixJQUFZLENBQUMsU0FBRCxFQUFZLFFBQVEsQ0FBUixFQUFXLEdBQVgsQ0FBWixDQUFaO0FBQ0EsSUFBSSxJQUFKLElBQVksQ0FBQyxTQUFELEVBQVksUUFBUSxDQUFSLEVBQVcsR0FBWCxDQUFaLENBQVo7QUFDQSxJQUFJLElBQUosSUFBWSxDQUFDLFNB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QUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOzs7QUN2Z0JBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBOzs7O0FDcENBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7OztBQ3hMQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQTtBQUNBO0FBQ0E7QUFDQSIsImZpbGUiOiJnZW5lcmF0ZWQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlc0NvbnRlbnQiOlsiKGZ1bmN0aW9uKCl7ZnVuY3Rpb24gcihlLG4sdCl7ZnVuY3Rpb24gbyhpLGYpe2lmKCFuW2ldKXtpZighZVtpXSl7dmFyIGM9XCJmdW5jdGlvblwiPT10eXBlb2YgcmVxdWlyZSYmcmVxdWlyZTtpZighZiYmYylyZXR1cm4gYyhpLCEwKTtpZih1KXJldHVybiB1KGksITApO3ZhciBhPW5ldyBFcnJvcihcIkNhbm5vdCBmaW5kIG1vZHVsZSAnXCIraStcIidcIik7dGhyb3cgYS5jb2RlPVwiTU9EVUxFX05PVF9GT1VORFwiLGF9dmFyIHA9bltpXT17ZXhwb3J0czp7fX07ZVtpXVswXS5jYWxsKHAuZXhwb3J0cyxmdW5jdGlvbihyKXt2YXIgbj1lW2ldWzFdW3JdO3JldHVybiBvKG58fHIpfSxwLHAuZXhwb3J0cyxyLGUsbix0KX1yZXR1cm4gbltpXS5leHBvcnRzfWZvcih2YXIgdT1cImZ1bmN0aW9uXCI9PXR5cGVvZiByZXF1aXJlJiZyZXF1aXJlLGk9MDtpPHQubGVuZ3RoO2krKylvKHRbaV0pO3JldHVybiBvfXJldHVybiByfSkoKSIsIid1c2Ugc3RyaWN0JztcblxuY29uc3QgZGVidWcgPSByZXF1aXJlKCdkZWJ1ZycpKCdnYW1lYm95OmNhcnQnKTtcbmNvbnN0IFNlcmlhbGl6YWJsZSA9IHJlcXVpcmUoJy4uL3V0aWwvc2VyaWFsaXphYmxlJyk7XG5jb25zdCBNZW1vcnkgPSByZXF1aXJlKCcuL21lbW9yeS9tZW1vcnknKTtcbmNvbnN0IHsgQ0FSVF9UWVBFIH0gPSByZXF1aXJlKCcuL2hlYWRlcnMnKTtcblxuXG5jb25zdCBzbGljZVRvU3RyaW5nID0gKGRhdGEsIGJlZ2luLCBlbmQpID0+IFN0cmluZ1xuICAgIC5mcm9tQ2hhckNvZGUoLi4uZGF0YS5zbGljZShiZWdpbiwgZW5kKSlcbiAgICAucmVwbGFjZSgvXFwwL2csICcnKTtcblxuY2xhc3MgQ2FydCBleHRlbmRzIFNlcmlhbGl6YWJsZSgpIHtcbiAgICBjb25zdHJ1Y3RvciAoYnVmZmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG5cbiAgICAgICAgY29uc3QgZGF0YSA9IG5ldyBVaW50OEFycmF5KGJ1ZmZlcik7XG5cbiAgICAgICAgLy8gQ2FydHJpZGdlIEhlYWRlclxuXG4gICAgICAgIHRoaXMudGl0bGUgPSBzbGljZVRvU3RyaW5nKGRhdGEsIDB4MDEzNCwgMHgwMTQzKTtcbiAgICAgICAgdGhpcy50eXBlID0gZGF0YVsweDAxNDddO1xuICAgICAgICB0aGlzLnR5cGVEZXNjcmlwdGlvbiA9IENBUlRfVFlQRVt0aGlzLnR5cGVdO1xuICAgICAgICB0aGlzLnJvbVNpemUgPSBkYXRhWzB4MDE0OF07XG4gICAgICAgIHRoaXMucmFtU2l6ZSA9IGRhdGFbMHgwMTQ5XTtcblxuICAgICAgICBkZWJ1ZygndGl0bGU6ICVzJywgdGhpcy50aXRsZSk7XG4gICAgICAgIGRlYnVnKCd0eXBlOiAlcycsIHRoaXMudHlwZSk7XG4gICAgICAgIGRlYnVnKCdyb21TaXplOiAlZCcsIHRoaXMucm9tU2l6ZSk7XG4gICAgICAgIGRlYnVnKCdyYW1TaXplOiAlZCcsIHRoaXMucmFtU2l6ZSk7XG5cbiAgICAgICAgdGhpcy5fbWVtb3J5ID0gbmV3IE1lbW9yeVt0aGlzLnR5cGVdKGRhdGEsIHRoaXMucm9tU2l6ZSwgdGhpcy5yYW1TaXplKTtcbiAgICB9XG5cbiAgICByZWFkQnl0ZSAoYWRkcikge1xuICAgICAgICByZXR1cm4gdGhpcy5fbWVtb3J5LnJlYWRCeXRlKGFkZHIpO1xuICAgIH1cblxuICAgIHdyaXRlQnl0ZSAoYWRkciwgdmFsKSB7XG4gICAgICAgIHJldHVybiB0aGlzLl9tZW1vcnkud3JpdGVCeXRlKGFkZHIsIHZhbCk7XG4gICAgfVxufVxuXG5tb2R1bGUuZXhwb3J0cyA9IENhcnQ7XG4iLCIndXNlIHN0cmljdCc7XG5cbi8qKlxuICogMDE0NyAtIENhcnRyaWRnZSBUeXBlXG4gKlxuICogU3BlY2lmaWVzIHdoaWNoIE1lbW9yeSBCYW5rIENvbnRyb2xsZXIgKGlmIGFueSkgaXMgdXNlZCBpbiB0aGUgY2FydHJpZGdlLFxuICogYW5kIGlmIGZ1cnRoZXIgZXh0ZXJuYWwgaGFyZHdhcmUgZXhpc3RzIGluIHRoZSBjYXJ0cmlkZ2UuXG4gKlxuICogMDBoICBST00gT05MWSAgICAgICAgICAgICAgICAgMTNoICBNQkMzK1JBTStCQVRURVJZXG4gKiAwMWggIE1CQzEgICAgICAgICAgICAgICAgICAgICAxNWggIE1CQzRcbiAqIDAyaCAgTUJDMStSQU0gICAgICAgICAgICAgICAgIDE2aCAgTUJDNCtSQU1cbiAqIDAzaCAgTUJDMStSQU0rQkFUVEVSWSAgICAgICAgIDE3aCAgTUJDNCtSQU0rQkFUVEVSWVxuICogMDVoICBNQkMyICAgICAgICAgICAgICAgICAgICAgMTloICBNQkM1XG4gKiAwNmggIE1CQzIrQkFUVEVSWSAgICAgICAgICAgICAxQWggIE1CQzUrUkFNXG4gKiAwOGggIFJPTStSQU0gICAgICAgICAgICAgICAgICAxQmggIE1CQzUrUkFNK0JBVFRFUllcbiAqIDA5aCAgUk9NK1JBTStCQVRURVJZICAgICAgICAgIDFDaCAgTUJDNStSVU1CTEVcbiAqIDBCaCAgTU1NMDEgICAgICAgICAgICAgICAgICAgIDFEaCAgTUJDNStSVU1CTEUrUkFNXG4gKiAwQ2ggIE1NTTAxK1JBTSAgICAgICAgICAgICAgICAxRWggIE1CQzUrUlVNQkxFK1JBTStCQVRURVJZXG4gKiAwRGggIE1NTTAxK1JBTStCQVRURVJZICAgICAgICBGQ2ggIFBPQ0tFVCBDQU1FUkFcbiAqIDBGaCAgTUJDMytUSU1FUitCQVRURVJZICAgICAgIEZEaCAgQkFOREFJIFRBTUE1XG4gKiAxMGggIE1CQzMrVElNRVIrUkFNK0JBVFRFUlkgICBGRWggIEh1QzNcbiAqIDExaCAgTUJDMyAgICAgICAgICAgICAgICAgICAgIEZGaCAgSHVDMStSQU0rQkFUVEVSWVxuICogMTJoICBNQkMzK1JBTVxuICovXG5cbmNvbnN0IENBUlRfVFlQRSA9IGV4cG9ydHMuQ0FSVF9UWVBFID0gW107XG5cbkNBUlRfVFlQRVswXSA9ICdST00gT05MWSc7XG5DQVJUX1RZUEVbMV0gPSAnTUJDMSc7XG5DQVJUX1RZUEVbMl0gPSAnTUJDMStSQU0nO1xuQ0FSVF9UWVBFWzNdID0gJ01CQzErUkFNK0JBVFRFUlknO1xuXG4vKipcbiAqIDAxNDggLSBST00gU2l6ZVxuICpcbiAqIFNwZWNpZmllcyB0aGUgUk9NIFNpemUgb2YgdGhlIGNhcnRyaWRnZS4gVHlwaWNhbGx5IGNhbGN1bGF0ZWQgYXNcbiAqIFwiMzJLQiBzaGwgTlwiLlxuICpcbiAqIDAwaCAtICAzMktCeXRlIChubyBST00gYmFua2luZylcbiAqIDAxaCAtICA2NEtCeXRlICg0IGJhbmtzKVxuICogMDJoIC0gMTI4S0J5dGUgKDggYmFua3MpXG4gKiAwM2ggLSAyNTZLQnl0ZSAoMTYgYmFua3MpXG4gKiAwNGggLSA1MTJLQnl0ZSAoMzIgYmFua3MpXG4gKiAwNWggLSAgIDFNQnl0ZSAoNjQgYmFua3MpICAtIG9ubHkgNjMgYmFua3MgdXNlZCBieSBNQkMxXG4gKiAwNmggLSAgIDJNQnl0ZSAoMTI4IGJhbmtzKSAtIG9ubHkgMTI1IGJhbmtzIHVzZWQgYnkgTUJDMVxuICogMDdoIC0gICA0TUJ5dGUgKDI1NiBiYW5rcylcbiAqIDUyaCAtIDEuMU1CeXRlICg3MiBiYW5rcylcbiAqIDUzaCAtIDEuMk1CeXRlICg4MCBiYW5rcylcbiAqIDU0aCAtIDEuNU1CeXRlICg5NiBiYW5rcylcbiAqL1xuXG5jb25zdCBST01fU0laRSA9IGV4cG9ydHMuUk9NX1NJWkUgPSBbXTtcblxuUk9NX1NJWkVbMF0gICAgPSAyO1xuUk9NX1NJWkVbMV0gICAgPSA0O1xuUk9NX1NJWkVbMl0gICAgPSA4O1xuUk9NX1NJWkVbM10gICAgPSAxNjtcblJPTV9TSVpFWzRdICAgID0gMzI7XG5ST01fU0laRVs1XSAgICA9IDY0O1xuUk9NX1NJWkVbNl0gICAgPSAxMjg7XG5ST01fU0laRVs3XSAgICA9IDI1NjtcblJPTV9TSVpFWzB4NTJdID0gNzI7XG5ST01fU0laRVsweDUzXSA9IDgwO1xuUk9NX1NJWkVbMHg1NF0gPSA5NjtcblxuLyoqXG4gKiAwMTQ5IC0gUkFNIFNpemVcbiAqXG4gKiBTcGVjaWZpZXMgdGhlIHNpemUgb2YgdGhlIGV4dGVybmFsIFJBTSBpbiB0aGUgY2FydHJpZGdlIChpZiBhbnkpLlxuICpcbiAqIDAwaCAtIE5vbmVcbiAqIDAxaCAtIDIgS0J5dGVzXG4gKiAwMmggLSA4IEtieXRlc1xuICogMDNoIC0gMzIgS0J5dGVzICg0IGJhbmtzIG9mIDhLQnl0ZXMgZWFjaClcbiAqIDA0aCAtIDEyOCBLQnl0ZXMgKDE2IGJhbmtzIG9mIDhLQnl0ZXMgZWFjaClcbiAqIDA1aCAtIDY0IEtCeXRlcyAoOCBiYW5rcyBvZiA4S0J5dGVzIGVhY2gpXG4gKlxuICogV2hlbiB1c2luZyBhIE1CQzIgY2hpcCAwMGggbXVzdCBiZSBzcGVjaWZpZWQgaW4gdGhpcyBlbnRyeSwgZXZlbiB0aG91Z2ggdGhlXG4gKiBNQkMyIGluY2x1ZGVzIGEgYnVpbHQtaW4gUkFNIG9mIDUxMiB4IDQgYml0c1xuICovXG5cbmNvbnN0IFJBTV9TSVpFID0gZXhwb3J0cy5SQU1fU0laRSA9IFtdO1xuXG5SQU1fU0laRVswXSA9IDA7XG5SQU1fU0laRVsxXSA9IDE7XG5SQU1fU0laRVsyXSA9IDE7XG5SQU1fU0laRVszXSA9IDQ7XG5SQU1fU0laRVs0XSA9IDE2O1xuUkFNX1NJWkVbNV0gPSA4O1xuIiwiJ3VzZSBzdHJpY3QnO1xuXG5jb25zdCBkZWJ1ZyA9IHJlcXVpcmUoJ2RlYnVnJykoJ2dhbWVib3k6Y2FydDptYmMxJyk7XG5jb25zdCBTZXJpYWxpemFibGUgPSByZXF1aXJlKCcuLi8uLi91dGlsL3NlcmlhbGl6YWJsZScpO1xuY29uc3QgeyBST01fU0laRSwgUkFNX1NJWkUgfSA9IHJlcXVpcmUoJy4uL2hlYWRlcnMnKTtcblxuY29uc3QgTklOVEVORE9fTE9HTyA9IFtcbiAgICAweGNlLCAweGVkLCAweDY2LCAweDY2LCAweGNjLCAweDBkLCAweDAwLCAweDBiLCAweDAzLCAweDczLCAweDAwLCAweDgzLFxuICAgIDB4MDAsIDB4MGMsIDB4MDAsIDB4MGQsIDB4MDAsIDB4MDgsIDB4MTEsIDB4MWYsIDB4ODgsIDB4ODksIDB4MDAsIDB4MGUsXG4gICAgMHhkYywgMHhjYywgMHg2ZSwgMHhlNiwgMHhkZCwgMHhkZCwgMHhkOSwgMHg5OSwgMHhiYiwgMHhiYiwgMHg2NywgMHg2MyxcbiAgICAweDZlLCAweDBlLCAweGVjLCAweGNjLCAweGRkLCAweGRjLCAweDk5LCAweDlmLCAweGJiLCAweGI5LCAweDMzLCAweDNlXG5dO1xuXG5mdW5jdGlvbiBpc011bHRpY2FydCAoZGF0YSwgcm9tU2l6ZSkge1xuICAgIGlmIChST01fU0laRVtyb21TaXplXSAhPSA2NCkge1xuICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgbGV0IGNvdW50ID0gMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGRhdGEubGVuZ3RoOyBpICs9IDB4NDAwMCkge1xuICAgICAgICBjb25zdCBvZmZzZXQgPSAweDEwNCArIGk7XG4gICAgICAgIGNvbnN0IGxvZ28gPSBkYXRhLnNsaWNlKG9mZnNldCwgb2Zmc2V0ICsgTklOVEVORE9fTE9HTy5sZW5ndGgpO1xuXG4gICAgICAgIGxldCBtYXRjaCA9IHRydWU7XG4gICAgICAgIGZvciAobGV0IGogPSAwOyBqIDwgbG9nby5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgbWF0Y2ggPSBtYXRjaCAmJiBkYXRhW29mZnNldCArIGpdID09IE5JTlRFTkRPX0xPR09bal07XG4gICAgICAgICAgICBpZiAoIW1hdGNoKSBicmVhaztcbiAgICAgICAgfVxuICAgICAgICBpZiAobWF0Y2gpIGNvdW50Kys7XG4gICAgfVxuICAgIHJldHVybiBjb3VudCA+IDE7XG59XG5cbmNvbnN0IGNyZWF0ZU1lbW9yeSA9IChjb3VudCwgc2l6ZSwgZGF0YSA9IFtdKSA9PiBuZXcgQXJyYXkoY291bnQpXG4gICAgLmZpbGwobnVsbClcbiAgICAubWFwKCh2LCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IG9mZnNldCA9IGkgKiBzaXplO1xuICAgICAgICBpZiAob2Zmc2V0ICsgc2l6ZSA8PSBkYXRhLmxlbmd0aCkge1xuICAgICAgICAgICAgcmV0dXJuIGRhdGEuc2xpY2Uob2Zmc2V0LCBvZmZzZXQgKyBzaXplKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gbmV3IFVpbnQ4QXJyYXkoc2l6ZSk7XG4gICAgfSk7XG5cbmNvbnN0IHdyYXAgPSAoYXJyYXksIGkpID0+IGFycmF5W2kgJiAoYXJyYXkubGVuZ3RoIC0gMSldO1xuXG5cbmNsYXNzIE1CQzEgZXh0ZW5kcyBTZXJpYWxpemFibGUoeyBleGNsdWRlOiBbJ19yb20nXSB9KSB7XG4gICAgY29uc3RydWN0b3IgKGRhdGEsIHJvbVNpemUsIHJhbVNpemUpIHtcbiAgICAgICAgc3VwZXIoKTtcblxuICAgICAgICB0aGlzLl9sYmFuayA9IDE7XG4gICAgICAgIHRoaXMuX2hiYW5rID0gMDtcbiAgICAgICAgdGhpcy5fcmFtRW5hYmxlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLl9pc011bHRpY2FydCA9IGlzTXVsdGljYXJ0KGRhdGEsIHJvbVNpemUpO1xuICAgICAgICB0aGlzLl9tb2RlID0gMDtcblxuICAgICAgICB0aGlzLl9yb20gPSBjcmVhdGVNZW1vcnkoUk9NX1NJWkVbcm9tU2l6ZV0sIDB4NDAwMCwgZGF0YSk7XG4gICAgICAgIHRoaXMuX3JhbSA9IGNyZWF0ZU1lbW9yeShSQU1fU0laRVtyYW1TaXplXSwgMHgyMDAwKTtcbiAgICB9XG5cbiAgICByZWFkQnl0ZSAoYWRkcikge1xuICAgICAgICBzd2l0Y2ggKGFkZHIgPj4gMTIpIHtcbiAgICAgICAgICAgIGNhc2UgMHgwOiBjYXNlIDB4MTpcbiAgICAgICAgICAgIGNhc2UgMHgyOiBjYXNlIDB4Mzoge1xuICAgICAgICAgICAgICAgIGxldCBiYW5rID0gMDtcbiAgICAgICAgICAgICAgICBpZiAodGhpcy5fbW9kZSA9PSAxKSB7XG4gICAgICAgICAgICAgICAgICAgIGlmICh0aGlzLl9pc011bHRpY2FydCkgYmFuayA9IHRoaXMuX2hiYW5rIDw8IDQ7XG4gICAgICAgICAgICAgICAgICAgIGVsc2UgYmFuayA9IHRoaXMuX2hiYW5rIDw8IDU7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIHJldHVybiB3cmFwKHRoaXMuX3JvbSwgYmFuaylbYWRkcl07XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBjYXNlIDB4NDogY2FzZSAweDU6XG4gICAgICAgICAgICBjYXNlIDB4NjogY2FzZSAweDc6IHtcbiAgICAgICAgICAgICAgICBsZXQgYmFuaztcbiAgICAgICAgICAgICAgICBpZiAodGhpcy5faXNNdWx0aWNhcnQpIHtcbiAgICAgICAgICAgICAgICAgICAgYmFuayA9IHRoaXMuX2xiYW5rICYgMHhmIHwgKHRoaXMuX2hiYW5rICYgMHgzKSA8PCA0O1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICAgIGJhbmsgPSB0aGlzLl9sYmFuayB8ICh0aGlzLl9oYmFuayA8PCA1KTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgcmV0dXJuIHdyYXAodGhpcy5fcm9tLCBiYW5rKVthZGRyICYgMHgzZmZmXTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGNhc2UgMHhhOiBjYXNlIDB4Yjoge1xuICAgICAgICAgICAgICAgIGlmICghdGhpcy5fcmFtRW5hYmxlZCkge1xuICAgICAgICAgICAgICAgICAgICBkZWJ1ZygnY2Fubm90IHJlYWQgcmFtIHdoaWxlIGRpc2FibGVkJyk7XG4gICAgICAgICAgICAgICAgICAgIHJldHVybiAweGZmO1xuICAgICAgICAgICAgICAgIH0gZWxzZSBpZiAodGhpcy5fcmFtLmxlbmd0aCA9PSAwKSB7XG4gICAgICAgICAgICAgICAgICAgIHRocm93IG5ldyBFcnJvcignY2Fubm90IHJlYWQgcmFtIGlmIG5vdCBjcmVhdGVkJyk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGxldCBiYW5rID0gMDtcbiAgICAgICAgICAgICAgICBpZiAodGhpcy5fbW9kZSA9PSAxKSBiYW5rID0gdGhpcy5faGJhbms7XG4gICAgICAgICAgICAgICAgcmV0dXJuIHdyYXAodGhpcy5fcmFtLCBiYW5rKVthZGRyICYgMHgxZmZmXTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHRocm93IG5ldyBFcnJvcihgdW5tYXBwZWQgYWRkcmVzcyAweCR7YWRkci50b1N0cmluZygxNil9YCk7XG4gICAgfVxuXG4gICAgd3JpdGVCeXRlIChhZGRyLCB2YWwpIHtcbiAgICAgICAgc3dpdGNoIChhZGRyID4+IDEyKSB7XG4gICAgICAgICAgICBjYXNlIDB4MDogY2FzZSAweDE6XG4gICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMuX3JhbUVuYWJsZWQgPSAodmFsICYgMHhmKSA9PSAweGE7XG4gICAgICAgICAgICBjYXNlIDB4MjogY2FzZSAweDM6XG4gICAgICAgICAgICAgICAgdmFsICY9IDB4MWY7XG4gICAgICAgICAgICAgICAgaWYgKHZhbCA9PSAwKSB2YWwgPSAxO1xuICAgICAgICAgICAgICAgIHJldHVybiB0aGlzLl9sYmFuayA9IHZhbDtcbiAgICAgICAgICAgIGNhc2UgMHg0OiBjYXNlIDB4NTpcbiAgICAgICAgICAgICAgICByZXR1cm4gdGhpcy5faGJhbmsgPSB2YWwgJiAzO1xuICAgICAgICAgICAgY2FzZSAweDY6IGNhc2UgMHg3OlxuICAgICAgICAgICAgICAgIHJldHVybiB0aGlzLl9tb2RlID0gdmFsICYgMTtcbiAgICAgICAgICAgIGNhc2UgMHhhOiBjYXNlIDB4Yjoge1xuICAgICAgICAgICAgICAgIGlmICghdGhpcy5fcmFtRW5hYmxlZCkge1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gZGVidWcoJ2Nhbm5vdCB3cml0ZSByYW0gd2hpbGUgZGlzYWJsZWQnKTtcbiAgICAgICAgICAgICAgICB9IGVsc2UgaWYgKHRoaXMuX3JhbS5sZW5ndGggPT0gMCkge1xuICAgICAgICAgICAgICAgICAgICB0aHJvdyBuZXcgRXJyb3IoJ2Nhbm5vdCB3cml0ZSByYW0gaWYgbm90IGNyZWF0ZWQnKTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgbGV0IGJhbmsgPSAwO1xuICAgICAgICAgICAgICAgIGlmICh0aGlzLl9tb2RlID09IDEpIGJhbmsgPSB0aGlzLl9oYmFuaztcbiAgICAgICAgICAgICAgICByZXR1cm4gd3JhcCh0aGlzLl9yYW0sIGJhbmspW2FkZHIgJiAweDFmZmZdID0gdmFsO1xuICAgICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgdGhyb3cgbmV3IEVycm9yKGB1bm1hcHBlZCBhZGRyZXNzIDB4JHthZGRyLnRvU3RyaW5nKDE2KX1gKTtcbiAgICB9XG59XG5cbm1vZHVsZS5leHBvcnRzID0gTUJDMTtcbiIsIid1c2Ugc3RyaWN0JztcblxuY29uc3QgbWVtb3J5ID0gKG5ldyBBcnJheSgweGZmKSkuZmlsbChmdW5jdGlvbiAoKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKCdVbnN1cHBvcnRlZCBtZW1vcnkgdHlwZScpO1xufSk7XG5cbm1lbW9yeVswXSA9IHJlcXVpcmUoJy4vcm9tLW9ubHknKTtcbm1lbW9yeVsxXSA9IG1lbW9yeVsyXSA9IG1lbW9yeVszXSA9IHJlcXVpcmUoJy4vbWJjMScpO1xuXG5tb2R1bGUuZXhwb3J0cyA9IG1lbW9yeTtcbiIsIid1c2Ugc3RyaWN0JztcblxuY29uc3QgZGVidWcgPSByZXF1aXJlKCdkZWJ1ZycpKCdnYW1lYm95OmNhcnQ6cm9tLW9ubHknKTtcbmNvbnN0IFNlcmlhbGl6YWJsZSA9IHJlcXVpcmUoJy4uLy4uL3V0aWwvc2VyaWFsaXphYmxlJyk7XG5cblxuY2xhc3MgUm9tT25seSBleHRlbmRzIFNlcmlhbGl6YWJsZSh7IGV4Y2x1ZGU6IFsnX3JvbSddIH0pIHtcbiAgICBjb25zdHJ1Y3RvciAoZGF0YSkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLl9yb20gPSBkYXRhLnNsaWNlKDAsIDB4ODAwMCk7XG4gICAgfVxuXG4gICAgcmVhZEJ5dGUgKGFkZHIpIHtcbiAgICAgICAgaWYgKGFkZHIgPCAweDgwMDApIHJldHVybiB0aGlzLl9yb21bYWRkcl07XG4gICAgICAgIHRocm93IG5ldyBFcnJvcihgdW5tYXBwZWQgYWRkcmVzcyAweCR7YWRkci50b1N0cmluZygxNil9YCk7XG4gICAgfVxuXG4gICAgd3JpdGVCeXRlIChhZGRyKSB7XG4gICAgICAgIGRlYnVnKCd3cml0aW5nIHRvIGFuIHVubWFwcGVkIGFkZHJlc3M6IDB4JXMnLCBhZGRyLnRvU3RyaW5nKDE2KSk7XG4gICAgfVxufVxuXG5tb2R1bGUuZXhwb3J0cyA9IFJvbU9ubHk7XG4iLCIndXNlIHN0cmljdCc7XG5cbmNvbnN0IGRlYnVnID0gcmVxdWlyZSgnZGVidWcnKSgnZ2FtZWJveTpjcHUnKTtcbmNvbnN0IGN5Y2xlID0gcmVxdWlyZSgnZGVidWcnKSgnZ2FtZWJveTpjcHU6Y3ljbGUnKTtcbmNvbnN0IGludCA9IHJlcXVpcmUoJ2RlYnVnJykoJ2dhbWVib3k6Y3B1OmludCcpO1xuY29uc3QgcmFmID0gcmVxdWlyZSgncmFmJyk7XG5jb25zdCBvcGNvZGVzID0gcmVxdWlyZSgnLi9vcGNvZGVzJyk7XG5jb25zdCBTZXJpYWxpemFibGUgPSByZXF1aXJlKCcuLi91dGlsL3NlcmlhbGl6YWJsZScpO1xuY29uc3QgeyBJTlRfNDAsIElOVF80OCwgSU5UXzUwLCBJTlRfNTgsIElOVF82MCB9ID0gcmVxdWlyZSgnLi4vaW50ZXJydXB0cycpO1xuXG5jb25zdCBNQVhfRlJBTUVfQ1lDTEVTID0gNjk5MDU7XG5cbmNvbnN0IGV4Y2x1ZGUgPSBbXG4gICAgJ19tbXUnLFxuICAgICdfdGltZXInLFxuICAgICdfbGNkJyxcbiAgICAnX2xvb3AnXG5dO1xuXG5jbGFzcyBDcHUgZXh0ZW5kcyBTZXJpYWxpemFibGUoeyBleGNsdWRlIH0pIHtcbiAgICBjb25zdHJ1Y3RvciAobW11LCB0aW1lciwgbGNkKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuX21tdSA9IG1tdTtcbiAgICAgICAgdGhpcy5fdGltZXIgPSB0aW1lcjtcbiAgICAgICAgdGhpcy5fbGNkID0gbGNkO1xuXG4gICAgICAgIC8vIEdhbWVsb29wXG5cbiAgICAgICAgdGhpcy5fbG9vcCA9IG51bGw7XG5cbiAgICAgICAgLy8gSW50ZXJydXB0IE1hc3RlciBFbmFibGVcblxuICAgICAgICB0aGlzLmltZSA9IGZhbHNlO1xuXG4gICAgICAgIC8vIDgtYml0IHJlZ2lzdGVyc1xuXG4gICAgICAgIHRoaXMuX2EgPSAwOyB0aGlzLl9mID0gMDtcbiAgICAgICAgdGhpcy5fYiA9IDA7IHRoaXMuX2MgPSAwO1xuICAgICAgICB0aGlzLl9kID0gMDsgdGhpcy5fZSA9IDA7XG4gICAgICAgIHRoaXMuX2ggPSAwOyB0aGlzLl9sID0gMDtcblxuICAgICAgICAvLyAxNi1iaXQgcmVnaXN0ZXJzXG5cbiAgICAgICAgdGhpcy5fc3AgPSAwO1xuICAgICAgICB0aGlzLl9wYyA9IDA7XG4gICAgfVxuXG4gICAgLy8gOC1iaXQgcmVnaXN0ZXJzXG5cbiAgICBnZXQgYSAoKSB7IHJldHVybiB0aGlzLl9hOyB9XG4gICAgZ2V0IGYgKCkgeyByZXR1cm4gdGhpcy5fZjsgfVxuICAgIGdldCBiICgpIHsgcmV0dXJuIHRoaXMuX2I7IH1cbiAgICBnZXQgYyAoKSB7IHJldHVybiB0aGlzLl9jOyB9XG4gICAgZ2V0IGQgKCkgeyByZXR1cm4gdGhpcy5fZDsgfVxuICAgIGdldCBlICgpIHsgcmV0dXJuIHRoaXMuX2U7IH1cbiAgICBnZXQgaCAoKSB7IHJldHVybiB0aGlzLl9oOyB9XG4gICAgZ2V0IGwgKCkgeyByZXR1cm4gdGhpcy5fbDsgfVxuXG4gICAgc2V0IGEgKHYpIHsgdGhpcy5fYSA9IHYgJiAweGZmOyB9XG4gICAgc2V0IGYgKHYpIHsgdGhpcy5fZiA9IHYgJiAweGYwOyB9XG4gICAgc2V0IGIgKHYpIHsgdGhpcy5fYiA9IHYgJiAweGZmOyB9XG4gICAgc2V0IGMgKHYpIHsgdGhpcy5fYyA9IHYgJiAweGZmOyB9XG4gICAgc2V0IGQgKHYpIHsgdGhpcy5fZCA9IHYgJiAweGZmOyB9XG4gICAgc2V0IGUgKHYpIHsgdGhpcy5fZSA9IHYgJiAweGZmOyB9XG4gICAgc2V0IGggKHYpIHsgdGhpcy5faCA9IHYgJiAweGZmOyB9XG4gICAgc2V0IGwgKHYpIHsgdGhpcy5fbCA9IHYgJiAweGZmOyB9XG5cbiAgICAvLyBQYWlyZWQgOC1iaXQgcmVnaXN0ZXJzXG5cbiAgICBnZXQgYWYgKCkgeyByZXR1cm4gdGhpcy5fYSA8PCA4IHwgdGhpcy5fZjsgfVxuICAgIGdldCBiYyAoKSB7IHJldHVybiB0aGlzLl9iIDw8IDggfCB0aGlzLl9jOyB9XG4gICAgZ2V0IGRlICgpIHsgcmV0dXJuIHRoaXMuX2QgPDwgOCB8IHRoaXMuX2U7IH1cbiAgICBnZXQgaGwgKCkgeyByZXR1cm4gdGhpcy5faCA8PCA4IHwgdGhpcy5fbDsgfVxuXG4gICAgc2V0IGFmICh2KSB7IHRoaXMuYSA9IHYgPj4gODsgdGhpcy5mID0gdjsgfVxuICAgIHNldCBiYyAodikgeyB0aGlzLmIgPSB2ID4+IDg7IHRoaXMuYyA9IHY7IH1cbiAgICBzZXQgZGUgKHYpIHsgdGhpcy5kID0gdiA+PiA4OyB0aGlzLmUgPSB2OyB9XG4gICAgc2V0IGhsICh2KSB7IHRoaXMuaCA9IHYgPj4gODsgdGhpcy5sID0gdjsgfVxuXG4gICAgLy8gMTYtYml0IHJlZ2lzdGVyc1xuXG4gICAgZ2V0IHNwICgpIHsgcmV0dXJuIHRoaXMuX3NwOyB9XG4gICAgZ2V0IHBjICgpIHsgcmV0dXJuIHRoaXMuX3BjOyB9XG5cbiAgICBzZXQgc3AgKHYpIHsgdGhpcy5fc3AgPSB2ICYgMHhmZmZmOyB9XG4gICAgc2V0IHBjICh2KSB7IHRoaXMuX3BjID0gdiAmIDB4ZmZmZjsgfVxuXG4gICAgaW5pdCAoKSB7XG4gICAgICAgIHRoaXMuaW1lID0gZmFsc2U7XG5cbiAgICAgICAgdGhpcy5fYSA9IDA7IHRoaXMuX2YgPSAwO1xuICAgICAgICB0aGlzLl9iID0gMDsgdGhpcy5fYyA9IDA7XG4gICAgICAgIHRoaXMuX2QgPSAwOyB0aGlzLl9lID0gMDtcbiAgICAgICAgdGhpcy5faCA9IDA7IHRoaXMuX2wgPSAwO1xuXG4gICAgICAgIHRoaXMuX3NwID0gMDtcbiAgICAgICAgdGhpcy5fcGMgPSAwO1xuICAgIH1cblxuICAgIHN0YXJ0ICgpIHtcbiAgICAgICAgZGVidWcoJ3N0YXJ0Jyk7XG5cbiAgICAgICAgY29uc3QgdGljayA9ICgpID0+IHtcbiAgICAgICAgICAgIHRoaXMuX3N0ZXAoKTtcbiAgICAgICAgICAgIHRoaXMuX2xvb3AgPSByYWYodGljayk7XG4gICAgICAgIH07XG4gICAgICAgIHRoaXMuX2xvb3AgPSByYWYodGljayk7XG4gICAgfVxuXG4gICAgc3RvcCAoKSB7XG4gICAgICAgIGRlYnVnKCdzdG9wJyk7XG4gICAgICAgIHJhZi5jYW5jZWwodGhpcy5fbG9vcCk7XG4gICAgfVxuXG4gICAgX3N0ZXAgKCkge1xuICAgICAgICBsZXQgZnJhbWVDeWNsZXMgPSAwO1xuICAgICAgICBsZXQgdCA9IDA7XG5cbiAgICAgICAgd2hpbGUgKGZyYW1lQ3ljbGVzIDwgTUFYX0ZSQU1FX0NZQ0xFUykge1xuICAgICAgICAgICAgY29uc3QgY3ljbGVzID0gdGhpcy5fcnVuQ3ljbGUoKSArIHQ7XG4gICAgICAgICAgICB0aGlzLl90aW1lci5zdGVwKGN5Y2xlcyk7XG4gICAgICAgICAgICB0aGlzLl9sY2Quc3RlcChjeWNsZXMpO1xuICAgICAgICAgICAgdCA9IHRoaXMuX2hhbmRsZUludGVycnVwdHMoKTtcbiAgICAgICAgICAgIGZyYW1lQ3ljbGVzICs9IGN5Y2xlcztcbiAgICAgICAgfVxuICAgIH1cblxuICAgIF9ydW5DeWNsZSAoKSB7XG4gICAgICAgIGxldCBvcGNvZGUgPSB0aGlzLl9tbXUucmVhZEJ5dGUodGhpcy5fcGMpO1xuICAgICAgICBsZXQgaW5zdHMgPSBvcGNvZGVzLiQ7XG5cbiAgICAgICAgaWYgKG9wY29kZSA9PSAweGNiKSB7XG4gICAgICAgICAgICBvcGNvZGUgPSB0aGlzLl9tbXUucmVhZEJ5dGUodGhpcy5fcGMgKyAxKTtcbiAgICAgICAgICAgIGluc3RzID0gb3Bjb2Rlcy4kWzB4Y2JdO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IFttbmVtb25pYywgZm5dID0gaW5zdHNbb3Bjb2RlXTtcblxuICAgICAgICBjeWNsZSgnJXM7ICQlcycsIG1uZW1vbmljLCB0aGlzLl9wYy50b1N0cmluZygxNikpO1xuICAgICAgICByZXR1cm4gZm4odGhpcywgdGhpcy5fbW11KTtcbiAgICB9XG5cbiAgICBfaGFuZGxlSW50ZXJydXB0cyAoKSB7XG4gICAgICAgIC8qKlxuICAgICAgICAgKiBJTUUgLSBJbnRlcnJ1cHQgTWFzdGVyIEVuYWJsZSBGbGFnIChXcml0ZSBPbmx5KVxuICAgICAgICAgKlxuICAgICAgICAgKiAwIC0gRGlzYWJsZSBhbGwgSW50ZXJydXB0c1xuICAgICAgICAgKiAxIC0gRW5hYmxlIGFsbCBJbnRlcnJ1cHRzIHRoYXQgYXJlIGVuYWJsZWQgaW4gSUUgUmVnaXN0ZXIgKEZGRkYpXG4gICAgICAgICAqL1xuICAgICAgICBpZiAoIXRoaXMuaW1lKSByZXR1cm4gMDtcblxuICAgICAgICBjb25zdCBmbGFncyA9IHRoaXMuX21tdS5pZSAmIHRoaXMuX21tdS5pZjtcbiAgICAgICAgaWYgKGZsYWdzID09IDApIHJldHVybiAwO1xuXG4gICAgICAgIGludCgnZmxhZ3MgMGIlcycsIGZsYWdzLnRvU3RyaW5nKDIpKTtcblxuICAgICAgICBsZXQgYWRkcjtcbiAgICAgICAgaWYgKGZsYWdzICYgSU5UXzQwKSB7IHRoaXMuX21tdS5pZiAmPSB+SU5UXzQwOyBhZGRyID0gMHg0MDsgfVxuICAgICAgICBlbHNlIGlmIChmbGFncyAmIElOVF80OCkgeyB0aGlzLl9tbXUuaWYgJj0gfklOVF80ODsgYWRkciA9IDB4NDg7IH1cbiAgICAgICAgZWxzZSBpZiAoZmxhZ3MgJiBJTlRfNTApIHsgdGhpcy5fbW11LmlmICY9IH5JTlRfNTA7IGFkZHIgPSAweDUwOyB9XG4gICAgICAgIGVsc2UgaWYgKGZsYWdzICYgSU5UXzU4KSB7IHRoaXMuX21tdS5pZiAmPSB+SU5UXzU4OyBhZGRyID0gMHg1ODsgfVxuICAgICAgICBlbHNlIGlmIChmbGFncyAmIElOVF82MCkgeyB0aGlzLl9tbXUuaWYgJj0gfklOVF82MDsgYWRkciA9IDB4NjA7IH1cblxuICAgICAgICB0aGlzLmltZSA9IGZhbHNlO1xuXG4gICAgICAgIHRoaXMuX21tdS53cml0ZVdvcmQodGhpcy5fc3AgLT0gMiwgdGhpcy5fcGMpO1xuICAgICAgICB0aGlzLl9wYyA9IGFkZHI7XG5cbiAgICAgICAgcmV0dXJuIDIwO1xuICAgIH1cbn1cblxubW9kdWxlLmV4cG9ydHMgPSBDcHU7XG4iLCIndXNlIHN0cmljdCc7XG5cbnJlcXVpcmUoJy4uL3V0aWwvbnVtYmVyJyk7XG5cblxuY29uc3QgdW5rbm93biA9IChwcmVmaXggPSAnJykgPT4gZnVuY3Rpb24gKGNwdSwgbW11KSB7XG4gICAgY29uc3Qgb3Bjb2RlID0gbW11LnJlYWRCeXRlKGNwdS5wYyk7XG5cbiAgICBjb25zdCB2YWx1ZSA9IGAke3ByZWZpeC50b1N0cmluZygxNil9JHtvcGNvZGUudG9TdHJpbmcoMTYpfWA7XG4gICAgY29uc3QgYWRkciA9IGNwdS5wYy50b1N0cmluZygxNik7XG4gICAgdGhyb3cgbmV3IEVycm9yKGB1bmtub3duIG9wY29kZSAweCR7dmFsdWV9OyAkJHthZGRyfWApO1xufTtcblxuY29uc3QgJCA9IGV4cG9ydHMuJCA9IG5ldyBBcnJheSgweGZmKS5maWxsKFtudWxsLCB1bmtub3duKCldKTtcbmNvbnN0ICRjYiA9ICRbMHhjYl0gPSBuZXcgQXJyYXkoMHhmZikuZmlsbChbbnVsbCwgdW5rbm93bigweGNiKV0pO1xuXG4vKipcbiAqIFRoZSBGbGFnIFJlZ2lzdGVyIChsb3dlciA4Yml0IG9mIEFGIHJlZ2lzdGVyKVxuICpcbiAqIEJpdCAgTmFtZSAgU2V0IENsciAgRXhwbC5cbiAqIDcgICAgemYgICAgWiAgIE5aICAgWmVybyBGbGFnXG4gKiA2ICAgIG4gICAgIC0gICAtICAgIEFkZC9TdWItRmxhZyAoQkNEKVxuICogNSAgICBoICAgICAtICAgLSAgICBIYWxmIENhcnJ5IEZsYWcgKEJDRClcbiAqIDQgICAgY3kgICAgQyAgIE5DICAgQ2FycnkgRmxhZ1xuICogMy0wICAtICAgICAtICAgLSAgICBOb3QgdXNlZCAoYWx3YXlzIHplcm8pXG4gKi9cblxuY29uc3QgRkxBR19aID0gMHg4MDtcbmNvbnN0IEZMQUdfTiA9IDB4NDA7XG5jb25zdCBGTEFHX0ggPSAweDIwO1xuY29uc3QgRkxBR19DID0gMHgxMDtcblxuLy8gOC1CaXQgTG9hZHNcblxuLyoqXG4gKiBMRCBubixuXG4gKlxuICogRGVzY3JpcHRpb246XG4gKiBQdXQgdmFsdWUgbm4gaW50byBuLlxuICpcbiAqIFVzZSB3aXRoOlxuICogbm4gPSBCLCBDLCBELCBFLCBILCBMLCBCQywgREUsIEhMLCBTUFxuICogbiA9IDggYml0IGltbWVkaWF0ZSB2YWx1ZVxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIExEICAgICAgICAgICAgIEIsbiAgICAgICAgICAgMDYgICAgICAgIDhcbiAqIExEICAgICAgICAgICAgIEMsbiAgICAgICAgICAgMEUgICAgICAgIDhcbiAqIExEICAgICAgICAgICAgIEQsbiAgICAgICAgICAgMTYgICAgICAgIDhcbiAqIExEICAgICAgICAgICAgIEUsbiAgICAgICAgICAgMUUgICAgICAgIDhcbiAqIExEICAgICAgICAgICAgIEgsbiAgICAgICAgICAgMjYgICAgICAgIDhcbiAqIExEICAgICAgICAgICAgIEwsbiAgICAgICAgICAgMkUgICAgICAgIDhcbiAqL1xuXG5jb25zdCBMRF9ubl9uID0gKG5uKSA9PiBmdW5jdGlvbiAoY3B1LCBtbXUpIHtcbiAgICBjcHVbbm5dID0gbW11LnJlYWRCeXRlKGNwdS5wYyArIDEpO1xuICAgIGNwdS5wYyArPSAyO1xuXG4gICAgcmV0dXJuIDg7XG59O1xuXG4kWzB4MDZdID0gWydMRCBCLG4nLCBMRF9ubl9uKCdiJyldO1xuJFsweDBlXSA9IFsnTEQgQyxuJywgTERfbm5fbignYycpXTtcbiRbMHgxNl0gPSBbJ0xEIEQsbicsIExEX25uX24oJ2QnKV07XG4kWzB4MWVdID0gWydMRCBFLG4nLCBMRF9ubl9uKCdlJyldO1xuJFsweDI2XSA9IFsnTEQgSCxuJywgTERfbm5fbignaCcpXTtcbiRbMHgyZV0gPSBbJ0xEIEwsbicsIExEX25uX24oJ2wnKV07XG5cbi8qKlxuICogTEQgcjEscjJcbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIFB1dCB2YWx1ZSByMiBpbnRvIHIxLlxuICpcbiAqIFVzZSB3aXRoOlxuICogcjEscjIgPSBBLCBCLCBDLCBELCBFLCBILCBMLCAoSEwpXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogTEQgICAgICAgICAgICAgQSxBICAgICAgICAgICA3RiAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQSxCICAgICAgICAgICA3OCAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQSxDICAgICAgICAgICA3OSAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQSxEICAgICAgICAgICA3QSAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQSxFICAgICAgICAgICA3QiAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQSxIICAgICAgICAgICA3QyAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQSxMICAgICAgICAgICA3RCAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQSwoSEwpICAgICAgICA3RSAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgQixCICAgICAgICAgICA0MCAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQixDICAgICAgICAgICA0MSAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQixEICAgICAgICAgICA0MiAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQixFICAgICAgICAgICA0MyAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQixIICAgICAgICAgICA0NCAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQixMICAgICAgICAgICA0NSAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQiwoSEwpICAgICAgICA0NiAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgQyxCICAgICAgICAgICA0OCAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQyxDICAgICAgICAgICA0OSAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQyxEICAgICAgICAgICA0QSAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQyxFICAgICAgICAgICA0QiAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQyxIICAgICAgICAgICA0QyAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQyxMICAgICAgICAgICA0RCAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQywoSEwpICAgICAgICA0RSAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgRCxCICAgICAgICAgICA1MCAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgRCxDICAgICAgICAgICA1MSAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgRCxEICAgICAgICAgICA1MiAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgRCxFICAgICAgICAgICA1MyAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgRCxIICAgICAgICAgICA1NCAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgRCxMICAgICAgICAgICA1NSAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgRCwoSEwpICAgICAgICA1NiAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgRSxCICAgICAgICAgICA1OCAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgRSxDICAgICAgICAgICA1OSAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgRSxEICAgICAgICAgICA1QSAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgRSxFICAgICAgICAgICA1QiAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgRSxIICAgICAgICAgICA1QyAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgRSxMICAgICAgICAgICA1RCAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgRSwoSEwpICAgICAgICA1RSAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgSCxCICAgICAgICAgICA2MCAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgSCxDICAgICAgICAgICA2MSAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgSCxEICAgICAgICAgICA2MiAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgSCxFICAgICAgICAgICA2MyAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgSCxIICAgICAgICAgICA2NCAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgSCxMICAgICAgICAgICA2NSAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgSCwoSEwpICAgICAgICA2NiAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgTCxCICAgICAgICAgICA2OCAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgTCxDICAgICAgICAgICA2OSAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgTCxEICAgICAgICAgICA2QSAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgTCxFICAgICAgICAgICA2QiAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgTCxIICAgICAgICAgICA2QyAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgTCxMICAgICAgICAgICA2RCAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgTCwoSEwpICAgICAgICA2RSAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgKEhMKSxCICAgICAgICA3MCAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgKEhMKSxDICAgICAgICA3MSAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgKEhMKSxEICAgICAgICA3MyAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgKEhMKSxFICAgICAgICA3NCAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgKEhMKSxIICAgICAgICA3NSAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgKEhMKSxMICAgICAgICA3NiAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgKEhMKSxuICAgICAgICAzNiAgICAgICAgMTJcbiAqL1xuXG5jb25zdCBMRF9yMV9yMiA9IChyMSwgcjIpID0+IGZ1bmN0aW9uIChjcHUpIHtcbiAgICBjcHVbcjFdID0gY3B1W3IyXTtcbiAgICBjcHUucGMgKz0gMTtcblxuICAgIHJldHVybiA0O1xufTtcblxuJFsweDc4XSA9IFsnTEQgQSxCJywgTERfcjFfcjIoJ2EnLCAnYicpXTtcbiRbMHg3OV0gPSBbJ0xEIEEsQycsIExEX3IxX3IyKCdhJywgJ2MnKV07XG4kWzB4N2FdID0gWydMRCBBLEQnLCBMRF9yMV9yMignYScsICdkJyldO1xuJFsweDdiXSA9IFsnTEQgQSxFJywgTERfcjFfcjIoJ2EnLCAnZScpXTtcbiRbMHg3Y10gPSBbJ0xEIEEsSCcsIExEX3IxX3IyKCdhJywgJ2gnKV07XG4kWzB4N2RdID0gWydMRCBBLEwnLCBMRF9yMV9yMignYScsICdsJyldO1xuJFsweDdmXSA9IFsnTEQgQSxBJywgTERfcjFfcjIoJ2EnLCAnYScpXTtcblxuJFsweDQwXSA9IFsnTEQgQixCJywgTERfcjFfcjIoJ2InLCAnYicpXTtcbiRbMHg0MV0gPSBbJ0xEIEIsQycsIExEX3IxX3IyKCdiJywgJ2MnKV07XG4kWzB4NDJdID0gWydMRCBCLEQnLCBMRF9yMV9yMignYicsICdkJyldO1xuJFsweDQzXSA9IFsnTEQgQixFJywgTERfcjFfcjIoJ2InLCAnZScpXTtcbiRbMHg0NF0gPSBbJ0xEIEIsSCcsIExEX3IxX3IyKCdiJywgJ2gnKV07XG4kWzB4NDVdID0gWydMRCBCLEwnLCBMRF9yMV9yMignYicsICdsJyldO1xuXG4kWzB4NDhdID0gWydMRCBDLEInLCBMRF9yMV9yMignYycsICdiJyldO1xuJFsweDQ5XSA9IFsnTEQgQyxDJywgTERfcjFfcjIoJ2MnLCAnYycpXTtcbiRbMHg0YV0gPSBbJ0xEIEMsRCcsIExEX3IxX3IyKCdjJywgJ2QnKV07XG4kWzB4NGJdID0gWydMRCBDLEUnLCBMRF9yMV9yMignYycsICdlJyldO1xuJFsweDRjXSA9IFsnTEQgQyxIJywgTERfcjFfcjIoJ2MnLCAnaCcpXTtcbiRbMHg0ZF0gPSBbJ0xEIEMsTCcsIExEX3IxX3IyKCdjJywgJ2wnKV07XG5cbiRbMHg1MF0gPSBbJ0xEIEQsQicsIExEX3IxX3IyKCdkJywgJ2InKV07XG4kWzB4NTFdID0gWydMRCBELEMnLCBMRF9yMV9yMignZCcsICdjJyldO1xuJFsweDUyXSA9IFsnTEQgRCxEJywgTERfcjFfcjIoJ2QnLCAnZCcpXTtcbiRbMHg1M10gPSBbJ0xEIEQsRScsIExEX3IxX3IyKCdkJywgJ2UnKV07XG4kWzB4NTRdID0gWydMRCBELEgnLCBMRF9yMV9yMignZCcsICdoJyldO1xuJFsweDU1XSA9IFsnTEQgRCxMJywgTERfcjFfcjIoJ2QnLCAnbCcpXTtcblxuJFsweDU4XSA9IFsnTEQgRSxCJywgTERfcjFfcjIoJ2UnLCAnYicpXTtcbiRbMHg1OV0gPSBbJ0xEIEUsQycsIExEX3IxX3IyKCdlJywgJ2MnKV07XG4kWzB4NWFdID0gWydMRCBFLEQnLCBMRF9yMV9yMignZScsICdkJyldO1xuJFsweDViXSA9IFsnTEQgRSxFJywgTERfcjFfcjIoJ2UnLCAnZScpXTtcbiRbMHg1Y10gPSBbJ0xEIEUsSCcsIExEX3IxX3IyKCdlJywgJ2gnKV07XG4kWzB4NWRdID0gWydMRCBFLEwnLCBMRF9yMV9yMignZScsICdsJyldO1xuXG4kWzB4NjBdID0gWydMRCBILEInLCBMRF9yMV9yMignaCcsICdiJyldO1xuJFsweDYxXSA9IFsnTEQgSCxDJywgTERfcjFfcjIoJ2gnLCAnYycpXTtcbiRbMHg2Ml0gPSBbJ0xEIEgsRCcsIExEX3IxX3IyKCdoJywgJ2QnKV07XG4kWzB4NjNdID0gWydMRCBILEUnLCBMRF9yMV9yMignaCcsICdlJyldO1xuJFsweDY0XSA9IFsnTEQgSCxIJywgTERfcjFfcjIoJ2gnLCAnaCcpXTtcbiRbMHg2NV0gPSBbJ0xEIEgsTCcsIExEX3IxX3IyKCdoJywgJ2wnKV07XG5cbiRbMHg2OF0gPSBbJ0xEIEwsQicsIExEX3IxX3IyKCdsJywgJ2InKV07XG4kWzB4NjldID0gWydMRCBMLEMnLCBMRF9yMV9yMignbCcsICdjJyldO1xuJFsweDZhXSA9IFsnTEQgTCxEJywgTERfcjFfcjIoJ2wnLCAnZCcpXTtcbiRbMHg2Yl0gPSBbJ0xEIEwsRScsIExEX3IxX3IyKCdsJywgJ2UnKV07XG4kWzB4NmNdID0gWydMRCBMLEgnLCBMRF9yMV9yMignbCcsICdoJyldO1xuJFsweDZkXSA9IFsnTEQgTCxMJywgTERfcjFfcjIoJ2wnLCAnbCcpXTtcblxuY29uc3QgTERfcl8kSEwgPSAocikgPT4gZnVuY3Rpb24gKGNwdSwgbW11KSB7XG4gICAgY3B1W3JdID0gbW11LnJlYWRCeXRlKGNwdS5obCk7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gODtcbn07XG5cbiRbMHg0Nl0gPSBbJ0xEIEIsKEhMKScsIExEX3JfJEhMKCdiJyldO1xuJFsweDRlXSA9IFsnTEQgQywoSEwpJywgTERfcl8kSEwoJ2MnKV07XG4kWzB4NTZdID0gWydMRCBELChITCknLCBMRF9yXyRITCgnZCcpXTtcbiRbMHg1ZV0gPSBbJ0xEIEUsKEhMKScsIExEX3JfJEhMKCdlJyldO1xuJFsweDY2XSA9IFsnTEQgSCwoSEwpJywgTERfcl8kSEwoJ2gnKV07XG4kWzB4NmVdID0gWydMRCBMLChITCknLCBMRF9yXyRITCgnbCcpXTtcbiRbMHg3ZV0gPSBbJ0xEIEEsKEhMKScsIExEX3JfJEhMKCdhJyldO1xuXG5jb25zdCBMRF8kSExfciA9IChyKSA9PiBmdW5jdGlvbiAoY3B1LCBtbXUpIHtcbiAgICBtbXUud3JpdGVCeXRlKGNwdS5obCwgY3B1W3JdKTtcbiAgICBjcHUucGMgKz0gMTtcblxuICAgIHJldHVybiA4O1xufTtcblxuJFsweDcwXSA9IFsnTEQgKEhMKSxCJywgTERfJEhMX3IoJ2InKV07XG4kWzB4NzFdID0gWydMRCAoSEwpLEMnLCBMRF8kSExfcignYycpXTtcbiRbMHg3Ml0gPSBbJ0xEIChITCksRCcsIExEXyRITF9yKCdkJyldO1xuJFsweDczXSA9IFsnTEQgKEhMKSxFJywgTERfJEhMX3IoJ2UnKV07XG4kWzB4NzRdID0gWydMRCAoSEwpLEgnLCBMRF8kSExfcignaCcpXTtcbiRbMHg3NV0gPSBbJ0xEIChITCksTCcsIExEXyRITF9yKCdsJyldO1xuXG4kWzB4MzZdID0gWydMRCAoSEwpLG4nLCAoY3B1LCBtbXUpID0+IHtcbiAgICBtbXUud3JpdGVCeXRlKGNwdS5obCwgbW11LnJlYWRCeXRlKGNwdS5wYyArIDEpKTtcbiAgICBjcHUucGMgKz0gMjtcblxuICAgIHJldHVybiAxMjtcbn1dO1xuXG4vKipcbiAqIExEIEEsblxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogUHV0IHZhbHVlIG4gaW50byBBLlxuICpcbiAqIFVzZSB3aXRoOlxuICogbiA9IEEsIEIsIEMsIEQsIEUsIEgsIEwsIChCQyksIChERSksIChITCksIChubiksICNcbiAqIG5uID0gdHdvIGJ5dGUgaW1tZWRpYXRlIHZhbHVlLiAoTFMgYnl0ZSBmaXJzdC4pXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogTEQgICAgICAgICAgICAgQSxBICAgICAgICAgICA3RiAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQSxCICAgICAgICAgICA3OCAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQSxDICAgICAgICAgICA3OSAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQSxEICAgICAgICAgICA3QSAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQSxFICAgICAgICAgICA3QiAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQSxIICAgICAgICAgICA3QyAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQSxMICAgICAgICAgICA3RCAgICAgICAgNFxuICogTEQgICAgICAgICAgICAgQSwoQkMpICAgICAgICAwQSAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgQSwoREUpICAgICAgICAxQSAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgQSwoSEwpICAgICAgICA3RSAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgQSwobm4pICAgICAgICBGQSAgICAgICAgMTZcbiAqIExEICAgICAgICAgICAgIEEsIyAgICAgICAgICAgM0UgICAgICAgIDhcbiAqL1xuXG5jb25zdCBMRF9BX24gPSAobikgPT4gZnVuY3Rpb24gKGNwdSkge1xuICAgIGNwdS5hID0gY3B1W25dO1xuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDQ7XG59O1xuXG4kWzB4NzhdID0gWydMRCBBLEInLCBMRF9BX24oJ2InKV07XG4kWzB4NzldID0gWydMRCBBLEMnLCBMRF9BX24oJ2MnKV07XG4kWzB4N2FdID0gWydMRCBBLEQnLCBMRF9BX24oJ2QnKV07XG4kWzB4N2JdID0gWydMRCBBLEUnLCBMRF9BX24oJ2UnKV07XG4kWzB4N2NdID0gWydMRCBBLEgnLCBMRF9BX24oJ2gnKV07XG4kWzB4N2RdID0gWydMRCBBLEwnLCBMRF9BX24oJ2wnKV07XG4kWzB4N2ZdID0gWydMRCBBLEEnLCBMRF9BX24oJ2EnKV07XG5cbmNvbnN0IExEX0FfJG4gPSAobikgPT4gZnVuY3Rpb24gKGNwdSwgbW11KSB7XG4gICAgY3B1LmEgPSBtbXUucmVhZEJ5dGUoY3B1W25dKTtcbiAgICBjcHUucGMgKz0gMTtcblxuICAgIHJldHVybiA4O1xufTtcblxuJFsweDBhXSA9IFsnTEQgQSwoQkMpJywgTERfQV8kbignYmMnKV07XG4kWzB4MWFdID0gWydMRCBBLChERSknLCBMRF9BXyRuKCdkZScpXTtcbiRbMHg3ZV0gPSBbJ0xEIEEsKEhMKScsIExEX0FfJG4oJ2hsJyldO1xuXG4kWzB4ZmFdID0gWydMRCBBLChubiknLCAoY3B1LCBtbXUpID0+IHtcbiAgICBjcHUuYSA9IG1tdS5yZWFkQnl0ZShtbXUucmVhZFdvcmQoY3B1LnBjICsgMSkpO1xuICAgIGNwdS5wYyArPSAzO1xuXG4gICAgcmV0dXJuIDE2O1xufV07XG5cbiRbMHgzZV0gPSBbJ0xEIEEsbicsIChjcHUsIG1tdSkgPT4ge1xuICAgIGNwdS5hID0gbW11LnJlYWRCeXRlKGNwdS5wYyArIDEpO1xuICAgIGNwdS5wYyArPSAyO1xuXG4gICAgcmV0dXJuIDg7XG59XTtcblxuLyoqXG4gKiBMRCBuLEFcbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIFB1dCB2YWx1ZSBBIGludG8gbi5cbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIG4gPSBBLCBCLCBDLCBELCBFLCBILCBMLCAoQkMpLCAoREUpLCAoSEwpLCAobm4pXG4gKiBubiA9IHR3byBieXRlIGltbWVkaWF0ZSB2YWx1ZS4gKExTIGJ5dGUgZmlyc3QuKVxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIExEICAgICAgICAgICAgIEEsQSAgICAgICAgICAgN0YgICAgICAgIDRcbiAqIExEICAgICAgICAgICAgIEIsQSAgICAgICAgICAgNDcgICAgICAgIDRcbiAqIExEICAgICAgICAgICAgIEMsQSAgICAgICAgICAgNEYgICAgICAgIDRcbiAqIExEICAgICAgICAgICAgIEQsQSAgICAgICAgICAgNTcgICAgICAgIDRcbiAqIExEICAgICAgICAgICAgIEUsQSAgICAgICAgICAgNUYgICAgICAgIDRcbiAqIExEICAgICAgICAgICAgIEgsQSAgICAgICAgICAgNjcgICAgICAgIDRcbiAqIExEICAgICAgICAgICAgIEwsQSAgICAgICAgICAgNkYgICAgICAgIDRcbiAqIExEICAgICAgICAgICAgIChCQyksQSAgICAgICAgMDIgICAgICAgIDhcbiAqIExEICAgICAgICAgICAgIChERSksQSAgICAgICAgMTIgICAgICAgIDhcbiAqIExEICAgICAgICAgICAgIChITCksQSAgICAgICAgNzcgICAgICAgIDhcbiAqIExEICAgICAgICAgICAgIChubiksQSAgICAgICAgRUEgICAgICAgIDE2XG4gKi9cblxuY29uc3QgTERfbl9BID0gKG4pID0+IGZ1bmN0aW9uIChjcHUpIHtcbiAgICBjcHVbbl0gPSBjcHUuYTtcbiAgICBjcHUucGMgKz0gMTtcblxuICAgIHJldHVybiA0O1xufTtcblxuJFsweDQ3XSA9IFsnTEQgQixBJywgTERfbl9BKCdiJyldO1xuJFsweDRmXSA9IFsnTEQgQyxBJywgTERfbl9BKCdjJyldO1xuJFsweDU3XSA9IFsnTEQgRCxBJywgTERfbl9BKCdkJyldO1xuJFsweDVmXSA9IFsnTEQgRSxBJywgTERfbl9BKCdlJyldO1xuJFsweDY3XSA9IFsnTEQgSCxBJywgTERfbl9BKCdoJyldO1xuJFsweDZmXSA9IFsnTEQgTCxBJywgTERfbl9BKCdsJyldO1xuJFsweDdmXSA9IFsnTEQgQSxBJywgTERfbl9BKCdhJyldO1xuXG5jb25zdCBMRF8kbl9BID0gKG4pID0+IGZ1bmN0aW9uIChjcHUsIG1tdSkge1xuICAgIG1tdS53cml0ZUJ5dGUoY3B1W25dLCBjcHUuYSk7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gODtcbn07XG5cbiRbMHgwMl0gPSBbJ0xEIChCQyksQScsIExEXyRuX0EoJ2JjJyldO1xuJFsweDEyXSA9IFsnTEQgKERFKSxBJywgTERfJG5fQSgnZGUnKV07XG4kWzB4NzddID0gWydMRCAoSEwpLEEnLCBMRF8kbl9BKCdobCcpXTtcblxuJFsweGVhXSA9IFsnTEQgKG5uKSxBJywgKGNwdSwgbW11KSA9PiB7XG4gICAgbW11LndyaXRlQnl0ZShtbXUucmVhZFdvcmQoY3B1LnBjICsgMSksIGNwdS5hKTtcbiAgICBjcHUucGMgKz0gMztcblxuICAgIHJldHVybiAxNjtcbn1dO1xuXG4vKipcbiAqIExEIEEsKEMpXG4gKlxuICogRGVzY3JpcHRpb246XG4gKiBQdXQgdmFsdWUgYXQgYWRkcmVzcyAkRkYwMCArIHJlZ2lzdGVyIEMgaW50byBBLlxuICogU2FtZSBhczogTERBLCgkRkYwMCtDKVxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIExEICAgICAgICAgICAgIEEsKEMpICAgICAgICAgRjIgICAgICAgIDhcbiAqL1xuXG4kWzB4ZjJdID0gWydMRCBBLChDKScsIChjcHUsIG1tdSkgPT4ge1xuICAgIGNwdS5hID0gbW11LnJlYWRCeXRlKDB4ZmYwMCArIGNwdS5jKTtcbiAgICBjcHUucGMgKz0gMTtcblxuICAgIHJldHVybiA4O1xufV07XG5cbi8qKlxuICogTEQgKEMpLEFcbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIFB1dCBBIGludG8gYWRkcmVzcyAkRkYwMCArIHJlZ2lzdGVyIEMuXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogTEQgICAgICAgICAgICAgKCRGRjAwK0MpLEEgICBFMiAgICAgICAgOFxuICovXG5cbiRbMHhlMl0gPSBbJ0xEIChDKSxBJywgKGNwdSwgbW11KSA9PiB7XG4gICAgbW11LndyaXRlQnl0ZSgweGZmMDAgKyBjcHUuYywgY3B1LmEpO1xuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDg7XG59XTtcblxuLyoqXG4gKiBMRCBBLChITEQpXG4gKiBMRCBBLChITC0pXG4gKiBMREQgQSwoSEwpXG4gKlxuICogRGVzY3JpcHRpb246XG4gKiBQdXQgdmFsdWUgYXQgYWRkcmVzcyBITCBpbnRvIEEuIERlY3JlbWVudCBITC5cbiAqIFNhbWUgYXM6IExEQSwoSEwpIC0gREVDIEhMXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogTEQgICAgICAgICAgICAgQSwoSExEKSAgICAgICAzQSAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgQSwoSEwtKSAgICAgICAzQSAgICAgICAgOFxuICogTEREICAgICAgICAgICAgQSwoSEwpICAgICAgICAzQSAgICAgICAgOFxuICovXG5cbiRbMHgzYV0gPSBbJ0xEIEEsKEhMLSknLCAoY3B1LCBtbXUpID0+IHtcbiAgICBjcHUuYSA9IG1tdS5yZWFkQnl0ZShjcHUuaGwtLSk7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gODtcbn1dO1xuXG4vKipcbiAqIExEIChITEQpLEFcbiAqIExEIChITC0pLEFcbiAqIExERCAoSEwpLEFcbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIFB1dCBBIGludG8gbWVtb3J5IGFkZHJlc3MgSEwuIERlY3JlbWVudCBITC5cbiAqIFNhbWUgYXM6IExEKEhMKSxBIC0gREVDIEhMXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogTEQgICAgICAgICAgICAgKEhMRCksQSAgICAgICAzMiAgICAgICAgOFxuICogTEQgICAgICAgICAgICAgKEhMLSksQSAgICAgICAzMiAgICAgICAgOFxuICogTEREICAgICAgICAgICAgKEhMKSxBICAgICAgICAzMiAgICAgICAgOFxuICovXG5cbiRbMHgzMl0gPSBbJ0xEIChITC0pLEEnLCAoY3B1LCBtbXUpID0+IHtcbiAgICBtbXUud3JpdGVCeXRlKGNwdS5obC0tLCBjcHUuYSk7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gODtcbn1dO1xuXG4vKipcbiAqIExEIEEsKEhMSSlcbiAqIExEIEEsKEhMKylcbiAqIExESSBBLChITClcbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIFB1dCB2YWx1ZSBhdCBhZGRyZXNzIEhMIGludG8gQS4gSW5jcmVtZW50IEhMLlxuICogU2FtZSBhczogTERBLChITCkgLSBJTkMgSExcbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBMRCAgICAgICAgICAgICBBLChITEkpICAgICAgIDJBICAgICAgICA4XG4gKiBMRCAgICAgICAgICAgICBBLChITCspICAgICAgIDJBICAgICAgICA4XG4gKiBMREkgICAgICAgICAgICBBLChITCkgICAgICAgIDJBICAgICAgICA4XG4gKi9cblxuJFsweDJhXSA9IFsnTEQgQSwoSEwrKScsIChjcHUsIG1tdSkgPT4ge1xuICAgIGNwdS5hID0gbW11LnJlYWRCeXRlKGNwdS5obCsrKTtcbiAgICBjcHUucGMgKz0gMTtcblxuICAgIHJldHVybiA4O1xufV07XG5cbi8qKlxuICogTEQgKEhMSSksQVxuICogTEQgKEhMKyksQVxuICogTERJIChITCksQVxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogUHV0IEEgaW50byBtZW1vcnkgYWRkcmVzcyBITC4gSW5jcmVtZW50IEhMLlxuICogU2FtZSBhczogTEQoSEwpLEEgLSBJTkMgSExcbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBMRCAgICAgICAgICAgICAoSExJKSxBICAgICAgIDIyICAgICAgICA4XG4gKiBMRCAgICAgICAgICAgICAoSEwrKSxBICAgICAgIDIyICAgICAgICA4XG4gKiBMREkgICAgICAgICAgICAoSEwpLEEgICAgICAgIDIyICAgICAgICA4XG4gKi9cblxuJFsweDIyXSA9IFsnTEQgKEhMKyksQScsIChjcHUsIG1tdSkgPT4ge1xuICAgIG1tdS53cml0ZUJ5dGUoY3B1LmhsKyssIGNwdS5hKTtcbiAgICBjcHUucGMgKz0gMTtcblxuICAgIHJldHVybiA4O1xufV07XG5cbi8qKlxuICogTERIIChuKSxBXG4gKlxuICogRGVzY3JpcHRpb246XG4gKiBQdXQgQSBpbnRvIG1lbW9yeSBhZGRyZXNzICRGRjAwK24uXG4gKlxuICogVXNlIHdpdGg6XG4gKiBuID0gb25lIGJ5dGUgaW1tZWRpYXRlIHZhbHVlLlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIExEICAgICAgICAgICAgICgkRkYwMCtuKSxBICAgRTAgICAgICAgIDEyXG4gKi9cblxuJFsweGUwXSA9IFsnTERIIChuKSxBJywgKGNwdSwgbW11KSA9PiB7XG4gICAgY29uc3QgbiA9IG1tdS5yZWFkQnl0ZShjcHUucGMgKyAxKTtcbiAgICBtbXUud3JpdGVCeXRlKDB4ZmYwMCArIG4sIGNwdS5hKTtcbiAgICBjcHUucGMgKz0gMjtcblxuICAgIHJldHVybiAxMjtcbn1dO1xuXG4vKipcbiAqIExESCBBLChuKVxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogUHV0IG1lbW9yeSBhZGRyZXNzICRGRjAwK24gaW50byBBLlxuICpcbiAqIFVzZSB3aXRoOlxuICogbiA9IG9uZSBieXRlIGltbWVkaWF0ZSB2YWx1ZS5cbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBMRCAgICAgICAgICAgICBBLCgkRkYwMCtuKSAgIEYwICAgICAgICAxMlxuICovXG5cbiRbMHhmMF0gPSBbJ0xESCBBLChuKScsIChjcHUsIG1tdSkgPT4ge1xuICAgIGNvbnN0IG4gPSBtbXUucmVhZEJ5dGUoY3B1LnBjICsgMSk7XG4gICAgY3B1LmEgPSBtbXUucmVhZEJ5dGUoMHhmZjAwICsgbik7XG4gICAgY3B1LnBjICs9IDI7XG5cbiAgICByZXR1cm4gMTI7XG59XTtcblxuLy8gMTYtQml0IExvYWRzXG5cbi8qKlxuICogTEQgbixublxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogUHV0IHZhbHVlIG5uIGludG8gbi5cbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIG4gPSBCQywgREUsIEhMLCBTUFxuICogbm4gPSAxNiBiaXQgaW1tZWRpYXRlIHZhbHVlXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogTEQgICAgICAgICAgICAgQkMsbm4gICAgICAgICAwMSAgICAgICAgMTJcbiAqIExEICAgICAgICAgICAgIERFLG5uICAgICAgICAgMTEgICAgICAgIDEyXG4gKiBMRCAgICAgICAgICAgICBITCxubiAgICAgICAgIDIxICAgICAgICAxMlxuICogTEQgICAgICAgICAgICAgU1Asbm4gICAgICAgICAzMSAgICAgICAgMTJcbiAqL1xuXG5jb25zdCBMRF9uX25uID0gKG4pID0+IGZ1bmN0aW9uIChjcHUsIG1tdSkge1xuICAgIGNwdVtuXSA9IG1tdS5yZWFkV29yZChjcHUucGMgKyAxKTtcbiAgICBjcHUucGMgKz0gMztcblxuICAgIHJldHVybiAxMjtcbn07XG5cbiRbMHgwMV0gPSBbJ0xEIEJDLG5uJywgTERfbl9ubignYmMnKV07XG4kWzB4MTFdID0gWydMRCBERSxubicsIExEX25fbm4oJ2RlJyldO1xuJFsweDIxXSA9IFsnTEQgSEwsbm4nLCBMRF9uX25uKCdobCcpXTtcbiRbMHgzMV0gPSBbJ0xEIFNQLG5uJywgTERfbl9ubignc3AnKV07XG5cbi8qKlxuICogTEQgU1AsSExcbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIFB1dCBITCBpbnRvIFN0YWNrIFBvaW50ZXIgKFNQKS5cbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBMRCAgICAgICAgICAgICBTUCxITCAgICAgICAgIEY5ICAgICAgICA4XG4gKi9cblxuJFsweGY5XSA9IFsnTEQgU1AsSEwnLCAoY3B1KSA9PiB7XG4gICAgY3B1LnNwID0gY3B1LmhsO1xuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDg7XG59XTtcblxuLyoqXG4gKiBMRCBITCxTUCtuXG4gKiBMREhMIFNQLG5cbiAqXG4gKiBEZXNjcmlwdGlvblxuICogUHV0IFNQICsgbiBlZmZlY3RpdmUgYWRkcmVzcyBpbnRvIEhMLlxuICpcbiAqIFVzZSB3aXRoOlxuICogbiA9IG9uZSBieXRlIHNpZ25lZCBpbW1lZGlhdGUgdmFsdWUuXG4gKlxuICogRmxhZ3MgYWZmZWN0ZWQ6XG4gKiBaIC0gUmVzZXQuXG4gKiBOIC0gUmVzZXQuXG4gKiBIIC0gU2V0IG9yIHJlc2V0IGFjY29yZGluZyB0byBvcGVyYXRpb24uXG4gKiBDIC0gU2V0IG9yIHJlc2V0IGFjY29yZGluZyB0byBvcGVyYXRpb24uXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogTERITCAgICAgICAgICAgU1AsbiAgICAgICAgICBGOCAgICAgICAgMTJcbiAqL1xuXG5mdW5jdGlvbiBhZGRfc3BfbiAoY3B1LCBtbXUpIHtcbiAgICBjb25zdCBuID0gbW11LnJlYWRCeXRlKGNwdS5wYyArIDEpLnNpZ25lZCgpO1xuICAgIGNvbnN0IHIgPSBjcHUuc3AgKyBuO1xuXG4gICAgY29uc3Qgb3AgPSBjcHUuc3AgXiBuIF4gcjtcblxuICAgIGNwdS5mID0gMDtcbiAgICBpZiAoKG9wICYgMHgxMCkgIT0gMCkgY3B1LmYgfD0gRkxBR19IO1xuICAgIGlmICgob3AgJiAweDEwMCkgIT0gMCkgY3B1LmYgfD0gRkxBR19DO1xuXG4gICAgcmV0dXJuIHI7XG59XG5cbiRbMHhmOF0gPSBbJ0xEIEhMLFNQK24nLCAoY3B1LCBtbXUpID0+IHtcbiAgICBjcHUuaGwgPSBhZGRfc3BfbihjcHUsIG1tdSk7XG4gICAgY3B1LnBjICs9IDI7XG5cbiAgICByZXR1cm4gMTI7XG59XTtcblxuLyoqXG4gKiBMRCAobm4pLFNQXG4gKlxuICogRGVzY3JpcHRpb246XG4gKiBQdXQgU3RhY2sgUG9pbnRlciAoU1ApIGF0IGFkZHJlc3Mgbi5cbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIG5uID0gdHdvIGJ5dGUgaW1tZWRpYXRlIGFkZHJlc3MuXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogTEQgICAgICAgICAgICAgKG5uKSxTUCAgICAgICAwOCAgICAgICAgMjBcbiAqL1xuXG4kWzB4MDhdID0gWydMRCAobm4pLFNQJywgKGNwdSwgbW11KSA9PiB7XG4gICAgbW11LndyaXRlV29yZChtbXUucmVhZFdvcmQoY3B1LnBjICsgMSksIGNwdS5zcCk7XG4gICAgY3B1LnBjICs9IDM7XG5cbiAgICByZXR1cm4gMjA7XG59XTtcblxuLyoqXG4gKiBQVVNIIG5uXG4gKlxuICogRGVzY3JpcHRpb246XG4gKiBQdXNoIHJlZ2lzdGVyIHBhaXIgbm4gb250byBzdGFjay4gRGVjcmVtZW50IFN0YWNrIFBvaW50ZXIgKFNQKSB0d2ljZS5cbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIG5uID0gQUYsIEJDLCBERSwgSExcbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBQVVNIICAgICAgICAgICBBRiAgICAgICAgICAgIEY1ICAgICAgICAxNlxuICogUFVTSCAgICAgICAgICAgQkMgICAgICAgICAgICBDNSAgICAgICAgMTZcbiAqIFBVU0ggICAgICAgICAgIERFICAgICAgICAgICAgRDUgICAgICAgIDE2XG4gKiBQVVNIICAgICAgICAgICBITCAgICAgICAgICAgIEU1ICAgICAgICAxNlxuICovXG5cbmNvbnN0IFBVU0hfbm4gPSAobm4pID0+IGZ1bmN0aW9uIChjcHUsIG1tdSkge1xuICAgIG1tdS53cml0ZVdvcmQoY3B1LnNwIC09IDIsIGNwdVtubl0pO1xuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDE2O1xufTtcblxuJFsweGM1XSA9IFsnUFVTSCBCQycsIFBVU0hfbm4oJ2JjJyldO1xuJFsweGQ1XSA9IFsnUFVTSCBERScsIFBVU0hfbm4oJ2RlJyldO1xuJFsweGU1XSA9IFsnUFVTSCBITCcsIFBVU0hfbm4oJ2hsJyldO1xuJFsweGY1XSA9IFsnUFVTSCBBRicsIFBVU0hfbm4oJ2FmJyldO1xuXG4vKipcbiAqIFBPUCBublxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogUG9wIHR3byBieXRlcyBvZmYgc3RhY2sgaW50byByZWdpc3RlciBwYWlyIG5uLiBJbmNyZW1lbnQgU3RhY2sgUG9pbnRlciAoU1ApXG4gKiB0d2ljZS5cbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIG5uID0gQUYsIEJDLCBERSwgSExcbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBQT1AgICAgICAgICAgICBBRiAgICAgICAgICAgIEYxICAgICAgICAxMlxuICogUE9QICAgICAgICAgICAgQkMgICAgICAgICAgICBDMSAgICAgICAgMTJcbiAqIFBPUCAgICAgICAgICAgIERFICAgICAgICAgICAgRDEgICAgICAgIDEyXG4gKiBQT1AgICAgICAgICAgICBITCAgICAgICAgICAgIEUxICAgICAgICAxMlxuICovXG5cbmNvbnN0IFBPUF9ubiA9IChubikgPT4gZnVuY3Rpb24gKGNwdSwgbW11KSB7XG4gICAgY3B1W25uXSA9IG1tdS5yZWFkV29yZChjcHUuc3ApO1xuICAgIGNwdS5zcCArPSAyO1xuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDEyO1xufTtcblxuJFsweGMxXSA9IFsnUE9QIEJDJywgUE9QX25uKCdiYycpXTtcbiRbMHhkMV0gPSBbJ1BPUCBERScsIFBPUF9ubignZGUnKV07XG4kWzB4ZTFdID0gWydQT1AgSEwnLCBQT1Bfbm4oJ2hsJyldO1xuJFsweGYxXSA9IFsnUE9QIEFGJywgUE9QX25uKCdhZicpXTtcblxuLy8gOC1CaXQgQUxVXG5cbi8qKlxuICogQUREIEEsblxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogQWRkIG4gdG8gQS5cbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIG4gPSBBLCBCLCBDLCBELCBFLCBILCBMLCAoSEwpLCAjXG4gKlxuICogRmxhZ3MgYWZmZWN0ZWQ6XG4gKiBaIC0gU2V0IGlmIHJlc3VsdCBpcyB6ZXJvLlxuICogTiAtIFJlc2V0LlxuICogSCAtIFNldCBpZiBjYXJyeSBmcm9tIGJpdCAzLlxuICogQyAtIFNldCBpZiBjYXJyeSBmcm9tIGJpdCA3LlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIEFERCAgICAgICAgICAgIEEsQSAgICAgICAgICAgODcgICAgICAgIDRcbiAqIEFERCAgICAgICAgICAgIEEsQiAgICAgICAgICAgODAgICAgICAgIDRcbiAqIEFERCAgICAgICAgICAgIEEsQyAgICAgICAgICAgODEgICAgICAgIDRcbiAqIEFERCAgICAgICAgICAgIEEsRCAgICAgICAgICAgODIgICAgICAgIDRcbiAqIEFERCAgICAgICAgICAgIEEsRSAgICAgICAgICAgODMgICAgICAgIDRcbiAqIEFERCAgICAgICAgICAgIEEsSCAgICAgICAgICAgODQgICAgICAgIDRcbiAqIEFERCAgICAgICAgICAgIEEsTCAgICAgICAgICAgODUgICAgICAgIDRcbiAqIEFERCAgICAgICAgICAgIEEsKEhMKSAgICAgICAgODYgICAgICAgIDhcbiAqIEFERCAgICAgICAgICAgIEEsIyAgICAgICAgICAgQzYgICAgICAgIDhcbiAqL1xuXG5mdW5jdGlvbiBhZGQgKGNwdSwgbikge1xuICAgIGNvbnN0IHIgPSBjcHUuYSArIG47XG5cbiAgICBjcHUuZiA9IDA7XG4gICAgaWYgKChyICYgMHhmZikgPT0gMCkgY3B1LmYgfD0gRkxBR19aO1xuICAgIGlmICgoKGNwdS5hIF4gbiBeIHIpICYgMHgxMCkgIT0gMCkgY3B1LmYgfD0gRkxBR19IO1xuICAgIGlmICgociAmIDB4MTAwKSAhPSAwKSBjcHUuZiB8PSBGTEFHX0M7XG5cbiAgICByZXR1cm4gcjtcbn1cblxuY29uc3QgQUREX0FfbiA9IChuKSA9PiBmdW5jdGlvbiAoY3B1KSB7XG4gICAgY3B1LmEgPSBhZGQoY3B1LCBjcHVbbl0pO1xuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDQ7XG59O1xuXG4kWzB4ODBdID0gWydBREQgQSxCJywgQUREX0FfbignYicpXTtcbiRbMHg4MV0gPSBbJ0FERCBBLEMnLCBBRERfQV9uKCdjJyldO1xuJFsweDgyXSA9IFsnQUREIEEsRCcsIEFERF9BX24oJ2QnKV07XG4kWzB4ODNdID0gWydBREQgQSxFJywgQUREX0FfbignZScpXTtcbiRbMHg4NF0gPSBbJ0FERCBBLEgnLCBBRERfQV9uKCdoJyldO1xuJFsweDg1XSA9IFsnQUREIEEsTCcsIEFERF9BX24oJ2wnKV07XG4kWzB4ODddID0gWydBREQgQSxBJywgQUREX0FfbignYScpXTtcblxuJFsweDg2XSA9IFsnQUREIEEsKEhMKScsIChjcHUsIG1tdSkgPT4ge1xuICAgIGNvbnN0IG4gPSBtbXUucmVhZEJ5dGUoY3B1LmhsKTtcbiAgICBjcHUuYSA9IGFkZChjcHUsIG4pO1xuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDg7XG59XTtcblxuJFsweGM2XSA9IFsnQUREIEEsIycsIChjcHUsIG1tdSkgPT4ge1xuICAgIGNvbnN0IG4gPSBtbXUucmVhZEJ5dGUoY3B1LnBjICsgMSk7XG4gICAgY3B1LmEgPSBhZGQoY3B1LCBuKTtcbiAgICBjcHUucGMgKz0gMjtcblxuICAgIHJldHVybiA4O1xufV07XG5cbi8qKlxuICogQURDIEEsblxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogQWRkIG4gKyBDYXJyeSBmbGFnIHRvIEEuXG4gKlxuICogVXNlIHdpdGg6XG4gKiBuID0gQSwgQiwgQywgRCwgRSwgSCwgTCwgKEhMKSwgI1xuICpcbiAqIEZsYWdzIGFmZmVjdGVkOlxuICogWiAtIFNldCBpZiByZXN1bHQgaXMgemVyby5cbiAqIE4gLSBSZXNldC5cbiAqIEggLSBTZXQgaWYgY2FycnkgZnJvbSBiaXQgMy5cbiAqIEMgLSBTZXQgaWYgY2FycnkgZnJvbSBiaXQgNy5cbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBBREMgICAgICAgICAgICBBLEEgICAgICAgICAgIDhGICAgICAgICA0XG4gKiBBREMgICAgICAgICAgICBBLEIgICAgICAgICAgIDg4ICAgICAgICA0XG4gKiBBREMgICAgICAgICAgICBBLEMgICAgICAgICAgIDg5ICAgICAgICA0XG4gKiBBREMgICAgICAgICAgICBBLEQgICAgICAgICAgIDhBICAgICAgICA0XG4gKiBBREMgICAgICAgICAgICBBLEUgICAgICAgICAgIDhCICAgICAgICA0XG4gKiBBREMgICAgICAgICAgICBBLEggICAgICAgICAgIDhDICAgICAgICA0XG4gKiBBREMgICAgICAgICAgICBBLEwgICAgICAgICAgIDhEICAgICAgICA0XG4gKiBBREMgICAgICAgICAgICBBLChITCkgICAgICAgIDhFICAgICAgICA4XG4gKiBBREMgICAgICAgICAgICBBLCMgICAgICAgICAgIENFICAgICAgICA4XG4gKi9cblxuZnVuY3Rpb24gYWRjIChjcHUsIG4pIHtcbiAgICBjb25zdCBjeSA9IGNwdS5mID4+IDQgJiAxO1xuICAgIGNvbnN0IHIgPSBjcHUuYSArIG4gKyBjeTtcblxuICAgIGNwdS5mID0gMDtcbiAgICBpZiAoKHIgJiAweGZmKSA9PSAwKSBjcHUuZiB8PSBGTEFHX1o7XG4gICAgaWYgKCgoY3B1LmEgXiBuIF4gcikgJiAweDEwKSAhPSAwKSBjcHUuZiB8PSBGTEFHX0g7XG4gICAgaWYgKChyICYgMHgxMDApICE9IDApIGNwdS5mIHw9IEZMQUdfQztcblxuICAgIHJldHVybiByO1xufVxuXG5jb25zdCBBRENfQV9uID0gKG4pID0+IGZ1bmN0aW9uIChjcHUpIHtcbiAgICBjcHUuYSA9IGFkYyhjcHUsIGNwdVtuXSk7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gNDtcbn07XG5cbiRbMHg4OF0gPSBbJ0FEQyBBLEInLCBBRENfQV9uKCdiJyldO1xuJFsweDg5XSA9IFsnQURDIEEsQycsIEFEQ19BX24oJ2MnKV07XG4kWzB4OGFdID0gWydBREMgQSxEJywgQURDX0FfbignZCcpXTtcbiRbMHg4Yl0gPSBbJ0FEQyBBLEUnLCBBRENfQV9uKCdlJyldO1xuJFsweDhjXSA9IFsnQURDIEEsSCcsIEFEQ19BX24oJ2gnKV07XG4kWzB4OGRdID0gWydBREMgQSxMJywgQURDX0FfbignbCcpXTtcbiRbMHg4Zl0gPSBbJ0FEQyBBLEEnLCBBRENfQV9uKCdhJyldO1xuXG4kWzB4OGVdID0gWydBREMgQSwoSEwpJywgKGNwdSwgbW11KSA9PiB7XG4gICAgY3B1LmEgPSBhZGMoY3B1LCBtbXUucmVhZEJ5dGUoY3B1LmhsKSk7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gODtcbn1dO1xuXG4kWzB4Y2VdID0gWydBREMgQSwjJywgKGNwdSwgbW11KSA9PiB7XG4gICAgY3B1LmEgPSBhZGMoY3B1LCBtbXUucmVhZEJ5dGUoY3B1LnBjICsgMSkpO1xuICAgIGNwdS5wYyArPSAyO1xuXG4gICAgcmV0dXJuIDg7XG59XTtcblxuLyoqXG4gKiBTVUIgblxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogU3VidHJhY3QgbiBmcm9tIEEuXG4gKlxuICogVXNlIHdpdGg6XG4gKiBuID0gQSwgQiwgQywgRCwgRSwgSCwgTCwgKEhMKSwgI1xuICpcbiAqIEZsYWdzIGFmZmVjdGVkOlxuICogWiAtIFNldCBpZiByZXN1bHQgaXMgemVyby5cbiAqIE4gLSBTZXQuXG4gKiBIIC0gU2V0IGlmIG5vIGJvcnJvdyBmcm9tIGJpdCA0LlxuICogQyAtIFNldCBpZiBubyBib3Jyb3cuXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogU1VCICAgICAgICAgICAgQSAgICAgICAgICAgICA5NyAgICAgICAgNFxuICogU1VCICAgICAgICAgICAgQiAgICAgICAgICAgICA5MCAgICAgICAgNFxuICogU1VCICAgICAgICAgICAgQyAgICAgICAgICAgICA5MSAgICAgICAgNFxuICogU1VCICAgICAgICAgICAgRCAgICAgICAgICAgICA5MiAgICAgICAgNFxuICogU1VCICAgICAgICAgICAgRSAgICAgICAgICAgICA5MyAgICAgICAgNFxuICogU1VCICAgICAgICAgICAgSCAgICAgICAgICAgICA5NCAgICAgICAgNFxuICogU1VCICAgICAgICAgICAgTCAgICAgICAgICAgICA5NSAgICAgICAgNFxuICogU1VCICAgICAgICAgICAgKEhMKSAgICAgICAgICA5NiAgICAgICAgOFxuICogU1VCICAgICAgICAgICAgIyAgICAgICAgICAgICBENiAgICAgICAgOFxuICovXG5cbmZ1bmN0aW9uIHN1YiAoY3B1LCBuKSB7XG4gICAgY29uc3QgciA9IGNwdS5hIC0gbjtcblxuICAgIGNwdS5mID0gRkxBR19OO1xuICAgIGlmICgociAmIDB4ZmYpID09IDApIGNwdS5mIHw9IEZMQUdfWjtcbiAgICBpZiAoKChjcHUuYSBeIG4gXiByKSAmIDB4MTApICE9IDApIGNwdS5mIHw9IEZMQUdfSDtcbiAgICBpZiAoKHIgJiAweDEwMCkgIT0gMCkgY3B1LmYgfD0gRkxBR19DO1xuXG4gICAgcmV0dXJuIHI7XG59XG5cbmNvbnN0IFNVQl9uID0gKG4pID0+IGZ1bmN0aW9uIChjcHUpIHtcbiAgICBjcHUuYSA9IHN1YihjcHUsIGNwdVtuXSk7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gNDtcbn07XG5cbiRbMHg5MF0gPSBbJ1NVQiBCJywgU1VCX24oJ2InKV07XG4kWzB4OTFdID0gWydTVUIgQycsIFNVQl9uKCdjJyldO1xuJFsweDkyXSA9IFsnU1VCIEQnLCBTVUJfbignZCcpXTtcbiRbMHg5M10gPSBbJ1NVQiBFJywgU1VCX24oJ2UnKV07XG4kWzB4OTRdID0gWydTVUIgSCcsIFNVQl9uKCdoJyldO1xuJFsweDk1XSA9IFsnU1VCIEwnLCBTVUJfbignbCcpXTtcbiRbMHg5N10gPSBbJ1NVQiBBJywgU1VCX24oJ2EnKV07XG5cbiRbMHg5Nl0gPSBbJ1NVQiAoSEwpJywgKGNwdSwgbW11KSA9PiB7XG4gICAgY3B1LmEgPSBzdWIoY3B1LCBtbXUucmVhZEJ5dGUoY3B1LmhsKSk7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gODtcbn1dO1xuXG4kWzB4ZDZdID0gWydTVUIgIycsIChjcHUsIG1tdSkgPT4ge1xuICAgIGNwdS5hID0gc3ViKGNwdSwgbW11LnJlYWRCeXRlKGNwdS5wYyArIDEpKTtcbiAgICBjcHUucGMgKz0gMjtcblxuICAgIHJldHVybiA4O1xufV07XG5cbi8qKlxuICogU0JDIEEsblxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogU3VidHJhY3QgbiArIENhcnJ5IGZsYWcgZnJvbSBBLlxuICpcbiAqIFVzZSB3aXRoOlxuICogbiA9IEEsIEIsIEMsIEQsIEUsIEgsIEwsIChITCksICNcbiAqXG4gKiBGbGFncyBhZmZlY3RlZDpcbiAqIFogLSBTZXQgaWYgcmVzdWx0IGlzIHplcm8uXG4gKiBOIC0gU2V0LlxuICogSCAtIFNldCBpZiBubyBib3Jyb3cgZnJvbSBiaXQgNC5cbiAqIEMgLSBTZXQgaWYgbm8gYm9ycm93LlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIFNCQyAgICAgICAgICAgIEEsQSAgICAgICAgICAgOUYgICAgICAgIDRcbiAqIFNCQyAgICAgICAgICAgIEEsQiAgICAgICAgICAgOTggICAgICAgIDRcbiAqIFNCQyAgICAgICAgICAgIEEsQyAgICAgICAgICAgOTkgICAgICAgIDRcbiAqIFNCQyAgICAgICAgICAgIEEsRCAgICAgICAgICAgOUEgICAgICAgIDRcbiAqIFNCQyAgICAgICAgICAgIEEsRSAgICAgICAgICAgOUIgICAgICAgIDRcbiAqIFNCQyAgICAgICAgICAgIEEsSCAgICAgICAgICAgOUMgICAgICAgIDRcbiAqIFNCQyAgICAgICAgICAgIEEsTCAgICAgICAgICAgOUQgICAgICAgIDRcbiAqIFNCQyAgICAgICAgICAgIEEsKEhMKSAgICAgICAgOUUgICAgICAgIDhcbiAqIFNCQyAgICAgICAgICAgIEEsIyAgICAgICAgICAgREUgICAgICAgIDhcbiAqL1xuXG5mdW5jdGlvbiBzYmMgKGNwdSwgbikge1xuICAgIGNvbnN0IGN5ID0gY3B1LmYgPj4gNCAmIDE7XG4gICAgY29uc3QgciA9IGNwdS5hIC0gbiAtIGN5O1xuXG4gICAgY3B1LmYgPSBGTEFHX047XG4gICAgaWYgKChyICYgMHhmZikgPT0gMCkgY3B1LmYgfD0gRkxBR19aO1xuICAgIGlmICgoKGNwdS5hIF4gbiBeIHIpICYgMHgxMCkgIT0gMCkgY3B1LmYgfD0gRkxBR19IO1xuICAgIGlmICgociAmIDB4MTAwKSAhPSAwKSBjcHUuZiB8PSBGTEFHX0M7XG5cbiAgICByZXR1cm4gcjtcbn1cblxuY29uc3QgU0JDX0FfbiA9IChuKSA9PiBmdW5jdGlvbiAoY3B1KSB7XG4gICAgY3B1LmEgPSBzYmMoY3B1LCBjcHVbbl0pO1xuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDQ7XG59O1xuXG4kWzB4OThdID0gWydTQkMgQSxCJywgU0JDX0FfbignYicpXTtcbiRbMHg5OV0gPSBbJ1NCQyBBLEMnLCBTQkNfQV9uKCdjJyldO1xuJFsweDlhXSA9IFsnU0JDIEEsRCcsIFNCQ19BX24oJ2QnKV07XG4kWzB4OWJdID0gWydTQkMgQSxFJywgU0JDX0FfbignZScpXTtcbiRbMHg5Y10gPSBbJ1NCQyBBLEgnLCBTQkNfQV9uKCdoJyldO1xuJFsweDlkXSA9IFsnU0JDIEEsTCcsIFNCQ19BX24oJ2wnKV07XG4kWzB4OWZdID0gWydTQkMgQSxBJywgU0JDX0FfbignYScpXTtcblxuJFsweDllXSA9IFsnU0JDIEEsKEhMKScsIChjcHUsIG1tdSkgPT4ge1xuICAgIGNwdS5hID0gc2JjKGNwdSwgbW11LnJlYWRCeXRlKGNwdS5obCkpO1xuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDg7XG59XTtcblxuJFsweGRlXSA9IFsnU0JDIEEsIycsIChjcHUsIG1tdSkgPT4ge1xuICAgIGNwdS5hID0gc2JjKGNwdSwgbW11LnJlYWRCeXRlKGNwdS5wYyArIDEpKTtcbiAgICBjcHUucGMgKz0gMjtcblxuICAgIHJldHVybiA4O1xufV07XG5cbi8qKlxuICogQU5EIG5cbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIExvZ2ljYWxseSBBTkQgbiB3aXRoIEEsIHJlc3VsdCBpbiBBLlxuICpcbiAqIFVzZSB3aXRoOlxuICogbiA9IEEsIEIsIEMsIEQsIEUsIEgsIEwsIChITCksICNcbiAqXG4gKiBGbGFncyBhZmZlY3RlZDpcbiAqIFogLSBTZXQgaWYgcmVzdWx0IGlzIHplcm8uXG4gKiBOIC0gUmVzZXQuXG4gKiBIIC0gU2V0LlxuICogQyAtIFJlc2V0LlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIEFORCAgICAgICAgICAgIEEgICAgICAgICAgICAgQTcgICAgICAgIDRcbiAqIEFORCAgICAgICAgICAgIEIgICAgICAgICAgICAgQTAgICAgICAgIDRcbiAqIEFORCAgICAgICAgICAgIEMgICAgICAgICAgICAgQTEgICAgICAgIDRcbiAqIEFORCAgICAgICAgICAgIEQgICAgICAgICAgICAgQTIgICAgICAgIDRcbiAqIEFORCAgICAgICAgICAgIEUgICAgICAgICAgICAgQTMgICAgICAgIDRcbiAqIEFORCAgICAgICAgICAgIEggICAgICAgICAgICAgQTQgICAgICAgIDRcbiAqIEFORCAgICAgICAgICAgIEwgICAgICAgICAgICAgQTUgICAgICAgIDRcbiAqIEFORCAgICAgICAgICAgIChITCkgICAgICAgICAgQTYgICAgICAgIDhcbiAqIEFORCAgICAgICAgICAgICMgICAgICAgICAgICAgRTYgICAgICAgIDhcbiAqL1xuXG5mdW5jdGlvbiBhbmQgKGNwdSwgbikge1xuICAgIGNvbnN0IHIgPSBjcHUuYSAmIG47XG5cbiAgICBjcHUuZiA9IEZMQUdfSDtcbiAgICBpZiAoKHIgJiAweGZmKSA9PSAwKSBjcHUuZiB8PSBGTEFHX1o7XG5cbiAgICByZXR1cm4gcjtcbn1cblxuY29uc3QgQU5EX24gPSAobikgPT4gZnVuY3Rpb24gKGNwdSkge1xuICAgIGNwdS5hID0gYW5kKGNwdSwgY3B1W25dKTtcbiAgICBjcHUucGMgKz0gMTtcblxuICAgIHJldHVybiA0O1xufTtcblxuJFsweGEwXSA9IFsnQU5EIEInLCBBTkRfbignYicpXTtcbiRbMHhhMV0gPSBbJ0FORCBDJywgQU5EX24oJ2MnKV07XG4kWzB4YTJdID0gWydBTkQgRCcsIEFORF9uKCdkJyldO1xuJFsweGEzXSA9IFsnQU5EIEUnLCBBTkRfbignZScpXTtcbiRbMHhhNF0gPSBbJ0FORCBIJywgQU5EX24oJ2gnKV07XG4kWzB4YTVdID0gWydBTkQgTCcsIEFORF9uKCdsJyldO1xuJFsweGE3XSA9IFsnQU5EIEEnLCBBTkRfbignYScpXTtcblxuJFsweGE2XSA9IFsnQU5EIChITCknLCAoY3B1LCBtbXUpID0+IHtcbiAgICBjcHUuYSA9IGFuZChjcHUsIG1tdS5yZWFkQnl0ZShjcHUuaGwpKTtcbiAgICBjcHUucGMgKz0gMTtcblxuICAgIHJldHVybiA4O1xufV07XG5cbiRbMHhlNl0gPSBbJ0FORCAjJywgKGNwdSwgbW11KSA9PiB7XG4gICAgY3B1LmEgPSBhbmQoY3B1LCBtbXUucmVhZEJ5dGUoY3B1LnBjICsgMSkpO1xuICAgIGNwdS5wYyArPSAyO1xuXG4gICAgcmV0dXJuIDg7XG59XTtcblxuLyoqXG4gKiBPUiBuXG4gKlxuICogRGVzY3JpcHRpb246XG4gKiBMb2dpY2FsIE9SIG4gd2l0aCByZWdpc3RlciBBLCByZXN1bHQgaW4gQS5cbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIG4gPSBBLCBCLCBDLCBELCBFLCBILCBMLCAoSEwpLCAjXG4gKlxuICogRmxhZ3MgYWZmZWN0ZWQ6XG4gKiBaIC0gU2V0IGlmIHJlc3VsdCBpcyB6ZXJvLlxuICogTiAtIFJlc2V0LlxuICogSCAtIFJlc2V0LlxuICogQyAtIFJlc2V0LlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIE9SICAgICAgICAgICAgIEEgICAgICAgICAgICAgQjcgICAgICAgIDRcbiAqIE9SICAgICAgICAgICAgIEIgICAgICAgICAgICAgQjAgICAgICAgIDRcbiAqIE9SICAgICAgICAgICAgIEMgICAgICAgICAgICAgQjEgICAgICAgIDRcbiAqIE9SICAgICAgICAgICAgIEQgICAgICAgICAgICAgQjIgICAgICAgIDRcbiAqIE9SICAgICAgICAgICAgIEUgICAgICAgICAgICAgQjMgICAgICAgIDRcbiAqIE9SICAgICAgICAgICAgIEggICAgICAgICAgICAgQjQgICAgICAgIDRcbiAqIE9SICAgICAgICAgICAgIEwgICAgICAgICAgICAgQjUgICAgICAgIDRcbiAqIE9SICAgICAgICAgICAgIChITCkgICAgICAgICAgQjYgICAgICAgIDhcbiAqIE9SICAgICAgICAgICAgICMgICAgICAgICAgICAgRjYgICAgICAgIDhcbiAqL1xuXG5mdW5jdGlvbiBvciAoY3B1LCBuKSB7XG4gICAgY29uc3QgciA9IGNwdS5hIHwgbjtcblxuICAgIGNwdS5mID0gMDtcbiAgICBpZiAoKHIgJiAweGZmKSA9PSAwKSBjcHUuZiB8PSBGTEFHX1o7XG5cbiAgICByZXR1cm4gcjtcbn1cblxuY29uc3QgT1JfbiA9IChuKSA9PiBmdW5jdGlvbiAoY3B1KSB7XG4gICAgY3B1LmEgPSBvcihjcHUsIGNwdVtuXSk7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gNDtcbn07XG5cbiRbMHhiMF0gPSBbJ09SIEInLCBPUl9uKCdiJyldO1xuJFsweGIxXSA9IFsnT1IgQycsIE9SX24oJ2MnKV07XG4kWzB4YjJdID0gWydPUiBEJywgT1JfbignZCcpXTtcbiRbMHhiM10gPSBbJ09SIEUnLCBPUl9uKCdlJyldO1xuJFsweGI0XSA9IFsnT1IgSCcsIE9SX24oJ2gnKV07XG4kWzB4YjVdID0gWydPUiBMJywgT1JfbignbCcpXTtcbiRbMHhiN10gPSBbJ09SIEEnLCBPUl9uKCdhJyldO1xuXG4kWzB4YjZdID0gWydPUiAoSEwpJywgKGNwdSwgbW11KSA9PiB7XG4gICAgY3B1LmEgPSBvcihjcHUsIG1tdS5yZWFkQnl0ZShjcHUuaGwpKTtcbiAgICBjcHUucGMgKz0gMTtcblxuICAgIHJldHVybiA0O1xufV07XG5cbiRbMHhmNl0gPSBbJ09SICMnLCAoY3B1LCBtbXUpID0+IHtcbiAgICBjcHUuYSA9IG9yKGNwdSwgbW11LnJlYWRCeXRlKGNwdS5wYyArIDEpKTtcbiAgICBjcHUucGMgKz0gMjtcblxuICAgIHJldHVybiA0O1xufV07XG5cbi8qKlxuICogWE9SIG5cbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIExvZ2ljYWwgZXhjbHVzaXZlIE9SIG4gd2l0aCByZWdpc3RlciBBLCByZXN1bHQgaW4gQS5cbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIG4gPSBBLCBCLCBDLCBELCBFLCBILCBMLCAoSEwpLCAjXG4gKlxuICogRmxhZ3MgYWZmZWN0ZWQ6XG4gKiBaIC0gU2V0IGlmIHJlc3VsdCBpcyB6ZXJvLlxuICogTiAtIFJlc2V0LlxuICogSCAtIFJlc2V0LlxuICogQyAtIFJlc2V0LlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIFhPUiAgICAgICAgICAgIEEgICAgICAgICAgICAgQUYgICAgICAgIDRcbiAqIFhPUiAgICAgICAgICAgIEIgICAgICAgICAgICAgQTggICAgICAgIDRcbiAqIFhPUiAgICAgICAgICAgIEMgICAgICAgICAgICAgQTkgICAgICAgIDRcbiAqIFhPUiAgICAgICAgICAgIEQgICAgICAgICAgICAgQUEgICAgICAgIDRcbiAqIFhPUiAgICAgICAgICAgIEUgICAgICAgICAgICAgQUIgICAgICAgIDRcbiAqIFhPUiAgICAgICAgICAgIEggICAgICAgICAgICAgQUMgICAgICAgIDRcbiAqIFhPUiAgICAgICAgICAgIEwgICAgICAgICAgICAgQUQgICAgICAgIDRcbiAqIFhPUiAgICAgICAgICAgIChITCkgICAgICAgICAgQUUgICAgICAgIDhcbiAqIFhPUiAgICAgICAgICAgICMgICAgICAgICAgICAgRUUgICAgICAgIDhcbiAqL1xuXG5mdW5jdGlvbiB4b3IgKGNwdSwgbikge1xuICAgIGNvbnN0IHIgPSBjcHUuYSBeIG47XG5cbiAgICBjcHUuZiA9IDA7XG4gICAgaWYgKChyICYgMHhmZikgPT0gMCkgY3B1LmYgfD0gRkxBR19aO1xuXG4gICAgcmV0dXJuIHI7XG59XG5cbmNvbnN0IFhPUl9uID0gKG4pID0+IGZ1bmN0aW9uIChjcHUpIHtcbiAgICBjcHUuYSA9IHhvcihjcHUsIGNwdVtuXSk7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gNDtcbn07XG5cbiRbMHhhOF0gPSBbJ1hPUiBCJywgWE9SX24oJ2InKV07XG4kWzB4YTldID0gWydYT1IgQycsIFhPUl9uKCdjJyldO1xuJFsweGFhXSA9IFsnWE9SIEQnLCBYT1JfbignZCcpXTtcbiRbMHhhYl0gPSBbJ1hPUiBFJywgWE9SX24oJ2UnKV07XG4kWzB4YWNdID0gWydYT1IgSCcsIFhPUl9uKCdoJyldO1xuJFsweGFkXSA9IFsnWE9SIEwnLCBYT1JfbignbCcpXTtcbiRbMHhhZl0gPSBbJ1hPUiBBJywgWE9SX24oJ2EnKV07XG5cbiRbMHhhZV0gPSBbJ1hPUiAoSEwpJywgKGNwdSwgbW11KSA9PiB7XG4gICAgY3B1LmEgPSB4b3IoY3B1LCBtbXUucmVhZEJ5dGUoY3B1LmhsKSk7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gODtcbn1dO1xuXG4kWzB4ZWVdID0gWydYT1IgIycsIChjcHUsIG1tdSkgPT4ge1xuICAgIGNwdS5hID0geG9yKGNwdSwgbW11LnJlYWRCeXRlKGNwdS5wYyArIDEpKTtcbiAgICBjcHUucGMgKz0gMjtcblxuICAgIHJldHVybiA4O1xufV07XG5cbi8qKlxuICogQ1AgblxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogQ29tcGFyZSBBIHdpdGggbi4gVGhpcyBpcyBiYXNpY2FsbHkgYW4gQSAtIG4gc3VidHJhY3Rpb24gaW5zdHJ1Y3Rpb24gYnV0IHRoZVxuICogcmVzdWx0cyBhcmUgdGhyb3duIGF3YXkuXG4gKlxuICogVXNlIHdpdGg6XG4gKiBuID0gQSwgQiwgQywgRCwgRSwgSCwgTCwgKEhMKSwgI1xuICpcbiAqIEZsYWdzIGFmZmVjdGVkOlxuICogWiAtIFNldCBpZiByZXN1bHQgaXMgemVyby4gKFNldCBpZiBBPW4uKVxuICogTiAtIFNldC5cbiAqIEggLSBTZXQgaWYgbm8gYm9ycm93IGZyb20gYml0IDQuXG4gKiBDIC0gU2V0IGZvciBubyBib3Jyb3cuIChTZXQgaWYgQTxuLilcbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBDUCAgICAgICAgICAgICBBICAgICAgICAgICAgIEJGICAgICAgICA0XG4gKiBDUCAgICAgICAgICAgICBCICAgICAgICAgICAgIEI4ICAgICAgICA0XG4gKiBDUCAgICAgICAgICAgICBDICAgICAgICAgICAgIEI5ICAgICAgICA0XG4gKiBDUCAgICAgICAgICAgICBEICAgICAgICAgICAgIEJBICAgICAgICA0XG4gKiBDUCAgICAgICAgICAgICBFICAgICAgICAgICAgIEJCICAgICAgICA0XG4gKiBDUCAgICAgICAgICAgICBIICAgICAgICAgICAgIEJDICAgICAgICA0XG4gKiBDUCAgICAgICAgICAgICBMICAgICAgICAgICAgIEJEICAgICAgICA0XG4gKiBDUCAgICAgICAgICAgICAoSEwpICAgICAgICAgIEJFICAgICAgICA4XG4gKiBDUCAgICAgICAgICAgICAjICAgICAgICAgICAgIEZFICAgICAgICA4XG4gKi9cblxuY29uc3QgQ1BfbiA9IChuKSA9PiBmdW5jdGlvbiAoY3B1KSB7XG4gICAgc3ViKGNwdSwgY3B1W25dKTtcbiAgICBjcHUucGMgKz0gMTtcblxuICAgIHJldHVybiA0O1xufTtcblxuJFsweGI4XSA9IFsnQ1AgQicsIENQX24oJ2InKV07XG4kWzB4YjldID0gWydDUCBDJywgQ1BfbignYycpXTtcbiRbMHhiYV0gPSBbJ0NQIEQnLCBDUF9uKCdkJyldO1xuJFsweGJiXSA9IFsnQ1AgRScsIENQX24oJ2UnKV07XG4kWzB4YmNdID0gWydDUCBIJywgQ1BfbignaCcpXTtcbiRbMHhiZF0gPSBbJ0NQIEwnLCBDUF9uKCdsJyldO1xuJFsweGJmXSA9IFsnQ1AgQScsIENQX24oJ2EnKV07XG5cbiRbMHhiZV0gPSBbJ0NQIChITCknLCAoY3B1LCBtbXUpID0+IHtcbiAgICBzdWIoY3B1LCBtbXUucmVhZEJ5dGUoY3B1LmhsKSk7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gODtcbn1dO1xuXG4kWzB4ZmVdID0gWydDUCAjJywgKGNwdSwgbW11KSA9PiB7XG4gICAgc3ViKGNwdSwgbW11LnJlYWRCeXRlKGNwdS5wYyArIDEpKTtcbiAgICBjcHUucGMgKz0gMjtcblxuICAgIHJldHVybiA4O1xufV07XG5cbi8qKlxuICogSU5DIG5cbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIEluY3JlbWVudCByZWdpc3RlciBuLlxuICpcbiAqIFVzZSB3aXRoOlxuICogbiA9IEEsIEIsIEMsIEQsIEUsIEgsIEwsIChITClcbiAqXG4gKiBGbGFncyBhZmZlY3RlZDpcbiAqIFogLSBTZXQgaWYgcmVzdWx0IGlzIHplcm8uXG4gKiBOIC0gUmVzZXQuXG4gKiBIIC0gU2V0IGlmIGNhcnJ5IGZyb20gYml0IDMuXG4gKiBDIC0gTm90IGFmZmVjdGVkLlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIElOQyAgICAgICAgICAgIEEgICAgICAgICAgICAgM0MgICAgICAgIDRcbiAqIElOQyAgICAgICAgICAgIEIgICAgICAgICAgICAgMDQgICAgICAgIDRcbiAqIElOQyAgICAgICAgICAgIEMgICAgICAgICAgICAgMEMgICAgICAgIDRcbiAqIElOQyAgICAgICAgICAgIEQgICAgICAgICAgICAgMTQgICAgICAgIDRcbiAqIElOQyAgICAgICAgICAgIEUgICAgICAgICAgICAgMUMgICAgICAgIDRcbiAqIElOQyAgICAgICAgICAgIEggICAgICAgICAgICAgMjQgICAgICAgIDRcbiAqIElOQyAgICAgICAgICAgIEwgICAgICAgICAgICAgMkMgICAgICAgIDRcbiAqIElOQyAgICAgICAgICAgIChITCkgICAgICAgICAgMzQgICAgICAgIDEyXG4gKi9cblxuZnVuY3Rpb24gaW5jIChjcHUsIG4pIHtcbiAgICBjb25zdCByID0gbiArIDE7XG5cbiAgICBjcHUuZiAmPSB+MHhlMDtcbiAgICBpZiAoKHIgJiAweGZmKSA9PSAwKSBjcHUuZiB8PSBGTEFHX1o7XG4gICAgaWYgKChuICYgMHhmKSA9PSAweGYpIGNwdS5mIHw9IEZMQUdfSDtcblxuICAgIHJldHVybiByO1xufVxuXG5jb25zdCBJTkNfbiA9IChuKSA9PiBmdW5jdGlvbiAoY3B1KSB7XG4gICAgY3B1W25dID0gaW5jKGNwdSwgY3B1W25dKTtcbiAgICBjcHUucGMgKz0gMTtcblxuICAgIHJldHVybiA0O1xufTtcblxuJFsweDA0XSA9IFsnSU5DIEInLCBJTkNfbignYicpXTtcbiRbMHgwY10gPSBbJ0lOQyBDJywgSU5DX24oJ2MnKV07XG4kWzB4MTRdID0gWydJTkMgRCcsIElOQ19uKCdkJyldO1xuJFsweDFjXSA9IFsnSU5DIEUnLCBJTkNfbignZScpXTtcbiRbMHgyNF0gPSBbJ0lOQyBIJywgSU5DX24oJ2gnKV07XG4kWzB4MmNdID0gWydJTkMgTCcsIElOQ19uKCdsJyldO1xuJFsweDNjXSA9IFsnSU5DIEEnLCBJTkNfbignYScpXTtcblxuJFsweDM0XSA9IFsnSU5DIChITCknLCAoY3B1LCBtbXUpID0+IHtcbiAgICBjb25zdCBuID0gbW11LnJlYWRCeXRlKGNwdS5obCk7XG4gICAgbW11LndyaXRlQnl0ZShjcHUuaGwsIGluYyhjcHUsIG4pKTtcbiAgICBjcHUucGMgKz0gMTtcblxuICAgIHJldHVybiAxMjtcbn1dO1xuXG4vKipcbiAqIERFQyBuXG4gKlxuICogRGVzY3JpcHRpb246XG4gKiBEZWNyZW1lbnQgcmVnaXN0ZXIgbi5cbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIG4gPSBBLCBCLCBDLCBELCBFLCBILCBMLCAoSEwpXG4gKlxuICogRmxhZ3MgYWZmZWN0ZWQ6XG4gKiBaIC0gU2V0IGlmIHJlc2VsdCBpcyB6ZXJvLlxuICogTiAtIFNldC5cbiAqIEggLSBTZXQgaWYgbm8gYm9ycm93IGZyb20gYml0IDQuXG4gKiBDIC0gTm90IGFmZmVjdGVkLlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIERFQyAgICAgICAgICAgIEEgICAgICAgICAgICAgM0QgICAgICAgIDRcbiAqIERFQyAgICAgICAgICAgIEIgICAgICAgICAgICAgMDUgICAgICAgIDRcbiAqIERFQyAgICAgICAgICAgIEMgICAgICAgICAgICAgMEQgICAgICAgIDRcbiAqIERFQyAgICAgICAgICAgIEQgICAgICAgICAgICAgMTUgICAgICAgIDRcbiAqIERFQyAgICAgICAgICAgIEUgICAgICAgICAgICAgMUQgICAgICAgIDRcbiAqIERFQyAgICAgICAgICAgIEggICAgICAgICAgICAgMjUgICAgICAgIDRcbiAqIERFQyAgICAgICAgICAgIEwgICAgICAgICAgICAgMkQgICAgICAgIDRcbiAqIERFQyAgICAgICAgICAgIChITCkgICAgICAgICAgMzUgICAgICAgIDEyXG4gKi9cblxuZnVuY3Rpb24gZGVjIChjcHUsIG4pIHtcbiAgICBjb25zdCByID0gbiAtIDE7XG5cbiAgICBjcHUuZiAmPSB+MHhlMDtcbiAgICBpZiAoKHIgJiAweGZmKSA9PSAwKSBjcHUuZiB8PSBGTEFHX1o7XG4gICAgY3B1LmYgfD0gRkxBR19OO1xuICAgIGlmICgobiAmIDB4ZikgPT0gMCkgY3B1LmYgfD0gRkxBR19IO1xuXG4gICAgcmV0dXJuIHI7XG59XG5cbmNvbnN0IERFQ19uID0gKG4pID0+IGZ1bmN0aW9uIChjcHUpIHtcbiAgICBjcHVbbl0gPSBkZWMoY3B1LCBjcHVbbl0pO1xuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDQ7XG59O1xuXG4kWzB4MDVdID0gWydERUMgQicsIERFQ19uKCdiJyldO1xuJFsweDBkXSA9IFsnREVDIEMnLCBERUNfbignYycpXTtcbiRbMHgxNV0gPSBbJ0RFQyBEJywgREVDX24oJ2QnKV07XG4kWzB4MWRdID0gWydERUMgRScsIERFQ19uKCdlJyldO1xuJFsweDI1XSA9IFsnREVDIEgnLCBERUNfbignaCcpXTtcbiRbMHgyZF0gPSBbJ0RFQyBMJywgREVDX24oJ2wnKV07XG4kWzB4M2RdID0gWydERUMgQScsIERFQ19uKCdhJyldO1xuXG4kWzB4MzVdID0gWydERUMgKEhMKScsIChjcHUsIG1tdSkgPT4ge1xuICAgIGNvbnN0IG4gPSBtbXUucmVhZEJ5dGUoY3B1LmhsKTtcbiAgICBtbXUud3JpdGVCeXRlKGNwdS5obCwgZGVjKGNwdSwgbikpO1xuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDEyO1xufV07XG5cbi8vIDE2LUJpdCBBcml0aG1ldGljXG5cbi8qKlxuICogQUREIEhMLG5cbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIEFkZCBuIHRvIEhMLlxuICpcbiAqIFVzZSB3aXRoOlxuICogbiA9IEJDLCBERSwgSEwsIFNQXG4gKlxuICogRmxhZ3MgYWZmZWN0ZWQ6XG4gKiBaIC0gTm90IGFmZmVjdGVkLlxuICogTiAtIFJlc2V0LlxuICogSCAtIFNldCBpZiBjYXJyeSBmcm9tIGJpdCAxMS5cbiAqIEMgLSBTZXQgaWYgY2FycnkgZnJvbSBiaXQgMTUuXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogQUREICAgICAgICAgICAgSEwsQkMgICAgICAgICAwOSAgICAgICAgOFxuICogQUREICAgICAgICAgICAgSEwsREUgICAgICAgICAxOSAgICAgICAgOFxuICogQUREICAgICAgICAgICAgSEwsSEwgICAgICAgICAyOSAgICAgICAgOFxuICogQUREICAgICAgICAgICAgSEwsU1AgICAgICAgICAzOSAgICAgICAgOFxuICovXG5cbmNvbnN0IEFERF9ITF9uID0gKG4pID0+IGZ1bmN0aW9uIChjcHUsIG1tdSkge1xuICAgIGNvbnN0IHIgPSBjcHUuaGwgKyBjcHVbbl07XG5cbiAgICBjcHUuZiAmPSB+MHg3MDtcbiAgICBpZiAoKChjcHUuaGwgXiBjcHVbbl0gXiByKSAmIDB4MTAwMCkgIT0gMCkgY3B1LmYgfD0gRkxBR19IO1xuICAgIGlmICgociAmIDB4MTAwMDApICE9IDApIGNwdS5mIHw9IEZMQUdfQztcblxuICAgIGNwdS5obCA9IHI7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gODtcbn07XG5cbiRbMHgwOV0gPSBbJ0FERCBITCxCQycsIEFERF9ITF9uKCdiYycpXTtcbiRbMHgxOV0gPSBbJ0FERCBITCxERScsIEFERF9ITF9uKCdkZScpXTtcbiRbMHgyOV0gPSBbJ0FERCBITCxITCcsIEFERF9ITF9uKCdobCcpXTtcbiRbMHgzOV0gPSBbJ0FERCBITCxTUCcsIEFERF9ITF9uKCdzcCcpXTtcblxuLyoqXG4gKiBBREQgU1AsblxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogQWRkIG4gdG8gU3RhY2sgUG9pbnRlciAoU1ApLlxuICpcbiAqIFVzZSB3aXRoOlxuICogbiA9IG9uZSBieXRlIHNpZ25lZCBpbW1lZGlhdGUgdmFsdWUgKCMpLlxuICpcbiAqIEZsYWdzIGFmZmVjdGVkOlxuICogWiAtIFJlc2V0LlxuICogTiAtIFJlc2V0LlxuICogSCAtIFNldCBvciByZXNldCBhY2NvcmRpbmcgdG8gb3BlcmF0aW9uLlxuICogQyAtIFNldCBvciByZXNldCBhY2NvcmRpbmcgdG8gb3BlcmF0aW9uLlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIEFERCAgICAgICAgICAgIFNQLCMgICAgICAgICAgRTggICAgICAgIDE2XG4gKi9cblxuJFsweGU4XSA9IFsnQUREIFNQLCMnLCAoY3B1LCBtbXUpID0+IHtcbiAgICBjcHUuc3AgPSBhZGRfc3BfbihjcHUsIG1tdSk7XG4gICAgY3B1LnBjICs9IDI7XG5cbiAgICByZXR1cm4gMTY7XG59XTtcblxuLyoqXG4gKiBJTkMgbm5cbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIEluY3JlbWVudCByZWdpc3RlciBubi5cbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIG5uID0gQkMsIERFLCBITCwgU1BcbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBJTkMgICAgICAgICAgICBCQyAgICAgICAgICAgIDAzICAgICAgICA4XG4gKiBJTkMgICAgICAgICAgICBERSAgICAgICAgICAgIDEzICAgICAgICA4XG4gKiBJTkMgICAgICAgICAgICBITCAgICAgICAgICAgIDIzICAgICAgICA4XG4gKiBJTkMgICAgICAgICAgICBTUCAgICAgICAgICAgIDMzICAgICAgICA4XG4gKi9cblxuY29uc3QgSU5DX25uID0gKG5uKSA9PiBmdW5jdGlvbiAoY3B1KSB7XG4gICAgY3B1W25uXSsrO1xuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDg7XG59O1xuXG4kWzB4MDNdID0gWydJTkMgQkMnLCBJTkNfbm4oJ2JjJyldO1xuJFsweDEzXSA9IFsnSU5DIERFJywgSU5DX25uKCdkZScpXTtcbiRbMHgyM10gPSBbJ0lOQyBITCcsIElOQ19ubignaGwnKV07XG4kWzB4MzNdID0gWydJTkMgU1AnLCBJTkNfbm4oJ3NwJyldO1xuXG4vKipcbiAqIERFQyBublxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogRGVjcmVtZW50IHJlZ2lzdGVyIG5uLlxuICpcbiAqIFVzZSB3aXRoOlxuICogbm4gPSBCQywgREUsIEhMLCBTUFxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIERFQyAgICAgICAgICAgIEJDICAgICAgICAgICAgMEIgICAgICAgIDhcbiAqIERFQyAgICAgICAgICAgIERFICAgICAgICAgICAgMUIgICAgICAgIDhcbiAqIERFQyAgICAgICAgICAgIEhMICAgICAgICAgICAgMkIgICAgICAgIDhcbiAqIERFQyAgICAgICAgICAgIFNQICAgICAgICAgICAgM0IgICAgICAgIDhcbiAqL1xuXG5jb25zdCBERUNfbm4gPSAobm4pID0+IGZ1bmN0aW9uIChjcHUpIHtcbiAgICBjcHVbbm5dLS07XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gODtcbn07XG5cbiRbMHgwYl0gPSBbJ0RFQyBCQycsIERFQ19ubignYmMnKV07XG4kWzB4MWJdID0gWydERUMgREUnLCBERUNfbm4oJ2RlJyldO1xuJFsweDJiXSA9IFsnREVDIEhMJywgREVDX25uKCdobCcpXTtcbiRbMHgzYl0gPSBbJ0RFQyBTUCcsIERFQ19ubignc3AnKV07XG5cbi8vIE1pc2NlbGxhbmVvdXNcblxuLyoqXG4gKiBTV0FQIG5cbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIFN3YXAgdXBwZXIgJiBsb3dlciBuaWJsZXMgb2Ygbi5cbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIG4gPSBBLCBCLCBDLCBELCBFLCBILCBMLCAoSEwpXG4gKlxuICogRmxhZ3MgYWZmZWN0ZWQ6XG4gKiBaIC0gU2V0IGlmIHJlc3VsdCBpcyB6ZXJvLlxuICogTiAtIFJlc2V0LlxuICogSCAtIFJlc2V0LlxuICogQyAtIFJlc2V0LlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIFNXQVAgICAgICAgICAgIEEgICAgICAgICAgICAgQ0IgMzcgICAgIDhcbiAqIFNXQVAgICAgICAgICAgIEIgICAgICAgICAgICAgQ0IgMzAgICAgIDhcbiAqIFNXQVAgICAgICAgICAgIEMgICAgICAgICAgICAgQ0IgMzEgICAgIDhcbiAqIFNXQVAgICAgICAgICAgIEQgICAgICAgICAgICAgQ0IgMzIgICAgIDhcbiAqIFNXQVAgICAgICAgICAgIEUgICAgICAgICAgICAgQ0IgMzMgICAgIDhcbiAqIFNXQVAgICAgICAgICAgIEggICAgICAgICAgICAgQ0IgMzQgICAgIDhcbiAqIFNXQVAgICAgICAgICAgIEwgICAgICAgICAgICAgQ0IgMzUgICAgIDhcbiAqIFNXQVAgICAgICAgICAgIChITCkgICAgICAgICAgQ0IgMzYgICAgIDE2XG4gKi9cblxuZnVuY3Rpb24gc3dhcCAoY3B1LCBuKSB7XG4gICAgY29uc3QgciA9IG4gPDwgNCB8IG4gPj4gNDtcblxuICAgIGNwdS5mID0gMDtcbiAgICBpZiAoKHIgJiAweGZmKSA9PSAwKSBjcHUuZiB8PSBGTEFHX1o7XG5cbiAgICByZXR1cm4gcjtcbn1cblxuY29uc3QgU1dBUF9uID0gKG4pID0+IGZ1bmN0aW9uIChjcHUpIHtcbiAgICBjcHVbbl0gPSBzd2FwKGNwdSwgY3B1W25dKTtcbiAgICBjcHUucGMgKz0gMjtcblxuICAgIHJldHVybiA4O1xufTtcblxuJGNiWzB4MzBdID0gWydTV0FQIEInLCBTV0FQX24oJ2InKV07XG4kY2JbMHgzMV0gPSBbJ1NXQVAgQycsIFNXQVBfbignYycpXTtcbiRjYlsweDMyXSA9IFsnU1dBUCBEJywgU1dBUF9uKCdkJyldO1xuJGNiWzB4MzNdID0gWydTV0FQIEUnLCBTV0FQX24oJ2UnKV07XG4kY2JbMHgzNF0gPSBbJ1NXQVAgSCcsIFNXQVBfbignaCcpXTtcbiRjYlsweDM1XSA9IFsnU1dBUCBMJywgU1dBUF9uKCdsJyldO1xuJGNiWzB4MzddID0gWydTV0FQIEEnLCBTV0FQX24oJ2EnKV07XG5cbiRjYlsweDM2XSA9IFsnU1dBUCAoSEwpJywgKGNwdSwgbW11KSA9PiB7XG4gICAgY29uc3QgbiA9IG1tdS5yZWFkQnl0ZShjcHUuaGwpO1xuICAgIG1tdS53cml0ZUJ5dGUoY3B1LmhsLCBzd2FwKGNwdSwgbikpO1xuICAgIGNwdS5wYyArPSAyO1xuXG4gICAgcmV0dXJuIDE2O1xufV07XG5cbi8qKlxuICogREFBXG4gKlxuICogRGVzY3JpcHRpb246XG4gKiBEZWNpbWFsIGFkanVzdCByZWdpc3RlciBBLlxuICogVGhpcyBpbnN0cnVjdGlvbiBhZGp1c3RzIHJlZ2lzdGVyIEEgc28gdGhhdCB0aGUgY29ycmVjdCByZXByZXNlbnRhdGlvbiBvZlxuICogQmluYXJ5IENvZGVkIERlY2ltYWwgKEJDRCkgaXMgb2J0YWluZWQuXG4gKlxuICogRmxhZ3MgYWZmZWN0ZWQ6XG4gKiBaIC0gU2V0IGlmIHJlZ2lzdGVyIEEgaXMgemVyby5cbiAqIE4gLSBOb3QgYWZmZWN0ZWQuXG4gKiBIIC0gUmVzZXQuXG4gKiBDIC0gU2V0IG9yIHJlc2V0IGFjY29yZGluZyB0byBvcGVyYXRpb25cbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBEQUEgICAgICAgICAgICAtIC8gLSAgICAgICAgIDI3ICAgICAgICA0XG4gKi9cblxuJFsweDI3XSA9IFsnREFBJywgKGNwdSkgPT4ge1xuICAgIGxldCByO1xuICAgIGxldCBhZGp1c3QgPSAwO1xuXG4gICAgaWYgKGNwdS5mICYgRkxBR19IKSBhZGp1c3QgfD0gMHgwNjtcbiAgICBpZiAoY3B1LmYgJiBGTEFHX0MpIGFkanVzdCB8PSAweDYwO1xuXG4gICAgaWYgKGNwdS5mICYgRkxBR19OKSByID0gY3B1LmEgLSBhZGp1c3Q7XG4gICAgZWxzZSB7XG4gICAgICAgIGlmICgoY3B1LmEgJiAweGYpID4gMHg5KSBhZGp1c3QgfD0gMHgwNjtcbiAgICAgICAgaWYgKGNwdS5hID4gMHg5OSkgYWRqdXN0IHw9IDB4NjA7XG4gICAgICAgIHIgPSBjcHUuYSArIGFkanVzdDtcbiAgICB9XG5cbiAgICBjcHUuZiAmPSB+MHhiMDtcbiAgICBpZiAoKHIgJiAweGZmKSA9PSAwKSBjcHUuZiB8PSBGTEFHX1o7XG4gICAgaWYgKChhZGp1c3QgJiAweDYwKSAhPSAwKSBjcHUuZiB8PSBGTEFHX0M7XG5cbiAgICBjcHUuYSA9IHI7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gNDtcbn1dO1xuXG4vKipcbiAqIENQTFxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogQ29tcGxlbWVudCBBIHJlZ2lzdGVyLiAoRmxpcCBhbGwgYml0cy4pXG4gKlxuICogRmxhZ3MgYWZmZWN0ZWQ6XG4gKiBaIC0gTm90IGFmZmVjdGVkLlxuICogTiAtIFNldC5cbiAqIEggLSBTZXQuXG4gKiBDIC0gTm90IGFmZmVjdGVkLlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIENQTCAgICAgICAgICAgIC0gLyAtICAgICAgICAgMkYgICAgICAgIDRcbiAqL1xuXG4kWzB4MmZdID0gWydDUEwnLCAoY3B1KSA9PiB7XG4gICAgY3B1LmEgXj0gMHhmZjtcbiAgICBjcHUuZiB8PSAweDYwO1xuXG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gNDtcbn1dO1xuXG4vKipcbiAqIENDRlxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogQ29tcGxlbWVudCBjYXJyeSBmbGFnLlxuICogSWYgQyBmbGFnIGlzIHNldCwgdGhlbiByZXNldCBpdC5cbiAqIElmIEMgZmxhZyBpcyByZXNldCwgdGhlbiBzZXQgaXQuXG4gKlxuICogRmxhZ3MgYWZmZWN0ZWQ6XG4gKiBaIC0gTm90IGFmZmVjdGVkLlxuICogTiAtIFJlc2V0LlxuICogSCAtIFJlc2V0LlxuICogQyAtIENvbXBsZW1lbnRlZC5cbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBDRkYgICAgICAgICAgICAtIC8gLSAgICAgICAgIDNGICAgICAgICA0XG4gKi9cblxuJFsweDNmXSA9IFsnQ0NGJywgKGNwdSkgPT4ge1xuICAgIGNwdS5mICY9IH4weDYwO1xuICAgIGNwdS5mIF49IEZMQUdfQztcblxuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDQ7XG59XTtcblxuLyoqXG4gKiBTQ0ZcbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIFNldCBDYXJyeSBmbGFnLlxuICpcbiAqIEZsYWdzIGFmZmVjdGVkOlxuICogWiAtIE5vdCBhZmZlY3RlZC5cbiAqIE4gLSBSZXNldC5cbiAqIEggLSBSZXNldC5cbiAqIEMgLSBTZXQuXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogU0NGICAgICAgICAgICAgLSAvIC0gICAgICAgICAzNyAgICAgICAgNFxuICovXG5cbiRbMHgzN10gPSBbJ1NDRicsIChjcHUpID0+IHtcbiAgICBjcHUuZiAmPSB+MHg2MDtcbiAgICBjcHUuZiB8PSBGTEFHX0M7XG5cbiAgICBjcHUucGMgKz0gMTtcblxuICAgIHJldHVybiA0O1xufV07XG5cbi8qKlxuICogTk9QXG4gKlxuICogRGVzY3JpcHRpb246XG4gKiBObyBvcGVyYXRpb24uXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogTk9QICAgICAgICAgICAgLSAvIC0gICAgICAgICAwMCAgICAgICAgNFxuICovXG5cbiRbMHgwMF0gPSBbJ05PUCcsIChjcHUpID0+IHtcbiAgICBjcHUucGMgKz0gMTtcblxuICAgIHJldHVybiA0O1xufV07XG5cbi8qKlxuICogSEFMVFxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogUG93ZXIgZG93biBDUFUgdW50aWwgYW4gaW50ZXJydXB0IG9jY3Vycy4gVXNlIHRoaXMgd2hlbiBldmVyIHBvc3NpYmxlIHRvXG4gKiByZWR1Y2UgZW5lcmd5IGNvbnN1bXB0aW9uLlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIE5PUCAgICAgICAgICAgIC0gLyAtICAgICAgICAgNzYgICAgICAgIDRcbiAqL1xuXG4kWzB4NzZdID0gWydIQUxUJywgKGNwdSkgPT4ge1xuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDQ7XG59XTtcblxuLyoqXG4gKiBTVE9QXG4gKlxuICogRGVzY3JpcHRpb246XG4gKiBIYWx0IENQVSAmIExDRCBkaXNwbGF5IHVudGlsIGJ1dHRvbiBwcmVzc2VkLlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIFNUT1AgICAgICAgICAgIC0gLyAtICAgICAgICAgMTAgMDAgICAgIDRcbiAqL1xuXG4kWzB4MTBdID0gWydTVE9QJywgKGNwdSkgPT4ge1xuICAgIGNwdS5wYyArPSAyO1xuXG4gICAgcmV0dXJuIDQ7XG59XTtcblxuLyoqXG4gKiBESVxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogVGhpcyBpbnN0cnVjdGlvbiBkaXNhYmxlcyBpbnRlcnJ1cHRzIGJ1dCBub3QgaW1tZWRpYXRlbHkuIEludGVycnVwdHNcbiAqIGluc3RydWN0aW9uIGFmdGVyIERJIGlzIGV4ZWN1dGVkLlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIERJICAgICAgICAgICAgIC0gLyAtICAgICAgICAgRjMgICAgICAgIDRcbiAqL1xuXG4kWzB4ZjNdID0gWydESScsIChjcHUpID0+IHtcbiAgICBjcHUuaW1lID0gZmFsc2U7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gNDtcbn1dO1xuXG4vKipcbiAqIEVJXG4gKlxuICogRGVzY3JpcHRpb246XG4gKiBFbmFibGUgaW50ZXJydXB0cy4gVGhpcyBpbnRydWN0aW9uIGVuYWJsZXMgaW50ZXJydXB0cyBidXQgbm90IGltbWVkaWF0ZWx5LlxuICogSW50ZXJydXB0cyBhcmUgZW5hYmxlZCBhZnRlciBpbnN0cnVjdGlvbiBhZnRlciBFSSBpcyBleGVjdXRlZC5cbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBFSSAgICAgICAgICAgICAtIC8gLSAgICAgICAgIEZCICAgICAgICA0XG4gKi9cblxuJFsweGZiXSA9IFsnRUknLCAoY3B1KSA9PiB7XG4gICAgY3B1LmltZSA9IHRydWU7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gNDtcbn1dO1xuXG4vLyBSb3RhdGVzICYgU2hpZnRzXG5cbi8qKlxuICogUkxDQVxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogUm90YXRlIEEgbGVmdC4gT2xkIGJpdCA3IHRvIENhcnJ5IGZsYWcuXG4gKlxuICogRmxhZ3MgYWZmZWN0ZWQ6XG4gKiBaIC0gU2V0IGlmIHJlc3VsdCBpcyB6ZXJvLlxuICogTiAtIFJlc2V0LlxuICogSCAtIFJlc2V0LlxuICogQyAtIENvbnRhaW5zIG9sZCBiaXQgNyBkYXRhLlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIFJMQ0EgICAgICAgICAgIC0gLyAtICAgICAgICAgMDcgICAgICAgIDRcbiAqL1xuXG4kWzB4MDddID0gWydSTENBJywgKGNwdSkgPT4ge1xuICAgIGNvbnN0IGN5ID0gY3B1LmEgPj4gNztcblxuICAgIGNwdS5mID0gMDtcbiAgICBpZiAoY3kgIT0gMCkgY3B1LmYgfD0gRkxBR19DO1xuXG4gICAgY3B1LmEgPSBjcHUuYSA8PCAxIHwgY3k7XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gNDtcbn1dO1xuXG4vKipcbiAqIFJMQVxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogUm90YXRlIEEgbGVmdCB0aHJvdWdoIENhcnJ5IGZsYWcuXG4gKlxuICogRmxhZ3MgYWZmZWN0ZWQ6XG4gKiBaIC0gU2V0IGlmIHJlc3VsdCBpcyB6ZXJvXG4gKiBOIC0gUmVzZXQuXG4gKiBIIC0gUmVzZXQuXG4gKiBDIC0gQ29udGFpbnMgb2xkIGJpdCA3IGRhdGEuXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogUkxBICAgICAgICAgICAgLSAvIC0gICAgICAgICAgMTcgICAgICAgIDRcbiAqL1xuXG4kWzB4MTddID0gWydSTEEnLCAoY3B1KSA9PiB7XG4gICAgY29uc3QgbmV3Y2FycnkgPSBjcHUuYSA+PiA3O1xuICAgIGNvbnN0IG9sZGNhcnJ5ID0gY3B1LmYgPj4gNCAmIDE7XG5cbiAgICBjcHUuZiA9IDA7XG4gICAgaWYgKG5ld2NhcnJ5ICE9IDApIGNwdS5mIHw9IEZMQUdfQztcblxuICAgIGNwdS5hID0gY3B1LmEgPDwgMSB8IG9sZGNhcnJ5O1xuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDQ7XG59XTtcblxuLyoqXG4gKiBSUkNBXG4gKlxuICogRGVzY3JpcHRpb246XG4gKiBSb3RhdGUgQSByaWdodC4gT2xkIGJpdCAwIHRvIENhcnJ5IGZsYWcuXG4gKlxuICogRmxhZ3MgYWZmZWN0ZWQ6XG4gKiBaIC0gU2V0IGlmIHJlc3VsdCBpcyB6ZXJvLlxuICogTiAtIFJlc2V0LlxuICogSCAtIFJlc2V0LlxuICogQyAtIENvbnRhaW5zIG9sZCBiaXQgMCBkYXRhLlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIFJSQ0EgICAgICAgICAgIC0gLyAtICAgICAgICAgMEYgICAgICAgIDRcbiAqL1xuXG4kWzB4MGZdID0gWydSUkNBJywgKGNwdSkgPT4ge1xuICAgIGNvbnN0IGN5ID0gY3B1LmEgJiAxO1xuXG4gICAgY3B1LmYgPSAwO1xuICAgIGlmIChjeSAhPSAwKSBjcHUuZiB8PSBGTEFHX0M7XG5cbiAgICBjcHUuYSA9IGNwdS5hID4+IDEgfCBjeSA8PCA3O1xuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDQ7XG59XTtcblxuLyoqXG4gKiBSUkFcbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIFJvdGF0ZSBBIHJpZ2h0IHRocm91Z2ggQ2FycnkgZmxhZy5cbiAqXG4gKiBGbGFncyBhZmZlY3RlZDpcbiAqIFogLSBTZXQgaWYgcmVzdWx0IGlzIHplcm8uXG4gKiBOIC0gUmVzZXQuXG4gKiBIIC0gUmVzZXQuXG4gKiBDIC0gQ29udGFpbnMgb2xkIGJpdCAwIGRhdGEuXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogUlJBICAgICAgICAgICAgLSAvIC0gICAgICAgICAxRiAgICAgICAgNFxuICovXG5cbiRbMHgxZl0gPSBbJ1JSQScsIChjcHUpID0+IHtcbiAgICBjb25zdCBuZXdjYXJyeSA9IGNwdS5hICYgMTtcbiAgICBjb25zdCBvbGRjYXJyeSA9IGNwdS5mID4+IDQgJiAxO1xuXG4gICAgY3B1LmYgPSAwO1xuICAgIGlmIChuZXdjYXJyeSAhPSAwKSBjcHUuZiB8PSBGTEFHX0M7XG5cbiAgICBjcHUuYSA9IGNwdS5hID4+IDEgfCBvbGRjYXJyeSA8PCA3O1xuICAgIGNwdS5wYyArPSAxO1xuXG4gICAgcmV0dXJuIDQ7XG59XTtcblxuLyoqXG4gKiBSTEMgblxuICpcbiAqIERlc2NyaXB0aW9uXG4gKiBSb3RhdGUgbiBsZWZ0LiBPbGQgYml0IDcgdG8gQ2FycnkgZmxhZy5cbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIG4gPSBBLCBCLCBDLCBELCBFLCBILCBMLCAoSEwpXG4gKlxuICogRmxhZ3MgYWZmZWN0ZWQ6XG4gKiBaIC0gU2V0IGlmIHJlc3VsdCBpcyB6ZXJvLlxuICogTiAtIFJlc2V0LlxuICogSCAtIFJlc2V0LlxuICogQyAtIENvbnRhaW5zIG9sZCBiaXQgNyBkYXRhLlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIFJMQyAgICAgICAgICAgIEEgICAgICAgICAgICAgQ0IgMDcgICAgIDhcbiAqIFJMQyAgICAgICAgICAgIEIgICAgICAgICAgICAgQ0IgMDAgICAgIDhcbiAqIFJMQyAgICAgICAgICAgIEMgICAgICAgICAgICAgQ0IgMDEgICAgIDhcbiAqIFJMQyAgICAgICAgICAgIEQgICAgICAgICAgICAgQ0IgMDIgICAgIDhcbiAqIFJMQyAgICAgICAgICAgIEUgICAgICAgICAgICAgQ0IgMDMgICAgIDhcbiAqIFJMQyAgICAgICAgICAgIEggICAgICAgICAgICAgQ0IgMDQgICAgIDhcbiAqIFJMQyAgICAgICAgICAgIEwgICAgICAgICAgICAgQ0IgMDUgICAgIDhcbiAqIFJMQyAgICAgICAgICAgIChITCkgICAgICAgICAgQ0IgMDYgICAgIDE2XG4gKi9cblxuZnVuY3Rpb24gcmxjIChjcHUsIG4pIHtcbiAgICBjb25zdCByID0gbiA8PCAxIHwgbiA+PiA3O1xuXG4gICAgY3B1LmYgPSAwO1xuICAgIGlmICgociAmIDB4ZmYpID09IDApIGNwdS5mIHw9IEZMQUdfWjtcbiAgICBpZiAoKG4gJiAweDgwKSAhPSAwKSBjcHUuZiB8PSBGTEFHX0M7XG5cbiAgICByZXR1cm4gcjtcbn1cblxuY29uc3QgUkxDX24gPSAobikgPT4gZnVuY3Rpb24gKGNwdSkge1xuICAgIGNwdVtuXSA9IHJsYyhjcHUsIGNwdVtuXSk7XG4gICAgY3B1LnBjICs9IDI7XG5cbiAgICByZXR1cm4gODtcbn07XG5cbiRjYlsweDAwXSA9IFsnUkxDIEInLCBSTENfbignYicpXTtcbiRjYlsweDAxXSA9IFsnUkxDIEMnLCBSTENfbignYycpXTtcbiRjYlsweDAyXSA9IFsnUkxDIEQnLCBSTENfbignZCcpXTtcbiRjYlsweDAzXSA9IFsnUkxDIEUnLCBSTENfbignZScpXTtcbiRjYlsweDA0XSA9IFsnUkxDIEgnLCBSTENfbignaCcpXTtcbiRjYlsweDA1XSA9IFsnUkxDIEwnLCBSTENfbignbCcpXTtcbiRjYlsweDA3XSA9IFsnUkxDIEEnLCBSTENfbignYScpXTtcblxuJGNiWzB4MDZdID0gWydSTEMgKEhMKScsIChjcHUsIG1tdSkgPT4ge1xuICAgIGNvbnN0IG4gPSBtbXUucmVhZEJ5dGUoY3B1LmhsKTtcbiAgICBtbXUud3JpdGVCeXRlKGNwdS5obCwgcmxjKGNwdSwgbikpO1xuICAgIGNwdS5wYyArPSAyO1xuXG4gICAgcmV0dXJuIDE2O1xufV07XG5cbi8qKlxuICogUkwgblxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogUm90YXRlIG4gbGVmdCB0aHJvdWdoIENhcnJ5IGZsYWcuXG4gKlxuICogVXNlIHdpdGg6XG4gKiBuID0gQSwgQiwgQywgRCwgRSwgSCwgTCwgKEhMKVxuICpcbiAqIEZsYWdzIGFmZmVjdGVkOlxuICogWiAtIFNldCBpZiByZXN1bHQgaXMgemVyby5cbiAqIE4gLSBSZXNldC5cbiAqIEggLSBSZXNldC5cbiAqIEMgLSBDb250YWlucyBvbGQgYml0IDcgZGF0YS5cbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBSTCAgICAgICAgICAgICBBICAgICAgICAgICAgIENCIDE3ICAgICA4XG4gKiBSTCAgICAgICAgICAgICBCICAgICAgICAgICAgIENCIDEwICAgICA4XG4gKiBSTCAgICAgICAgICAgICBDICAgICAgICAgICAgIENCIDExICAgICA4XG4gKiBSTCAgICAgICAgICAgICBEICAgICAgICAgICAgIENCIDEyICAgICA4XG4gKiBSTCAgICAgICAgICAgICBFICAgICAgICAgICAgIENCIDEzICAgICA4XG4gKiBSTCAgICAgICAgICAgICBIICAgICAgICAgICAgIENCIDE0ICAgICA4XG4gKiBSTCAgICAgICAgICAgICBMICAgICAgICAgICAgIENCIDE1ICAgICA4XG4gKiBSTCAgICAgICAgICAgICAoSEwpICAgICAgICAgIENCIDE2ICAgICAxNlxuICovXG5cbmZ1bmN0aW9uIHJsIChjcHUsIG4pIHtcbiAgICBjb25zdCBjeSA9IGNwdS5mID4+IDQgJiAxO1xuICAgIGNvbnN0IHIgPSBuIDw8IDEgfCBjeTtcblxuICAgIGNwdS5mID0gMDtcbiAgICBpZiAoKHIgJiAweGZmKSA9PSAwKSBjcHUuZiB8PSBGTEFHX1o7XG4gICAgaWYgKChuICYgMHg4MCkgIT0gMCkgY3B1LmYgfD0gRkxBR19DO1xuXG4gICAgcmV0dXJuIHI7XG59XG5cbmNvbnN0IFJMX24gPSAobikgPT4gZnVuY3Rpb24gKGNwdSkge1xuICAgIGNwdVtuXSA9IHJsKGNwdSwgY3B1W25dKTtcbiAgICBjcHUucGMgKz0gMjtcblxuICAgIHJldHVybiA4O1xufTtcblxuJGNiWzB4MTBdID0gWydSTCBCJywgUkxfbignYicpXTtcbiRjYlsweDExXSA9IFsnUkwgQycsIFJMX24oJ2MnKV07XG4kY2JbMHgxMl0gPSBbJ1JMIEQnLCBSTF9uKCdkJyldO1xuJGNiWzB4MTNdID0gWydSTCBFJywgUkxfbignZScpXTtcbiRjYlsweDE0XSA9IFsnUkwgSCcsIFJMX24oJ2gnKV07XG4kY2JbMHgxNV0gPSBbJ1JMIEwnLCBSTF9uKCdsJyldO1xuJGNiWzB4MTddID0gWydSTCBBJywgUkxfbignYScpXTtcblxuJGNiWzB4MTZdID0gWydSTCAoSEwpJywgKGNwdSwgbW11KSA9PiB7XG4gICAgY29uc3QgbiA9IG1tdS5yZWFkQnl0ZShjcHUuaGwpO1xuICAgIG1tdS53cml0ZUJ5dGUoY3B1LmhsLCBybChjcHUsIG4pKTtcbiAgICBjcHUucGMgKz0gMjtcblxuICAgIHJldHVybiAxNjtcbn1dO1xuXG4vKipcbiAqIFJSQyBuXG4gKlxuICogRGVzY3JpcHRpb246XG4gKiBSb3RhdGUgbiByaWdodC4gT2xkIGJpdCAwIHRvIENhcnJ5IGZsYWcuXG4gKlxuICogVXNlIHdpdGg6XG4gKiBuID0gQSwgQiwgQywgRCwgRSwgSCwgTCwgKEhMKVxuICpcbiAqIEZsYWdzIGFmZmVjdGVkOlxuICogWiAtIFNldCBpZiByZXN1bHQgaXMgemVyby5cbiAqIE4gLSBSZXNldC5cbiAqIEggLSBSZXNldC5cbiAqIEMgLSBDb250YWlucyBvbGQgYml0IDAgZGF0YS5cbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBSUkMgICAgICAgICAgICBBICAgICAgICAgICAgIENCIDBGICAgICA4XG4gKiBSUkMgICAgICAgICAgICBCICAgICAgICAgICAgIENCIDA4ICAgICA4XG4gKiBSUkMgICAgICAgICAgICBDICAgICAgICAgICAgIENCIDA5ICAgICA4XG4gKiBSUkMgICAgICAgICAgICBEICAgICAgICAgICAgIENCIDBBICAgICA4XG4gKiBSUkMgICAgICAgICAgICBFICAgICAgICAgICAgIENCIDBCICAgICA4XG4gKiBSUkMgICAgICAgICAgICBIICAgICAgICAgICAgIENCIDBDICAgICA4XG4gKiBSUkMgICAgICAgICAgICBMICAgICAgICAgICAgIENCIDBEICAgICA4XG4gKiBSUkMgICAgICAgICAgICAoSEwpICAgICAgICAgIENCIDBFICAgICAxNlxuICovXG5cbmZ1bmN0aW9uIHJyYyAoY3B1LCBuKSB7XG4gICAgY29uc3QgciA9IG4gPj4gMSB8IG4gPDwgNztcblxuICAgIGNwdS5mID0gMDtcbiAgICBpZiAoKHIgJiAweGZmKSA9PSAwKSBjcHUuZiB8PSBGTEFHX1o7XG4gICAgaWYgKChuICYgMSkgIT0gMCkgY3B1LmYgfD0gRkxBR19DO1xuXG4gICAgcmV0dXJuIHI7XG59XG5cbmNvbnN0IFJSQ19uID0gKG4pID0+IGZ1bmN0aW9uIChjcHUpIHtcbiAgICBjcHVbbl0gPSBycmMoY3B1LCBjcHVbbl0pO1xuICAgIGNwdS5wYyArPSAyO1xuXG4gICAgcmV0dXJuIDg7XG59O1xuXG4kY2JbMHgwOF0gPSBbJ1JSQyBCJywgUlJDX24oJ2InKV07XG4kY2JbMHgwOV0gPSBbJ1JSQyBDJywgUlJDX24oJ2MnKV07XG4kY2JbMHgwYV0gPSBbJ1JSQyBEJywgUlJDX24oJ2QnKV07XG4kY2JbMHgwYl0gPSBbJ1JSQyBFJywgUlJDX24oJ2UnKV07XG4kY2JbMHgwY10gPSBbJ1JSQyBIJywgUlJDX24oJ2gnKV07XG4kY2JbMHgwZF0gPSBbJ1JSQyBMJywgUlJDX24oJ2wnKV07XG4kY2JbMHgwZl0gPSBbJ1JSQyBBJywgUlJDX24oJ2EnKV07XG5cbiRjYlsweDBlXSA9IFsnUlJDIChITCknLCAoY3B1LCBtbXUpID0+IHtcbiAgICBjb25zdCBuID0gbW11LnJlYWRCeXRlKGNwdS5obCk7XG4gICAgbW11LndyaXRlQnl0ZShjcHUuaGwsIHJyYyhjcHUsIG4pKTtcbiAgICBjcHUucGMgKz0gMjtcblxuICAgIHJldHVybiAxNjtcbn1dO1xuXG4vKipcbiAqIFJSIG5cbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIFJvdGF0ZSBuIHJpZ2h0IHRocm91Z2ggQ2FycnkgZmxhZy5cbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIG4gPSBBLCBCLCBDLCBELCBFLCBILCBMLCAoSEwpXG4gKlxuICogRmxhZ3MgYWZmZWN0ZWQ6XG4gKiBaIC0gU2V0IGlmIHJlc3VsdCBpcyB6ZXJvLlxuICogTiAtIFJlc2V0LlxuICogSCAtIFJlc2V0LlxuICogQyAtIENvbnRhaW5zIG9sZCBiaXQgMCBkYXRhLlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIFJSICAgICAgICAgICAgIEEgICAgICAgICAgICAgQ0IgMUYgICAgIDhcbiAqIFJSICAgICAgICAgICAgIEIgICAgICAgICAgICAgQ0IgMTggICAgIDhcbiAqIFJSICAgICAgICAgICAgIEMgICAgICAgICAgICAgQ0IgMTkgICAgIDhcbiAqIFJSICAgICAgICAgICAgIEQgICAgICAgICAgICAgQ0IgMUEgICAgIDhcbiAqIFJSICAgICAgICAgICAgIEUgICAgICAgICAgICAgQ0IgMUIgICAgIDhcbiAqIFJSICAgICAgICAgICAgIEggICAgICAgICAgICAgQ0IgMUMgICAgIDhcbiAqIFJSICAgICAgICAgICAgIEwgICAgICAgICAgICAgQ0IgMUQgICAgIDhcbiAqIFJSICAgICAgICAgICAgIChITCkgICAgICAgICAgQ0IgMUUgICAgIDE2XG4gKi9cblxuZnVuY3Rpb24gcnIgKGNwdSwgbikge1xuICAgIGNvbnN0IGN5ID0gY3B1LmYgPj4gNCAmIDE7XG4gICAgY29uc3QgciA9IGN5IDw8IDcgfCBuID4+IDE7XG5cbiAgICBjcHUuZiA9IDA7XG4gICAgaWYgKChyICYgMHhmZikgPT0gMCkgY3B1LmYgfD0gRkxBR19aO1xuICAgIGlmICgobiAmIDEpICE9IDApIGNwdS5mIHw9IEZMQUdfQztcblxuICAgIHJldHVybiByO1xufVxuXG5jb25zdCBSUl9uID0gKG4pID0+IGZ1bmN0aW9uIChjcHUpIHtcbiAgICBjcHVbbl0gPSBycihjcHUsIGNwdVtuXSk7XG4gICAgY3B1LnBjICs9IDI7XG5cbiAgICByZXR1cm4gODtcbn07XG5cbiRjYlsweDE4XSA9IFsnUlIgQicsIFJSX24oJ2InKV07XG4kY2JbMHgxOV0gPSBbJ1JSIEMnLCBSUl9uKCdjJyldO1xuJGNiWzB4MWFdID0gWydSUiBEJywgUlJfbignZCcpXTtcbiRjYlsweDFiXSA9IFsnUlIgRScsIFJSX24oJ2UnKV07XG4kY2JbMHgxY10gPSBbJ1JSIEgnLCBSUl9uKCdoJyldO1xuJGNiWzB4MWRdID0gWydSUiBMJywgUlJfbignbCcpXTtcbiRjYlsweDFmXSA9IFsnUlIgQScsIFJSX24oJ2EnKV07XG5cbiRjYlsweDFlXSA9IFsnUlIgKEhMKScsIGZ1bmN0aW9uIChjcHUsIG1tdSkge1xuICAgIGNvbnN0IG4gPSBtbXUucmVhZEJ5dGUoY3B1LmhsKTtcbiAgICBtbXUud3JpdGVCeXRlKGNwdS5obCwgcnIoY3B1LCBuKSk7XG4gICAgY3B1LnBjICs9IDI7XG5cbiAgICByZXR1cm4gMTY7XG59XTtcblxuLyoqXG4gKiBTTEEgblxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogU2hpZnQgbiBsZWZ0IGludG8gQ2FycnkuIExTQiBvZiBuIHNldCB0byAwLlxuICpcbiAqIFVzZSB3aXRoOlxuICogbiA9IEEsIEIsIEMsIEQsIEUsIEgsIEwsIChITClcbiAqXG4gKiBGbGFncyBhZmZlY3RlZDpcbiAqIFogLSBTZXQgaWYgcmVzdWx0IGlzIHplcm8uXG4gKiBOIC0gUmVzZXQuXG4gKiBIIC0gUmVzZXQuXG4gKiBDIC0gQ29udGFpbnMgb2xkIGJpdCA3IGRhdGEuXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogU0xBICAgICAgICAgICAgQSAgICAgICAgICAgICBDQiAyNyAgICAgOFxuICogU0xBICAgICAgICAgICAgQiAgICAgICAgICAgICBDQiAyMCAgICAgOFxuICogU0xBICAgICAgICAgICAgQyAgICAgICAgICAgICBDQiAyMSAgICAgOFxuICogU0xBICAgICAgICAgICAgRCAgICAgICAgICAgICBDQiAyMiAgICAgOFxuICogU0xBICAgICAgICAgICAgRSAgICAgICAgICAgICBDQiAyMyAgICAgOFxuICogU0xBICAgICAgICAgICAgSCAgICAgICAgICAgICBDQiAyNCAgICAgOFxuICogU0xBICAgICAgICAgICAgTCAgICAgICAgICAgICBDQiAyNSAgICAgOFxuICogU0xBICAgICAgICAgICAgKEhMKSAgICAgICAgICBDQiAyNiAgICAgMTZcbiAqL1xuXG5mdW5jdGlvbiBzbGEgKGNwdSwgbikge1xuICAgIGNvbnN0IHIgPSBuIDw8IDE7XG5cbiAgICBjcHUuZiA9IDA7XG4gICAgaWYgKChyICYgMHhmZikgPT0gMCkgY3B1LmYgfD0gRkxBR19aO1xuICAgIGlmICgobiAmIDB4ODApICE9IDApIGNwdS5mIHw9IEZMQUdfQztcblxuICAgIHJldHVybiByO1xufVxuXG5jb25zdCBTTEFfbiA9IChuKSA9PiBmdW5jdGlvbiAoY3B1KSB7XG4gICAgY3B1W25dID0gc2xhKGNwdSwgY3B1W25dKTtcbiAgICBjcHUucGMgKz0gMjtcblxuICAgIHJldHVybiA4O1xufTtcblxuJGNiWzB4MjBdID0gWydTTEEgQicsIFNMQV9uKCdiJyldO1xuJGNiWzB4MjFdID0gWydTTEEgQycsIFNMQV9uKCdjJyldO1xuJGNiWzB4MjJdID0gWydTTEEgRCcsIFNMQV9uKCdkJyldO1xuJGNiWzB4MjNdID0gWydTTEEgRScsIFNMQV9uKCdlJyldO1xuJGNiWzB4MjRdID0gWydTTEEgSCcsIFNMQV9uKCdoJyldO1xuJGNiWzB4MjVdID0gWydTTEEgTCcsIFNMQV9uKCdsJyldO1xuJGNiWzB4MjddID0gWydTTEEgQScsIFNMQV9uKCdhJyldO1xuXG4kY2JbMHgyNl0gPSBbJ1NMQSAoSEwpJywgKGNwdSwgbW11KSA9PiB7XG4gICAgY29uc3QgbiA9IG1tdS5yZWFkQnl0ZShjcHUuaGwpO1xuICAgIG1tdS53cml0ZUJ5dGUoY3B1LmhsLCBzbGEoY3B1LCBuKSk7XG4gICAgY3B1LnBjICs9IDI7XG5cbiAgICByZXR1cm4gMTY7XG59XTtcblxuLyoqXG4gKiBTUkEgblxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogU2hpZnQgbiByaWdodCBpbnRvIENhcnJ5LiBNU0IgZG9lc24ndCBjaGFuZ2UuXG4gKlxuICogVXNlIHdpdGg6XG4gKiBuID0gQSwgQiwgQywgRCwgRSwgSCwgTCwgKEhMKVxuICpcbiAqIEZsYWdzIGFmZmVjdGVkOlxuICogWiAtIFNldCBpZiByZXN1bHQgaXMgemVyby5cbiAqIE4gLSBSZXNldC5cbiAqIEggLSBSZXNldC5cbiAqIEMgLSBDb250YWlucyBvbGQgYml0IDAgZGF0YS5cbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBTUkEgICAgICAgICAgICBBICAgICAgICAgICAgIENCIDJGICAgICA4XG4gKiBTUkEgICAgICAgICAgICBCICAgICAgICAgICAgIENCIDI4ICAgICA4XG4gKiBTUkEgICAgICAgICAgICBDICAgICAgICAgICAgIENCIDI5ICAgICA4XG4gKiBTUkEgICAgICAgICAgICBEICAgICAgICAgICAgIENCIDJBICAgICA4XG4gKiBTUkEgICAgICAgICAgICBFICAgICAgICAgICAgIENCIDJCICAgICA4XG4gKiBTUkEgICAgICAgICAgICBIICAgICAgICAgICAgIENCIDJDICAgICA4XG4gKiBTUkEgICAgICAgICAgICBMICAgICAgICAgICAgIENCIDJEICAgICA4XG4gKiBTUkEgICAgICAgICAgICAoSEwpICAgICAgICAgIENCIDJFICAgICAxNlxuICovXG5cbmZ1bmN0aW9uIHNyYSAoY3B1LCBuKSB7XG4gICAgY29uc3QgciA9IG4gJiAweDgwIHwgbiA+PiAxO1xuXG4gICAgY3B1LmYgPSAwO1xuICAgIGlmICgociAmIDB4ZmYpID09IDApIGNwdS5mIHw9IEZMQUdfWjtcbiAgICBpZiAoKG4gJiAxKSAhPSAwKSBjcHUuZiB8PSBGTEFHX0M7XG5cbiAgICByZXR1cm4gcjtcbn1cblxuY29uc3QgU1JBX24gPSAobikgPT4gZnVuY3Rpb24gKGNwdSkge1xuICAgIGNwdVtuXSA9IHNyYShjcHUsIGNwdVtuXSk7XG4gICAgY3B1LnBjICs9IDI7XG5cbiAgICByZXR1cm4gODtcbn07XG5cbiRjYlsweDI4XSA9IFsnU1JBIEInLCBTUkFfbignYicpXTtcbiRjYlsweDI5XSA9IFsnU1JBIEMnLCBTUkFfbignYycpXTtcbiRjYlsweDJhXSA9IFsnU1JBIEQnLCBTUkFfbignZCcpXTtcbiRjYlsweDJiXSA9IFsnU1JBIEUnLCBTUkFfbignZScpXTtcbiRjYlsweDJjXSA9IFsnU1JBIEgnLCBTUkFfbignaCcpXTtcbiRjYlsweDJkXSA9IFsnU1JBIEwnLCBTUkFfbignbCcpXTtcbiRjYlsweDJmXSA9IFsnU1JBIEEnLCBTUkFfbignYScpXTtcblxuJGNiWzB4MmVdID0gWydTUkEgKEhMKScsIChjcHUsIG1tdSkgPT4ge1xuICAgIGNvbnN0IG4gPSBtbXUucmVhZEJ5dGUoY3B1LmhsKTtcbiAgICBtbXUud3JpdGVCeXRlKGNwdS5obCwgc3JhKGNwdSwgbikpO1xuICAgIGNwdS5wYyArPSAyO1xuXG4gICAgcmV0dXJuIDE2O1xufV07XG5cbi8qKlxuICogU1JMIG5cbiAqXG4gKiBEZXNjcmlwdGlvblxuICogU2hpZnQgbiByaWdodCBpbnRvIENhcnJ5LiBNU0Igc2V0IHRvIDAuXG4gKlxuICogVXNlIHdpdGg6XG4gKiBuID0gQSwgQiwgQywgRCwgRSwgSCwgTCwgKEhMKVxuICpcbiAqIEZsYWdzIGFmZmVjdGVkOlxuICogWiAtIFNldCBpZiByZXN1bHQgaXMgemVyby5cbiAqIE4gLSBSZXNldC5cbiAqIEggLSBSZXNldC5cbiAqIEMgLSBDb250YWlucyBvbGQgYml0IDAgZGF0YS5cbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBTUkwgICAgICAgICAgICBBICAgICAgICAgICAgIENCIDNGICAgICA4XG4gKiBTUkwgICAgICAgICAgICBCICAgICAgICAgICAgIENCIDM4ICAgICA4XG4gKiBTUkwgICAgICAgICAgICBDICAgICAgICAgICAgIENCIDM5ICAgICA4XG4gKiBTUkwgICAgICAgICAgICBEICAgICAgICAgICAgIENCIDNBICAgICA4XG4gKiBTUkwgICAgICAgICAgICBFICAgICAgICAgICAgIENCIDNCICAgICA4XG4gKiBTUkwgICAgICAgICAgICBIICAgICAgICAgICAgIENCIDNDICAgICA4XG4gKiBTUkwgICAgICAgICAgICBMICAgICAgICAgICAgIENCIDNEICAgICA4XG4gKiBTUkwgICAgICAgICAgICAoSEwpICAgICAgICAgIENCIDNFICAgICAxNlxuICovXG5cbmZ1bmN0aW9uIHNybCAoY3B1LCBuKSB7XG4gICAgY29uc3QgciA9IG4gPj4gMTtcblxuICAgIGNwdS5mID0gMDtcbiAgICBpZiAoKHIgJiAweGZmKSA9PSAwKSBjcHUuZiB8PSBGTEFHX1o7XG4gICAgaWYgKChuICYgMSkgIT0gMCkgY3B1LmYgfD0gRkxBR19DO1xuXG4gICAgcmV0dXJuIHI7XG59XG5cbmNvbnN0IFNSTF9uID0gKG4pID0+IGZ1bmN0aW9uIChjcHUpIHtcbiAgICBjcHVbbl0gPSBzcmwoY3B1LCBjcHVbbl0pO1xuICAgIGNwdS5wYyArPSAyO1xuXG4gICAgcmV0dXJuIDg7XG59O1xuXG4kY2JbMHgzOF0gPSBbJ1NSTCBCJywgU1JMX24oJ2InKV07XG4kY2JbMHgzOV0gPSBbJ1NSTCBDJywgU1JMX24oJ2MnKV07XG4kY2JbMHgzYV0gPSBbJ1NSTCBEJywgU1JMX24oJ2QnKV07XG4kY2JbMHgzYl0gPSBbJ1NSTCBFJywgU1JMX24oJ2UnKV07XG4kY2JbMHgzY10gPSBbJ1NSTCBIJywgU1JMX24oJ2gnKV07XG4kY2JbMHgzZF0gPSBbJ1NSTCBMJywgU1JMX24oJ2wnKV07XG4kY2JbMHgzZl0gPSBbJ1NSTCBBJywgU1JMX24oJ2EnKV07XG5cbiRjYlsweDNlXSA9IFsnU1JMIChITCknLCAoY3B1LCBtbXUpID0+IHtcbiAgICBjb25zdCBuID0gbW11LnJlYWRCeXRlKGNwdS5obCk7XG4gICAgbW11LndyaXRlQnl0ZShjcHUuaGwsIHNybChjcHUsIG4pKTtcbiAgICBjcHUucGMgKz0gMjtcblxuICAgIHJldHVybiAxNjtcbn1dO1xuXG4vLyBCaXQgT3Bjb2Rlc1xuXG4vKipcbiAqIEJJVCBiLHJcbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIFRlc3QgYml0IGIgaW4gcmVnaXN0ZXIgci5cbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIGIgPSAwIC0gNywgciA9IEEsIEIsIEMsIEQsIEUsIEgsIEwsIChITClcbiAqXG4gKiBGbGFncyBhZmZlY3RlZDpcbiAqIFogLSBTZXQgaWYgYml0IGIgb2YgcmVnaXN0ZXIgciBpcyAwLlxuICogTiAtIFJlc2V0LlxuICogSCAtIFNldC5cbiAqIEMgLSBOb3QgYWZmZWN0ZWQuXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogQklUICAgICAgICAgICAgYixBICAgICAgICAgICBDQiA0NyAgICAgOFxuICogQklUICAgICAgICAgICAgYixCICAgICAgICAgICBDQiA0MCAgICAgOFxuICogQklUICAgICAgICAgICAgYixDICAgICAgICAgICBDQiA0MSAgICAgOFxuICogQklUICAgICAgICAgICAgYixEICAgICAgICAgICBDQiA0MiAgICAgOFxuICogQklUICAgICAgICAgICAgYixFICAgICAgICAgICBDQiA0MyAgICAgOFxuICogQklUICAgICAgICAgICAgYixIICAgICAgICAgICBDQiA0NCAgICAgOFxuICogQklUICAgICAgICAgICAgYixMICAgICAgICAgICBDQiA0NSAgICAgOFxuICogQklUICAgICAgICAgICAgYiwoSEwpICAgICAgICBDQiA0NiAgICAgMTZcbiAqL1xuXG5mdW5jdGlvbiBiaXQgKGNwdSwgYiwgbikge1xuICAgIGNvbnN0IHIgPSBuICYgKDEgPDwgYik7XG5cbiAgICBjcHUuZiAmPSB+MHhlMDtcbiAgICBpZiAociA9PSAwKSBjcHUuZiB8PSBGTEFHX1o7XG4gICAgY3B1LmYgfD0gRkxBR19IO1xuXG4gICAgcmV0dXJuIHI7XG59XG5cbmNvbnN0IEJJVF9iX3IgPSAoYiwgcikgPT4gZnVuY3Rpb24gKGNwdSkge1xuICAgIGJpdChjcHUsIGIsIGNwdVtyXSk7XG4gICAgY3B1LnBjICs9IDI7XG5cbiAgICByZXR1cm4gODtcbn07XG5cbiRjYlsweDQwXSA9IFsnQklUIDAsQicsIEJJVF9iX3IoMCwgJ2InKV07XG4kY2JbMHg0MV0gPSBbJ0JJVCAwLEMnLCBCSVRfYl9yKDAsICdjJyldO1xuJGNiWzB4NDJdID0gWydCSVQgMCxEJywgQklUX2JfcigwLCAnZCcpXTtcbiRjYlsweDQzXSA9IFsnQklUIDAsRScsIEJJVF9iX3IoMCwgJ2UnKV07XG4kY2JbMHg0NF0gPSBbJ0JJVCAwLEgnLCBCSVRfYl9yKDAsICdoJyldO1xuJGNiWzB4NDVdID0gWydCSVQgMCxMJywgQklUX2JfcigwLCAnbCcpXTtcbiRjYlsweDQ3XSA9IFsnQklUIDAsQScsIEJJVF9iX3IoMCwgJ2EnKV07XG5cbiRjYlsweDQ4XSA9IFsnQklUIDEsQicsIEJJVF9iX3IoMSwgJ2InKV07XG4kY2JbMHg0OV0gPSBbJ0JJVCAxLEMnLCBCSVRfYl9yKDEsICdjJyldO1xuJGNiWzB4NGFdID0gWydCSVQgMSxEJywgQklUX2JfcigxLCAnZCcpXTtcbiRjYlsweDRiXSA9IFsnQklUIDEsRScsIEJJVF9iX3IoMSwgJ2UnKV07XG4kY2JbMHg0Y10gPSBbJ0JJVCAxLEgnLCBCSVRfYl9yKDEsICdoJyldO1xuJGNiWzB4NGRdID0gWydCSVQgMSxMJywgQklUX2JfcigxLCAnbCcpXTtcbiRjYlsweDRmXSA9IFsnQklUIDEsQScsIEJJVF9iX3IoMSwgJ2EnKV07XG5cbiRjYlsweDUwXSA9IFsnQklUIDIsQicsIEJJVF9iX3IoMiwgJ2InKV07XG4kY2JbMHg1MV0gPSBbJ0JJVCAyLEMnLCBCSVRfYl9yKDIsICdjJyldO1xuJGNiWzB4NTJdID0gWydCSVQgMixEJywgQklUX2JfcigyLCAnZCcpXTtcbiRjYlsweDUzXSA9IFsnQklUIDIsRScsIEJJVF9iX3IoMiwgJ2UnKV07XG4kY2JbMHg1NF0gPSBbJ0JJVCAyLEgnLCBCSVRfYl9yKDIsICdoJyldO1xuJGNiWzB4NTVdID0gWydCSVQgMixMJywgQklUX2JfcigyLCAnbCcpXTtcbiRjYlsweDU3XSA9IFsnQklUIDIsQScsIEJJVF9iX3IoMiwgJ2EnKV07XG5cbiRjYlsweDU4XSA9IFsnQklUIDMsQicsIEJJVF9iX3IoMywgJ2InKV07XG4kY2JbMHg1OV0gPSBbJ0JJVCAzLEMnLCBCSVRfYl9yKDMsICdjJyldO1xuJGNiWzB4NWFdID0gWydCSVQgMyxEJywgQklUX2JfcigzLCAnZCcpXTtcbiRjYlsweDViXSA9IFsnQklUIDMsRScsIEJJVF9iX3IoMywgJ2UnKV07XG4kY2JbMHg1Y10gPSBbJ0JJVCAzLEgnLCBCSVRfYl9yKDMsICdoJyldO1xuJGNiWzB4NWRdID0gWydCSVQgMyxMJywgQklUX2JfcigzLCAnbCcpXTtcbiRjYlsweDVmXSA9IFsnQklUIDMsQScsIEJJVF9iX3IoMywgJ2EnKV07XG5cbiRjYlsweDYwXSA9IFsnQklUIDQsQicsIEJJVF9iX3IoNCwgJ2InKV07XG4kY2JbMHg2MV0gPSBbJ0JJVCA0LEMnLCBCSVRfYl9yKDQsICdjJyldO1xuJGNiWzB4NjJdID0gWydCSVQgNCxEJywgQklUX2Jfcig0LCAnZCcpXTtcbiRjYlsweDYzXSA9IFsnQklUIDQsRScsIEJJVF9iX3IoNCwgJ2UnKV07XG4kY2JbMHg2NF0gPSBbJ0JJVCA0LEgnLCBCSVRfYl9yKDQsICdoJyldO1xuJGNiWzB4NjVdID0gWydCSVQgNCxMJywgQklUX2Jfcig0LCAnbCcpXTtcbiRjYlsweDY3XSA9IFsnQklUIDQsQScsIEJJVF9iX3IoNCwgJ2EnKV07XG5cbiRjYlsweDY4XSA9IFsnQklUIDUsQicsIEJJVF9iX3IoNSwgJ2InKV07XG4kY2JbMHg2OV0gPSBbJ0JJVCA1LEMnLCBCSVRfYl9yKDUsICdjJyldO1xuJGNiWzB4NmFdID0gWydCSVQgNSxEJywgQklUX2Jfcig1LCAnZCcpXTtcbiRjYlsweDZiXSA9IFsnQklUIDUsRScsIEJJVF9iX3IoNSwgJ2UnKV07XG4kY2JbMHg2Y10gPSBbJ0JJVCA1LEgnLCBCSVRfYl9yKDUsICdoJyldO1xuJGNiWzB4NmRdID0gWydCSVQgNSxMJywgQklUX2Jfcig1LCAnbCcpXTtcbiRjYlsweDZmXSA9IFsnQklUIDUsQScsIEJJVF9iX3IoNSwgJ2EnKV07XG5cbiRjYlsweDcwXSA9IFsnQklUIDYsQicsIEJJVF9iX3IoNiwgJ2InKV07XG4kY2JbMHg3MV0gPSBbJ0JJVCA2LEMnLCBCSVRfYl9yKDYsICdjJyldO1xuJGNiWzB4NzJdID0gWydCSVQgNixEJywgQklUX2Jfcig2LCAnZCcpXTtcbiRjYlsweDczXSA9IFsnQklUIDYsRScsIEJJVF9iX3IoNiwgJ2UnKV07XG4kY2JbMHg3NF0gPSBbJ0JJVCA2LEgnLCBCSVRfYl9yKDYsICdoJyldO1xuJGNiWzB4NzVdID0gWydCSVQgNixMJywgQklUX2Jfcig2LCAnbCcpXTtcbiRjYlsweDc3XSA9IFsnQklUIDYsQScsIEJJVF9iX3IoNiwgJ2EnKV07XG5cbiRjYlsweDc4XSA9IFsnQklUIDcsQicsIEJJVF9iX3IoNywgJ2InKV07XG4kY2JbMHg3OV0gPSBbJ0JJVCA3LEMnLCBCSVRfYl9yKDcsICdjJyldO1xuJGNiWzB4N2FdID0gWydCSVQgNyxEJywgQklUX2Jfcig3LCAnZCcpXTtcbiRjYlsweDdiXSA9IFsnQklUIDcsRScsIEJJVF9iX3IoNywgJ2UnKV07XG4kY2JbMHg3Y10gPSBbJ0JJVCA3LEgnLCBCSVRfYl9yKDcsICdoJyldO1xuJGNiWzB4N2RdID0gWydCSVQgNyxMJywgQklUX2Jfcig3LCAnbCcpXTtcbiRjYlsweDdmXSA9IFsnQklUIDcsQScsIEJJVF9iX3IoNywgJ2EnKV07XG5cbmNvbnN0IEJJVF9iXyRITCA9IChiKSA9PiBmdW5jdGlvbiAoY3B1LCBtbXUpIHtcbiAgICBiaXQoY3B1LCBiLCBtbXUucmVhZEJ5dGUoY3B1LmhsKSk7XG4gICAgY3B1LnBjICs9IDI7XG5cbiAgICByZXR1cm4gMTY7XG59O1xuXG4kY2JbMHg0Nl0gPSBbJ0JJVCAwLChITCknLCBCSVRfYl8kSEwoMCldO1xuJGNiWzB4NGVdID0gWydCSVQgMSwoSEwpJywgQklUX2JfJEhMKDEpXTtcbiRjYlsweDU2XSA9IFsnQklUIDIsKEhMKScsIEJJVF9iXyRITCgyKV07XG4kY2JbMHg1ZV0gPSBbJ0JJVCAzLChITCknLCBCSVRfYl8kSEwoMyldO1xuJGNiWzB4NjZdID0gWydCSVQgNCwoSEwpJywgQklUX2JfJEhMKDQpXTtcbiRjYlsweDZlXSA9IFsnQklUIDUsKEhMKScsIEJJVF9iXyRITCg1KV07XG4kY2JbMHg3Nl0gPSBbJ0JJVCA2LChITCknLCBCSVRfYl8kSEwoNildO1xuJGNiWzB4N2VdID0gWydCSVQgNywoSEwpJywgQklUX2JfJEhMKDcpXTtcblxuLyoqXG4gKiBTRVQgYixyXG4gKlxuICogRGVzY3JpcHRpb246XG4gKiBTZXQgYml0IGIgaW4gcmVnaXN0ZXIgci5cbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIGIgPSAwIC0gNywgciA9IEEsIEIsIEMsIEQsIEUsIEgsIEwsIChITClcbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBTRVQgICAgICAgICAgICBiLEEgICAgICAgICAgIENCIEM3ICAgICA4XG4gKiBTRVQgICAgICAgICAgICBiLEIgICAgICAgICAgIENCIEMwICAgICA4XG4gKiBTRVQgICAgICAgICAgICBiLEMgICAgICAgICAgIENCIEMxICAgICA4XG4gKiBTRVQgICAgICAgICAgICBiLEQgICAgICAgICAgIENCIEMyICAgICA4XG4gKiBTRVQgICAgICAgICAgICBiLEUgICAgICAgICAgIENCIEMzICAgICA4XG4gKiBTRVQgICAgICAgICAgICBiLEggICAgICAgICAgIENCIEM0ICAgICA4XG4gKiBTRVQgICAgICAgICAgICBiLEwgICAgICAgICAgIENCIEM1ICAgICA4XG4gKiBTRVQgICAgICAgICAgICBiLChITCkgICAgICAgIENCIEM2ICAgICAxNlxuICovXG5cbmNvbnN0IFNFVF9iX3IgPSAoYiwgcikgPT4gZnVuY3Rpb24gKGNwdSkge1xuICAgIGNwdVtyXSB8PSAxIDw8IGI7XG4gICAgY3B1LnBjICs9IDI7XG5cbiAgICByZXR1cm4gODtcbn07XG5cbiRjYlsweGMwXSA9IFsnU0VUIDAsQicsIFNFVF9iX3IoMCwgJ2InKV07XG4kY2JbMHhjMV0gPSBbJ1NFVCAwLEMnLCBTRVRfYl9yKDAsICdjJyldO1xuJGNiWzB4YzJdID0gWydTRVQgMCxEJywgU0VUX2JfcigwLCAnZCcpXTtcbiRjYlsweGMzXSA9IFsnU0VUIDAsRScsIFNFVF9iX3IoMCwgJ2UnKV07XG4kY2JbMHhjNF0gPSBbJ1NFVCAwLEgnLCBTRVRfYl9yKDAsICdoJyldO1xuJGNiWzB4YzVdID0gWydTRVQgMCxMJywgU0VUX2JfcigwLCAnbCcpXTtcbiRjYlsweGM3XSA9IFsnU0VUIDAsQScsIFNFVF9iX3IoMCwgJ2EnKV07XG5cbiRjYlsweGM4XSA9IFsnU0VUIDEsQicsIFNFVF9iX3IoMSwgJ2InKV07XG4kY2JbMHhjOV0gPSBbJ1NFVCAxLEMnLCBTRVRfYl9yKDEsICdjJyldO1xuJGNiWzB4Y2FdID0gWydTRVQgMSxEJywgU0VUX2JfcigxLCAnZCcpXTtcbiRjYlsweGNiXSA9IFsnU0VUIDEsRScsIFNFVF9iX3IoMSwgJ2UnKV07XG4kY2JbMHhjY10gPSBbJ1NFVCAxLEgnLCBTRVRfYl9yKDEsICdoJyldO1xuJGNiWzB4Y2RdID0gWydTRVQgMSxMJywgU0VUX2JfcigxLCAnbCcpXTtcbiRjYlsweGNmXSA9IFsnU0VUIDEsQScsIFNFVF9iX3IoMSwgJ2EnKV07XG5cbiRjYlsweGQwXSA9IFsnU0VUIDIsQicsIFNFVF9iX3IoMiwgJ2InKV07XG4kY2JbMHhkMV0gPSBbJ1NFVCAyLEMnLCBTRVRfYl9yKDIsICdjJyldO1xuJGNiWzB4ZDJdID0gWydTRVQgMixEJywgU0VUX2JfcigyLCAnZCcpXTtcbiRjYlsweGQzXSA9IFsnU0VUIDIsRScsIFNFVF9iX3IoMiwgJ2UnKV07XG4kY2JbMHhkNF0gPSBbJ1NFVCAyLEgnLCBTRVRfYl9yKDIsICdoJyldO1xuJGNiWzB4ZDVdID0gWydTRVQgMixMJywgU0VUX2JfcigyLCAnbCcpXTtcbiRjYlsweGQ3XSA9IFsnU0VUIDIsQScsIFNFVF9iX3IoMiwgJ2EnKV07XG5cbiRjYlsweGQ4XSA9IFsnU0VUIDMsQicsIFNFVF9iX3IoMywgJ2InKV07XG4kY2JbMHhkOV0gPSBbJ1NFVCAzLEMnLCBTRVRfYl9yKDMsICdjJyldO1xuJGNiWzB4ZGFdID0gWydTRVQgMyxEJywgU0VUX2JfcigzLCAnZCcpXTtcbiRjYlsweGRiXSA9IFsnU0VUIDMsRScsIFNFVF9iX3IoMywgJ2UnKV07XG4kY2JbMHhkY10gPSBbJ1NFVCAzLEgnLCBTRVRfYl9yKDMsICdoJyldO1xuJGNiWzB4ZGRdID0gWydTRVQgMyxMJywgU0VUX2JfcigzLCAnbCcpXTtcbiRjYlsweGRmXSA9IFsnU0VUIDMsQScsIFNFVF9iX3IoMywgJ2EnKV07XG5cbiRjYlsweGUwXSA9IFsnU0VUIDQsQicsIFNFVF9iX3IoNCwgJ2InKV07XG4kY2JbMHhlMV0gPSBbJ1NFVCA0LEMnLCBTRVRfYl9yKDQsICdjJyldO1xuJGNiWzB4ZTJdID0gWydTRVQgNCxEJywgU0VUX2Jfcig0LCAnZCcpXTtcbiRjYlsweGUzXSA9IFsnU0VUIDQsRScsIFNFVF9iX3IoNCwgJ2UnKV07XG4kY2JbMHhlNF0gPSBbJ1NFVCA0LEgnLCBTRVRfYl9yKDQsICdoJyldO1xuJGNiWzB4ZTVdID0gWydTRVQgNCxMJywgU0VUX2Jfcig0LCAnbCcpXTtcbiRjYlsweGU3XSA9IFsnU0VUIDQsQScsIFNFVF9iX3IoNCwgJ2EnKV07XG5cbiRjYlsweGU4XSA9IFsnU0VUIDUsQicsIFNFVF9iX3IoNSwgJ2InKV07XG4kY2JbMHhlOV0gPSBbJ1NFVCA1LEMnLCBTRVRfYl9yKDUsICdjJyldO1xuJGNiWzB4ZWFdID0gWydTRVQgNSxEJywgU0VUX2Jfcig1LCAnZCcpXTtcbiRjYlsweGViXSA9IFsnU0VUIDUsRScsIFNFVF9iX3IoNSwgJ2UnKV07XG4kY2JbMHhlY10gPSBbJ1NFVCA1LEgnLCBTRVRfYl9yKDUsICdoJyldO1xuJGNiWzB4ZWRdID0gWydTRVQgNSxMJywgU0VUX2Jfcig1LCAnbCcpXTtcbiRjYlsweGVmXSA9IFsnU0VUIDUsQScsIFNFVF9iX3IoNSwgJ2EnKV07XG5cbiRjYlsweGYwXSA9IFsnU0VUIDYsQicsIFNFVF9iX3IoNiwgJ2InKV07XG4kY2JbMHhmMV0gPSBbJ1NFVCA2LEMnLCBTRVRfYl9yKDYsICdjJyldO1xuJGNiWzB4ZjJdID0gWydTRVQgNixEJywgU0VUX2Jfcig2LCAnZCcpXTtcbiRjYlsweGYzXSA9IFsnU0VUIDYsRScsIFNFVF9iX3IoNiwgJ2UnKV07XG4kY2JbMHhmNF0gPSBbJ1NFVCA2LEgnLCBTRVRfYl9yKDYsICdoJyldO1xuJGNiWzB4ZjVdID0gWydTRVQgNixMJywgU0VUX2Jfcig2LCAnbCcpXTtcbiRjYlsweGY3XSA9IFsnU0VUIDYsQScsIFNFVF9iX3IoNiwgJ2EnKV07XG5cbiRjYlsweGY4XSA9IFsnU0VUIDcsQicsIFNFVF9iX3IoNywgJ2InKV07XG4kY2JbMHhmOV0gPSBbJ1NFVCA3LEMnLCBTRVRfYl9yKDcsICdjJyldO1xuJGNiWzB4ZmFdID0gWydTRVQgNyxEJywgU0VUX2Jfcig3LCAnZCcpXTtcbiRjYlsweGZiXSA9IFsnU0VUIDcsRScsIFNFVF9iX3IoNywgJ2UnKV07XG4kY2JbMHhmY10gPSBbJ1NFVCA3LEgnLCBTRVRfYl9yKDcsICdoJyldO1xuJGNiWzB4ZmRdID0gWydTRVQgNyxMJywgU0VUX2Jfcig3LCAnbCcpXTtcbiRjYlsweGZmXSA9IFsnU0VUIDcsQScsIFNFVF9iX3IoNywgJ2EnKV07XG5cbmNvbnN0IFNFVF9iXyRITCA9IChiKSA9PiBmdW5jdGlvbiAoY3B1LCBtbXUpIHtcbiAgICBtbXUud3JpdGVCeXRlKGNwdS5obCwgbW11LnJlYWRCeXRlKGNwdS5obCkgfCAoMSA8PCBiKSk7XG4gICAgY3B1LnBjICs9IDI7XG5cbiAgICByZXR1cm4gMTY7XG59O1xuXG4kY2JbMHhjNl0gPSBbJ1NFVCAwLChITCknLCBTRVRfYl8kSEwoMCldO1xuJGNiWzB4Y2VdID0gWydTRVQgMSwoSEwpJywgU0VUX2JfJEhMKDEpXTtcbiRjYlsweGQ2XSA9IFsnU0VUIDIsKEhMKScsIFNFVF9iXyRITCgyKV07XG4kY2JbMHhkZV0gPSBbJ1NFVCAzLChITCknLCBTRVRfYl8kSEwoMyldO1xuJGNiWzB4ZTZdID0gWydTRVQgNCwoSEwpJywgU0VUX2JfJEhMKDQpXTtcbiRjYlsweGVlXSA9IFsnU0VUIDUsKEhMKScsIFNFVF9iXyRITCg1KV07XG4kY2JbMHhmNl0gPSBbJ1NFVCA2LChITCknLCBTRVRfYl8kSEwoNildO1xuJGNiWzB4ZmVdID0gWydTRVQgNywoSEwpJywgU0VUX2JfJEhMKDcpXTtcblxuLyoqXG4gKiBSRVMgYixyXG4gKlxuICogRGVzY3JpcHRpb246XG4gKiBSZXNldCBiaXQgYiBpbiByZWdpc3RlciByLlxuICpcbiAqIFVzZSB3aXRoOlxuICogYiA9IDAgLSA3LCByID0gQSwgQiwgQywgRCwgRSwgSCwgTCwgKEhMKVxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIFJFUyAgICAgICAgICAgIGIsQSAgICAgICAgICAgQ0IgODcgICAgIDhcbiAqIFJFUyAgICAgICAgICAgIGIsQiAgICAgICAgICAgQ0IgODAgICAgIDhcbiAqIFJFUyAgICAgICAgICAgIGIsQyAgICAgICAgICAgQ0IgODEgICAgIDhcbiAqIFJFUyAgICAgICAgICAgIGIsRCAgICAgICAgICAgQ0IgODIgICAgIDhcbiAqIFJFUyAgICAgICAgICAgIGIsRSAgICAgICAgICAgQ0IgODMgICAgIDhcbiAqIFJFUyAgICAgICAgICAgIGIsSCAgICAgICAgICAgQ0IgODQgICAgIDhcbiAqIFJFUyAgICAgICAgICAgIGIsTCAgICAgICAgICAgQ0IgODUgICAgIDhcbiAqIFJFUyAgICAgICAgICAgIGIsKEhMKSAgICAgICAgQ0IgODYgICAgIDE2XG4gKi9cblxuY29uc3QgUkVTX2JfciA9IChiLCByKSA9PiBmdW5jdGlvbiAoY3B1KSB7XG4gICAgY3B1W3JdICY9IH4oMSA8PCBiKTtcbiAgICBjcHUucGMgKz0gMjtcblxuICAgIHJldHVybiA4O1xufTtcblxuJGNiWzB4ODBdID0gWydSRVMgMCxCJywgUkVTX2JfcigwLCAnYicpXTtcbiRjYlsweDgxXSA9IFsnUkVTIDAsQycsIFJFU19iX3IoMCwgJ2MnKV07XG4kY2JbMHg4Ml0gPSBbJ1JFUyAwLEQnLCBSRVNfYl9yKDAsICdkJyldO1xuJGNiWzB4ODNdID0gWydSRVMgMCxFJywgUkVTX2JfcigwLCAnZScpXTtcbiRjYlsweDg0XSA9IFsnUkVTIDAsSCcsIFJFU19iX3IoMCwgJ2gnKV07XG4kY2JbMHg4NV0gPSBbJ1JFUyAwLEwnLCBSRVNfYl9yKDAsICdsJyldO1xuJGNiWzB4ODddID0gWydSRVMgMCxBJywgUkVTX2JfcigwLCAnYScpXTtcblxuJGNiWzB4ODhdID0gWydSRVMgMSxCJywgUkVTX2JfcigxLCAnYicpXTtcbiRjYlsweDg5XSA9IFsnUkVTIDEsQycsIFJFU19iX3IoMSwgJ2MnKV07XG4kY2JbMHg4YV0gPSBbJ1JFUyAxLEQnLCBSRVNfYl9yKDEsICdkJyldO1xuJGNiWzB4OGJdID0gWydSRVMgMSxFJywgUkVTX2JfcigxLCAnZScpXTtcbiRjYlsweDhjXSA9IFsnUkVTIDEsSCcsIFJFU19iX3IoMSwgJ2gnKV07XG4kY2JbMHg4ZF0gPSBbJ1JFUyAxLEwnLCBSRVNfYl9yKDEsICdsJyldO1xuJGNiWzB4OGZdID0gWydSRVMgMSxBJywgUkVTX2JfcigxLCAnYScpXTtcblxuJGNiWzB4OTBdID0gWydSRVMgMixCJywgUkVTX2JfcigyLCAnYicpXTtcbiRjYlsweDkxXSA9IFsnUkVTIDIsQycsIFJFU19iX3IoMiwgJ2MnKV07XG4kY2JbMHg5Ml0gPSBbJ1JFUyAyLEQnLCBSRVNfYl9yKDIsICdkJyldO1xuJGNiWzB4OTNdID0gWydSRVMgMixFJywgUkVTX2JfcigyLCAnZScpXTtcbiRjYlsweDk0XSA9IFsnUkVTIDIsSCcsIFJFU19iX3IoMiwgJ2gnKV07XG4kY2JbMHg5NV0gPSBbJ1JFUyAyLEwnLCBSRVNfYl9yKDIsICdsJyldO1xuJGNiWzB4OTddID0gWydSRVMgMixBJywgUkVTX2JfcigyLCAnYScpXTtcblxuJGNiWzB4OThdID0gWydSRVMgMyxCJywgUkVTX2JfcigzLCAnYicpXTtcbiRjYlsweDk5XSA9IFsnUkVTIDMsQycsIFJFU19iX3IoMywgJ2MnKV07XG4kY2JbMHg5YV0gPSBbJ1JFUyAzLEQnLCBSRVNfYl9yKDMsICdkJyldO1xuJGNiWzB4OWJdID0gWydSRVMgMyxFJywgUkVTX2JfcigzLCAnZScpXTtcbiRjYlsweDljXSA9IFsnUkVTIDMsSCcsIFJFU19iX3IoMywgJ2gnKV07XG4kY2JbMHg5ZF0gPSBbJ1JFUyAzLEwnLCBSRVNfYl9yKDMsICdsJyldO1xuJGNiWzB4OWZdID0gWydSRVMgMyxBJywgUkVTX2JfcigzLCAnYScpXTtcblxuJGNiWzB4YTBdID0gWydSRVMgNCxCJywgUkVTX2Jfcig0LCAnYicpXTtcbiRjYlsweGExXSA9IFsnUkVTIDQsQycsIFJFU19iX3IoNCwgJ2MnKV07XG4kY2JbMHhhMl0gPSBbJ1JFUyA0LEQnLCBSRVNfYl9yKDQsICdkJyldO1xuJGNiWzB4YTNdID0gWydSRVMgNCxFJywgUkVTX2Jfcig0LCAnZScpXTtcbiRjYlsweGE0XSA9IFsnUkVTIDQsSCcsIFJFU19iX3IoNCwgJ2gnKV07XG4kY2JbMHhhNV0gPSBbJ1JFUyA0LEwnLCBSRVNfYl9yKDQsICdsJyldO1xuJGNiWzB4YTddID0gWydSRVMgNCxBJywgUkVTX2Jfcig0LCAnYScpXTtcblxuJGNiWzB4YThdID0gWydSRVMgNSxCJywgUkVTX2Jfcig1LCAnYicpXTtcbiRjYlsweGE5XSA9IFsnUkVTIDUsQycsIFJFU19iX3IoNSwgJ2MnKV07XG4kY2JbMHhhYV0gPSBbJ1JFUyA1LEQnLCBSRVNfYl9yKDUsICdkJyldO1xuJGNiWzB4YWJdID0gWydSRVMgNSxFJywgUkVTX2Jfcig1LCAnZScpXTtcbiRjYlsweGFjXSA9IFsnUkVTIDUsSCcsIFJFU19iX3IoNSwgJ2gnKV07XG4kY2JbMHhhZF0gPSBbJ1JFUyA1LEwnLCBSRVNfYl9yKDUsICdsJyldO1xuJGNiWzB4YWZdID0gWydSRVMgNSxBJywgUkVTX2Jfcig1LCAnYScpXTtcblxuJGNiWzB4YjBdID0gWydSRVMgNixCJywgUkVTX2Jfcig2LCAnYicpXTtcbiRjYlsweGIxXSA9IFsnUkVTIDYsQycsIFJFU19iX3IoNiwgJ2MnKV07XG4kY2JbMHhiMl0gPSBbJ1JFUyA2LEQnLCBSRVNfYl9yKDYsICdkJyldO1xuJGNiWzB4YjNdID0gWydSRVMgNixFJywgUkVTX2Jfcig2LCAnZScpXTtcbiRjYlsweGI0XSA9IFsnUkVTIDYsSCcsIFJFU19iX3IoNiwgJ2gnKV07XG4kY2JbMHhiNV0gPSBbJ1JFUyA2LEwnLCBSRVNfYl9yKDYsICdsJyldO1xuJGNiWzB4YjddID0gWydSRVMgNixBJywgUkVTX2Jfcig2LCAnYScpXTtcblxuJGNiWzB4YjhdID0gWydSRVMgNyxCJywgUkVTX2Jfcig3LCAnYicpXTtcbiRjYlsweGI5XSA9IFsnUkVTIDcsQycsIFJFU19iX3IoNywgJ2MnKV07XG4kY2JbMHhiYV0gPSBbJ1JFUyA3LEQnLCBSRVNfYl9yKDcsICdkJyldO1xuJGNiWzB4YmJdID0gWydSRVMgNyxFJywgUkVTX2Jfcig3LCAnZScpXTtcbiRjYlsweGJjXSA9IFsnUkVTIDcsSCcsIFJFU19iX3IoNywgJ2gnKV07XG4kY2JbMHhiZF0gPSBbJ1JFUyA3LEwnLCBSRVNfYl9yKDcsICdsJyldO1xuJGNiWzB4YmZdID0gWydSRVMgNyxBJywgUkVTX2Jfcig3LCAnYScpXTtcblxuY29uc3QgUkVTX2JfJEhMID0gKGIpID0+IGZ1bmN0aW9uIChjcHUsIG1tdSkge1xuICAgIG1tdS53cml0ZUJ5dGUoY3B1LmhsLCBtbXUucmVhZEJ5dGUoY3B1LmhsKSAmIH4oMSA8PCBiKSk7XG4gICAgY3B1LnBjICs9IDI7XG5cbiAgICByZXR1cm4gMTY7XG59O1xuXG4kY2JbMHg4Nl0gPSBbJ1JFUyAwLChITCknLCBSRVNfYl8kSEwoMCldO1xuJGNiWzB4OGVdID0gWydSRVMgMSwoSEwpJywgUkVTX2JfJEhMKDEpXTtcbiRjYlsweDk2XSA9IFsnUkVTIDIsKEhMKScsIFJFU19iXyRITCgyKV07XG4kY2JbMHg5ZV0gPSBbJ1JFUyAzLChITCknLCBSRVNfYl8kSEwoMyldO1xuJGNiWzB4YTZdID0gWydSRVMgNCwoSEwpJywgUkVTX2JfJEhMKDQpXTtcbiRjYlsweGFlXSA9IFsnUkVTIDUsKEhMKScsIFJFU19iXyRITCg1KV07XG4kY2JbMHhiNl0gPSBbJ1JFUyA2LChITCknLCBSRVNfYl8kSEwoNildO1xuJGNiWzB4YmVdID0gWydSRVMgNywoSEwpJywgUkVTX2JfJEhMKDcpXTtcblxuLy8gSnVtcHNcblxuLyoqXG4gKiBKUCBublxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogSnVtcCB0byBhZGRyZXNzIG5uLlxuICpcbiAqIFVzZSB3aXRoOlxuICogbm4gPSB0d28gYnl0ZSBpbW1lZGlhdGUgdmFsdWUuIChMUyBieXRlIGZpcnN0LilcbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBKUCAgICAgICAgICAgICBubiAgICAgICAgICAgIEMzICAgICAgICAxMlxuICovXG5cbiRbMHhjM10gPSBbJ0pQIG5uJywgKGNwdSwgbW11KSA9PiB7XG4gICAgY3B1LnBjID0gbW11LnJlYWRXb3JkKGNwdS5wYyArIDEpO1xuXG4gICAgcmV0dXJuIDE2O1xufV07XG5cbi8qKlxuICogSlAgY2Msbm5cbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIEp1bXAgdG8gYWRkcmVzcyBuIGlmIGZvbGxvd2luZyBjb25kaXRpb24gaXMgdHJ1ZTpcbiAqIGNjID0gTlosIEp1bXAgaWYgWiBmbGFnIGlzIHJlc2V0LlxuICogY2MgPSBaLCBKdW1wIGlmIFogZmxhZyBpcyBzZXQuXG4gKiBjYyA9IE5DLCBKdW1wIGlmIEMgZmxhZyBpcyByZXNldC5cbiAqIGNjID0gQywgSnVtcCBpZiBDIGZsYWcgaXMgc2V0LlxuICpcbiAqIFVzZSB3aXRoOlxuICogbm4gPSB0d28gYnl0ZSBpbW1lZGlhdGUgdmFsdWUuIChMUyBieXRlIGZpcnN0LilcbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBKUCAgICAgICAgICAgICBOWixubiAgICAgICAgIEMyICAgICAgICAxMlxuICogSlAgICAgICAgICAgICAgWixubiAgICAgICAgICBDQSAgICAgICAgMTJcbiAqIEpQICAgICAgICAgICAgIE5DLG5uICAgICAgICAgRDIgICAgICAgIDEyXG4gKiBKUCAgICAgICAgICAgICBDLG5uICAgICAgICAgIERBICAgICAgICAxMlxuICovXG5cbmNvbnN0IEpQX2NjX25uID0gZnVuY3Rpb24gKGNwdSwgbW11LCBjYykge1xuICAgIGlmIChjYykge1xuICAgICAgICBjcHUucGMgPSBtbXUucmVhZFdvcmQoY3B1LnBjICsgMSk7XG4gICAgICAgIHJldHVybiAxNjtcbiAgICB9XG4gICAgY3B1LnBjICs9IDM7XG5cbiAgICByZXR1cm4gMTI7XG59O1xuXG4kWzB4YzJdID0gWydKUCBOWixubicsIChjcHUsIG1tdSkgPT4gSlBfY2Nfbm4oY3B1LCBtbXUsICEoY3B1LmYgJiBGTEFHX1opKV07XG4kWzB4ZDJdID0gWydKUCBOQyxubicsIChjcHUsIG1tdSkgPT4gSlBfY2Nfbm4oY3B1LCBtbXUsICEoY3B1LmYgJiBGTEFHX0MpKV07XG5cbiRbMHhjYV0gPSBbJ0pQIFosbm4nLCAoY3B1LCBtbXUpID0+IEpQX2NjX25uKGNwdSwgbW11LCBjcHUuZiAmIEZMQUdfWildO1xuJFsweGRhXSA9IFsnSlAgQyxubicsIChjcHUsIG1tdSkgPT4gSlBfY2Nfbm4oY3B1LCBtbXUsIGNwdS5mICYgRkxBR19DKV07XG5cbi8qKlxuICogSlAgKEhMKVxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogSnVtcCB0byBhZGRyZXNzIGNvbnRhaW5lZCBpbiBITC5cbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBKUCAgICAgICAgICAgICAoSEwpICAgICAgICAgIEU5ICAgICAgICA0XG4gKi9cblxuJFsweGU5XSA9IFsnSlAgKEhMKScsIChjcHUpID0+IHtcbiAgICBjcHUucGMgPSBjcHUuaGw7XG5cbiAgICByZXR1cm4gNDtcbn1dO1xuXG4vKipcbiAqIEpSIG5cbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIEFkZCBuIHRvIGN1cnJlbnQgYWRkcmVzcyBhbmQganVtcCB0byBpdC5cbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIG4gPSBvbmUgYnl0ZSBzaWduZWQgaW1tZWRpYXRlIHZhbHVlXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogSlIgICAgICAgICAgICAgbiAgICAgICAgICAgICAxOCAgICAgICAgOFxuICovXG5cbiRbMHgxOF0gPSBbJ0pSIG4nLCAoY3B1LCBtbXUpID0+IHtcbiAgICBjcHUucGMgKz0gMiArIG1tdS5yZWFkQnl0ZShjcHUucGMgKyAxKS5zaWduZWQoKTtcblxuICAgIHJldHVybiAxMjtcbn1dO1xuXG4vKipcbiAqIEpSIGNjLG5cbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIElmIGZvbGxvd2luZyBjb25kaXRpb24gaXMgdHJ1ZSB0aGVuIGFkZCBuIGFkZHJlc3MgYW5kIGp1bXAgdG8gaXQ6XG4gKlxuICogVXNlIHdpdGg6XG4gKiBuID0gb25lIGJ5dGUgc2lnbmVkIGltbWVkaWF0ZSB2YWx1ZVxuICogY2MgPSBOWiwgSnVtcCBpZiBaIGZsYWcgaXMgcmVzZXQuXG4gKiBjYyA9IFosIEp1bXAgaWYgWiBmbGFnIGlzIHNldC5cbiAqIGNjID0gTkMsIEp1bXAgaWYgQyBmbGFnIGlzIHJlc2V0LlxuICogY2MgPSBDLCBKdW1wIGlmIEMgZmxhZyBpcyBzZXQuXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogSlIgICAgICAgICAgICAgTlosKiAgICAgICAgICAyMCAgICAgICAgOFxuICogSlIgICAgICAgICAgICAgWiwqICAgICAgICAgICAyOCAgICAgICAgOFxuICogSlIgICAgICAgICAgICAgTkMsKiAgICAgICAgICAzMCAgICAgICAgOFxuICogSlIgICAgICAgICAgICAgQywqICAgICAgICAgICAzOCAgICAgICAgOFxuICovXG5cbmNvbnN0IEpSX2NjX24gPSBmdW5jdGlvbiAoY3B1LCBtbXUsIGNjKSB7XG4gICAgaWYgKGNjKSB7XG4gICAgICAgIGNwdS5wYyArPSAyICsgbW11LnJlYWRCeXRlKGNwdS5wYyArIDEpLnNpZ25lZCgpO1xuICAgICAgICByZXR1cm4gMTI7XG4gICAgfVxuICAgIGNwdS5wYyArPSAyO1xuXG4gICAgcmV0dXJuIDg7XG59O1xuXG4kWzB4MjBdID0gWydKUiBOWixuJywgKGNwdSwgbW11KSA9PiBKUl9jY19uKGNwdSwgbW11LCAhKGNwdS5mICYgRkxBR19aKSldO1xuJFsweDMwXSA9IFsnSlIgTkMsbicsIChjcHUsIG1tdSkgPT4gSlJfY2NfbihjcHUsIG1tdSwgIShjcHUuZiAmIEZMQUdfQykpXTtcblxuJFsweDI4XSA9IFsnSlIgWixuJywgKGNwdSwgbW11KSA9PiBKUl9jY19uKGNwdSwgbW11LCBjcHUuZiAmIEZMQUdfWildO1xuJFsweDM4XSA9IFsnSlIgQyxuJywgKGNwdSwgbW11KSA9PiBKUl9jY19uKGNwdSwgbW11LCBjcHUuZiAmIEZMQUdfQyldO1xuXG5cbi8vIENhbGxzXG5cbi8qKlxuICogQ0FMTCBublxuICpcbiAqIERlc2NyaXB0aW9uOlxuICogUHVzaCBhZGRyZXNzIG9mIG5leHQgaW5zdHJ1Y3Rpb24gb250byBzdGFjayBhbmQgdGhlbiBqdW1wIHRvIGFkZHJlc3Mgbm4uXG4gKlxuICogVXNlIHdpdGg6XG4gKiBubiA9IHR3byBieXRlIGltbWVkaWF0ZSB2YWx1ZS4gKExTIGJ5dGUgZmlyc3QuKVxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIENBTEwgICAgICAgICAgIG5uICAgICAgICAgICAgQ0QgICAgICAgIDEyXG4gKi9cblxuJFsweGNkXSA9IFsnQ0FMTCBubicsIChjcHUsIG1tdSkgPT4ge1xuICAgIG1tdS53cml0ZVdvcmQoY3B1LnNwIC09IDIsIGNwdS5wYyArIDMpO1xuICAgIGNwdS5wYyA9IG1tdS5yZWFkV29yZChjcHUucGMgKyAxKTtcblxuICAgIHJldHVybiAyNDtcbn1dO1xuXG4vKipcbiAqIENBTEwgY2Msbm5cbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIENhbGwgYWRkcmVzcyBuIGlmIGZvbGxvd2luZyBjb25kaXRpb24gaXMgdHJ1ZTpcbiAqIGNjID0gTlosIENhbGwgaWYgWiBmbGFnIGlzIHJlc2V0LlxuICogY2MgPSBaLCBDYWxsIGlmIFogZmxhZyBpcyBzZXQuXG4gKiBjYyA9IE5DLCBDYWxsIGlmIEMgZmxhZyBpcyByZXNldC5cbiAqIGNjID0gQywgQ2FsbCBpZiBDIGZsYWcgaXMgc2V0LlxuICpcbiAqIFVzZSB3aXRoOlxuICogbm4gPSB0d28gYnl0ZSBpbW1lZGlhdGUgdmFsdWUuIChMUyBieXRlIGZpcnN0LilcbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBDQUxMICAgICAgICAgICBOWixubiAgICAgICAgIEM0ICAgICAgICAxMlxuICogQ0FMTCAgICAgICAgICAgWixubiAgICAgICAgICBDQyAgICAgICAgMTJcbiAqIENBTEwgICAgICAgICAgIE5DLG5uICAgICAgICAgRDQgICAgICAgIDEyXG4gKiBDQUxMICAgICAgICAgICBDLG5uICAgICAgICAgIERDICAgICAgICAxMlxuICovXG5cbmNvbnN0IENBTExfY2Nfbm4gPSBmdW5jdGlvbiAoY3B1LCBtbXUsIGNjKSB7XG4gICAgaWYgKGNjKSB7XG4gICAgICAgIG1tdS53cml0ZVdvcmQoY3B1LnNwIC09IDIsIGNwdS5wYyArIDMpO1xuICAgICAgICBjcHUucGMgPSBtbXUucmVhZFdvcmQoY3B1LnBjICsgMSk7XG5cbiAgICAgICAgcmV0dXJuIDI0O1xuICAgIH1cbiAgICBjcHUucGMgKz0gMztcblxuICAgIHJldHVybiAxMjtcbn07XG5cbiRbMHhjNF0gPSBbJ0NBTEwgTlosbm4nLCAoY3B1LCBtbXUpID0+IENBTExfY2Nfbm4oY3B1LCBtbXUsICEoY3B1LmYgJiBGTEFHX1opKV07XG4kWzB4ZDRdID0gWydDQUxMIE5DLG5uJywgKGNwdSwgbW11KSA9PiBDQUxMX2NjX25uKGNwdSwgbW11LCAhKGNwdS5mICYgRkxBR19DKSldO1xuXG4kWzB4Y2NdID0gWydDQUxMIFosbm4nLCAoY3B1LCBtbXUpID0+IENBTExfY2Nfbm4oY3B1LCBtbXUsIGNwdS5mICYgRkxBR19aKV07XG4kWzB4ZGNdID0gWydDQUxMIEMsbm4nLCAoY3B1LCBtbXUpID0+IENBTExfY2Nfbm4oY3B1LCBtbXUsIGNwdS5mICYgRkxBR19DKV07XG5cbi8vIFJlc3RhcnRzXG5cbi8qKlxuICogUlNUIG5cbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIFB1c2ggcHJlc2VudCBhZGRyZXNzIG9udG8gc3RhY2suIEp1bXAgdG8gYWRkcmVzcyAkMDAwMCArIG4uXG4gKlxuICogVXNlIHdpdGg6XG4gKiBuID0gJDAwLCAkMDgsICQxMCwgJDE4LCAkMjAsICQyOCwgJDMwLCAkMzhcbiAqXG4gKiBPcGNvZGVzOlxuICogSW5zdHJ1Y3Rpb24gICAgUGFyYW1ldGVycyAgICBPcGNvZGUgICAgQ3ljbGVzXG4gKiBSU1QgICAgICAgICAgICAwMEggICAgICAgICAgIEM3ICAgICAgICAzMlxuICogUlNUICAgICAgICAgICAgMDhIICAgICAgICAgICBDRiAgICAgICAgMzJcbiAqIFJTVCAgICAgICAgICAgIDEwSCAgICAgICAgICAgRDcgICAgICAgIDMyXG4gKiBSU1QgICAgICAgICAgICAwOEggICAgICAgICAgIERGICAgICAgICAzMlxuICogUlNUICAgICAgICAgICAgMjBIICAgICAgICAgICBFNyAgICAgICAgMzJcbiAqIFJTVCAgICAgICAgICAgIDI4SCAgICAgICAgICAgRUYgICAgICAgIDMyXG4gKiBSU1QgICAgICAgICAgICAzMEggICAgICAgICAgIEY3ICAgICAgICAzMlxuICogUlNUICAgICAgICAgICAgMzhIICAgICAgICAgICBGRiAgICAgICAgMzJcbiAqL1xuXG5jb25zdCBSU1RfbiA9IChuKSA9PiBmdW5jdGlvbiAoY3B1LCBtbXUpIHtcbiAgICBtbXUud3JpdGVXb3JkKGNwdS5zcCAtPSAyLCBjcHUucGMgKyAxKTtcbiAgICBjcHUucGMgPSBuO1xuXG4gICAgcmV0dXJuIDE2O1xufTtcblxuJFsweGM3XSA9IFsnUlNUIDAwSCcsIFJTVF9uKDB4MDApXTtcbiRbMHhjZl0gPSBbJ1JTVCAwOEgnLCBSU1RfbigweDA4KV07XG4kWzB4ZDddID0gWydSU1QgMTBIJywgUlNUX24oMHgxMCldO1xuJFsweGRmXSA9IFsnUlNUIDE4SCcsIFJTVF9uKDB4MTgpXTtcbiRbMHhlN10gPSBbJ1JTVCAyMEgnLCBSU1RfbigweDIwKV07XG4kWzB4ZWZdID0gWydSU1QgMjhIJywgUlNUX24oMHgyOCldO1xuJFsweGY3XSA9IFsnUlNUIDMwSCcsIFJTVF9uKDB4MzApXTtcbiRbMHhmZl0gPSBbJ1JTVCAzOEgnLCBSU1RfbigweDM4KV07XG5cbi8vIFJldHVybnNcblxuLyoqXG4gKiBSRVRcbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIFBvcCB0d28gYnl0ZXMgZnJvbSBzdGFjayAmIGp1bXAgdG8gdGhhdCBhZGRyZXNzLlxuICpcbiAqIE9wY29kZXM6XG4gKiBJbnN0cnVjdGlvbiAgICBQYXJhbWV0ZXJzICAgIE9wY29kZSAgICBDeWNsZXNcbiAqIFJFVCAgICAgICAgICAgIC0gLyAtICAgICAgICAgQzkgICAgICAgIDhcbiAqL1xuXG4kWzB4YzldID0gWydSRVQnLCAoY3B1LCBtbXUpID0+IHtcbiAgICBjcHUucGMgPSBtbXUucmVhZFdvcmQoY3B1LnNwKTtcbiAgICBjcHUuc3AgKz0gMjtcblxuICAgIHJldHVybiAxNjtcbn1dO1xuXG4vKipcbiAqIFJFVCBjY1xuICpcbiAqIERlc2NyaXB0aW9uOlxuICogUmV0dXJuIGlmIGZvbGxvd2luZyBjb25kaXRpb24gaXMgdHJ1ZTpcbiAqXG4gKiBVc2Ugd2l0aDpcbiAqIGNjID0gTlosIFJldHVybiBpZiBaIGZsYWcgaXMgcmVzZXQuXG4gKiBjYyA9IFosIFJldHVybiBpZiBaIGZsYWcgaXMgc2V0LlxuICogY2MgPSBOQywgUmV0dXJuIGlmIEMgZmxhZyBpcyByZXNldC5cbiAqIGNjID0gQywgUmV0dXJuIGlmIEMgZmxhZyBpcyBzZXQuXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogUkVUICAgICAgICAgICAgTlogICAgICAgICAgICBDMCAgICAgICAgOFxuICogUkVUICAgICAgICAgICAgWiAgICAgICAgICAgICBDOCAgICAgICAgOFxuICogUkVUICAgICAgICAgICAgTkMgICAgICAgICAgICBEMCAgICAgICAgOFxuICogUkVUICAgICAgICAgICAgQyAgICAgICAgICAgICBEOCAgICAgICAgOFxuICovXG5cbmNvbnN0IFJFVF9jYyA9IGZ1bmN0aW9uIChjcHUsIG1tdSwgY2MpIHtcbiAgICBpZiAoY2MpIHtcbiAgICAgICAgY3B1LnBjID0gbW11LnJlYWRXb3JkKGNwdS5zcCk7XG4gICAgICAgIGNwdS5zcCArPSAyO1xuXG4gICAgICAgIHJldHVybiAyMDtcbiAgICB9XG4gICAgY3B1LnBjICs9IDE7XG5cbiAgICByZXR1cm4gODtcbn07XG5cbiRbMHhjMF0gPSBbJ1JFVCBOWicsIChjcHUsIG1tdSkgPT4gUkVUX2NjKGNwdSwgbW11LCAhKGNwdS5mICYgRkxBR19aKSldO1xuJFsweGQwXSA9IFsnUkVUIE5DJywgKGNwdSwgbW11KSA9PiBSRVRfY2MoY3B1LCBtbXUsICEoY3B1LmYgJiBGTEFHX0MpKV07XG5cbiRbMHhjOF0gPSBbJ1JFVCBaJywgKGNwdSwgbW11KSA9PiBSRVRfY2MoY3B1LCBtbXUsIGNwdS5mICYgRkxBR19aKV07XG4kWzB4ZDhdID0gWydSRVQgQycsIChjcHUsIG1tdSkgPT4gUkVUX2NjKGNwdSwgbW11LCBjcHUuZiAmIEZMQUdfQyldO1xuXG4vKipcbiAqIFJFVElcbiAqXG4gKiBEZXNjcmlwdGlvbjpcbiAqIFBvcCB0d28gYnl0ZXMgZnJvbSBzdGFjayAmIGp1bXAgdG8gdGhhdCBhZGRyZXNzIHRoZW4gZW5hYmxlIGludGVycnVwdHMuXG4gKlxuICogT3Bjb2RlczpcbiAqIEluc3RydWN0aW9uICAgIFBhcmFtZXRlcnMgICAgT3Bjb2RlICAgIEN5Y2xlc1xuICogUkVUSSAgICAgICAgICAgLSAvIC0gICAgICAgICBEOSAgICAgICAgOFxuICovXG5cbiRbMHhkOV0gPSBbJ1JFVEknLCAoY3B1LCBtbXUpID0+IHtcbiAgICBjcHUucGMgPSBtbXUucmVhZFdvcmQoY3B1LnNwKTtcbiAgICBjcHUuc3AgKz0gMjtcbiAgICBjcHUuaW1lID0gdHJ1ZTtcblxuICAgIHJldHVybiAxNjtcbn1dO1xuIiwiJ3VzZSBzdHJpY3QnO1xuXG5jb25zdCBzdGVwID0gcmVxdWlyZSgnZGVidWcnKSgnZ2FtZWJveTp0aW1lcjpzdGVwJyk7XG5jb25zdCBkaXZpZGVyID0gcmVxdWlyZSgnZGVidWcnKSgnZ2FtZWJveTp0aW1lcjpkaXZpZGVyJyk7XG5jb25zdCBjb3VudGVyID0gcmVxdWlyZSgnZGVidWcnKSgnZ2FtZWJveTp0aW1lcjpjb3VudGVyJyk7XG5jb25zdCBTZXJpYWxpemFibGUgPSByZXF1aXJlKCcuLi91dGlsL3NlcmlhbGl6YWJsZScpO1xuY29uc3QgeyBESVYsIFRJTUEsIFRNQSwgVEFDIH0gPSByZXF1aXJlKCcuLi9yZWdpc3RlcnMnKTtcbmNvbnN0IHsgSU5UXzUwIH0gPSByZXF1aXJlKCcuLi9pbnRlcnJ1cHRzJyk7XG5cbmNvbnN0IE1BWF9ESVZJREVSID0gMTYzODQ7XG5cbi8vIFRpbWVyIENsb2NrIFNlbGVjdFxuXG5jb25zdCBDTE9DS19TRUxFQ1QgPSBbXTtcblxuQ0xPQ0tfU0VMRUNUWzBdID0gNDA5NjsgICAvLyAwMDogQ1BVIENsb2NrIC8gMTAyNFxuQ0xPQ0tfU0VMRUNUWzFdID0gMjYyMTQ0OyAvLyAwMTogQ1BVIENsb2NrIC8gMTZcbkNMT0NLX1NFTEVDVFsyXSA9IDY1NTM2OyAgLy8gMTA6IENQVSBDbG9jayAvIDY0XG5DTE9DS19TRUxFQ1RbM10gPSAxNjM4NDsgIC8vIDExOiBDUFUgQ2xvY2sgLyAyNTZcblxuXG5jbGFzcyBUaW1lciBleHRlbmRzIFNlcmlhbGl6YWJsZSh7IGV4Y2x1ZGU6IFsnX21tdSddIH0pIHtcbiAgICBjb25zdHJ1Y3RvciAobW11KSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuX21tdSA9IG1tdTtcblxuICAgICAgICAvLyBSZWdpc3RlcnNcblxuICAgICAgICB0aGlzLl9kaXYgPSAwO1xuICAgICAgICB0aGlzLl90aW1hID0gMDtcbiAgICAgICAgdGhpcy5fdG1hID0gMDtcbiAgICAgICAgdGhpcy5fdGFjID0gMDtcblxuICAgICAgICAvLyBUaW1lcnNcblxuICAgICAgICB0aGlzLl9kaXZpZGVyID0gTUFYX0RJVklERVI7XG4gICAgICAgIHRoaXMuX3QgPSBDTE9DS19TRUxFQ1RbMF07XG4gICAgfVxuXG4gICAgaW5pdCAoKSB7XG4gICAgICAgIHRoaXMuX2RpdiA9IDA7XG4gICAgICAgIHRoaXMuX3RpbWEgPSAwO1xuICAgICAgICB0aGlzLl90bWEgPSAwO1xuICAgICAgICB0aGlzLl90YWMgPSAwO1xuXG4gICAgICAgIHRoaXMuX2RpdmlkZXIgPSBNQVhfRElWSURFUjtcbiAgICAgICAgdGhpcy5fdCA9IENMT0NLX1NFTEVDVFswXTtcbiAgICB9XG5cbiAgICBzdGVwIChjeWNsZXMpIHtcbiAgICAgICAgc3RlcCgnJWQnLCBjeWNsZXMpO1xuXG4gICAgICAgIC8vIERpdmlkZXJcblxuICAgICAgICB0aGlzLl9kaXZpZGVyIC09IGN5Y2xlcztcbiAgICAgICAgaWYgKHRoaXMuX2RpdmlkZXIgPD0gMCkge1xuICAgICAgICAgICAgdGhpcy5fZGl2ID0gKyt0aGlzLl9kaXYgJiAweGZmO1xuICAgICAgICAgICAgZGl2aWRlcignMHglcycsIHRoaXMuX2Rpdi50b1N0cmluZygxNikpO1xuXG4gICAgICAgICAgICB0aGlzLl9kaXZpZGVyICs9IE1BWF9ESVZJREVSO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVGltZXJcblxuICAgICAgICBpZiAoKHRoaXMuX3RhYyAmIDQpID09IDApIHJldHVybjtcblxuICAgICAgICB0aGlzLl90IC09IGN5Y2xlcztcbiAgICAgICAgaWYgKHRoaXMuX3QgPiAwKSByZXR1cm47XG5cbiAgICAgICAgdGhpcy5fdGltYSA9ICsrdGhpcy5fdGltYSAmIDB4ZmY7XG4gICAgICAgIGlmICh0aGlzLl90aW1hID09IDApIHtcbiAgICAgICAgICAgIHRoaXMuX3RpbWEgPSB0aGlzLl90bWE7XG4gICAgICAgICAgICB0aGlzLl9tbXUuaWYgfD0gSU5UXzUwO1xuICAgICAgICB9XG4gICAgICAgIGNvdW50ZXIoJzB4JXMnLCB0aGlzLl90aW1hLnRvU3RyaW5nKDE2KSk7XG5cbiAgICAgICAgdGhpcy5fdCArPSBDTE9DS19TRUxFQ1RbdGhpcy5fdGFjICYgM107XG4gICAgfVxuXG4gICAgcmVhZEJ5dGUgKGFkZHIpIHtcbiAgICAgICAgc3dpdGNoIChhZGRyKSB7XG4gICAgICAgICAgICBjYXNlIERJVjogcmV0dXJuIHRoaXMuX2RpdjtcbiAgICAgICAgICAgIGNhc2UgVElNQTogcmV0dXJuIHRoaXMuX3RpbWE7XG4gICAgICAgICAgICBjYXNlIFRNQTogcmV0dXJuIHRoaXMuX3RtYTtcbiAgICAgICAgICAgIGNhc2UgVEFDOiByZXR1cm4gdGhpcy5fdGFjO1xuICAgICAgICB9XG5cbiAgICAgICAgdGhyb3cgbmV3IEVycm9yKGB1bm1hcHBlZCBhZGRyZXNzIDB4JHthZGRyLnRvU3RyaW5nKDE2KX1gKTtcbiAgICB9XG5cbiAgICB3cml0ZUJ5dGUgKGFkZHIsIHZhbCkge1xuICAgICAgICBzd2l0Y2ggKGFkZHIpIHtcbiAgICAgICAgICAgIGNhc2UgRElWOiByZXR1cm4gdGhpcy5fZGl2ID0gMDtcbiAgICAgICAgICAgIGNhc2UgVElNQTogcmV0dXJuIHRoaXMuX3RpbWEgPSB2YWw7XG4gICAgICAgICAgICBjYXNlIFRNQTogcmV0dXJuIHRoaXMuX3RtYSA9IHZhbDtcbiAgICAgICAgICAgIGNhc2UgVEFDOiByZXR1cm4gdGhpcy5fdGFjID0gdmFsO1xuICAgICAgICB9XG5cbiAgICAgICAgdGhyb3cgbmV3IEVycm9yKGB1bm1hcHBlZCBhZGRyZXNzIDB4JHthZGRyLnRvU3RyaW5nKDE2KX1gKTtcbiAgICB9XG59XG5cbm1vZHVsZS5leHBvcnRzID0gVGltZXI7XG4iLCIndXNlIHN0cmljdCc7XG5cbmNvbnN0IFZpZGVvID0gcmVxdWlyZSgnLi9ncHUvdmlkZW8nKTtcbmNvbnN0IFRpbWVyID0gcmVxdWlyZSgnLi9jcHUvdGltZXInKTtcbmNvbnN0IExjZCA9IHJlcXVpcmUoJy4vZ3B1L2xjZCcpO1xuY29uc3QgTW11ID0gcmVxdWlyZSgnLi9tbXUnKTtcbmNvbnN0IEdwdSA9IHJlcXVpcmUoJy4vZ3B1L2dwdScpO1xuY29uc3QgQ3B1ID0gcmVxdWlyZSgnLi9jcHUvY3B1Jyk7XG5jb25zdCBDYXJ0ID0gcmVxdWlyZSgnLi9jYXJ0L2NhcnQnKTtcbmNvbnN0IEpveXBhZCA9IHJlcXVpcmUoJy4vam95cGFkJyk7XG5jb25zdCBTZXJpYWxpemFibGUgPSByZXF1aXJlKCcuL3V0aWwvc2VyaWFsaXphYmxlJyk7XG5cblxuY29uc3QgZXhjbHVkZSA9IFtcbiAgICAnX2pveXBhZCcsXG4gICAgJ191c2VCaW9zJyxcbiAgICAnX2lzUnVubmluZydcbl07XG5cbmNsYXNzIEdhbWVib3kgZXh0ZW5kcyBTZXJpYWxpemFibGUoeyBleGNsdWRlIH0pIHtcbiAgICBjb25zdHJ1Y3RvciAoYmlvcyA9IG51bGwpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgY29uc3QgbW11ID0gbmV3IE1tdShiaW9zKTtcblxuICAgICAgICBjb25zdCB2aWRlbyA9IG5ldyBWaWRlbygpO1xuICAgICAgICBjb25zdCBncHUgPSBuZXcgR3B1KHZpZGVvKTtcbiAgICAgICAgY29uc3QgdGltZXIgPSBuZXcgVGltZXIobW11KTtcbiAgICAgICAgY29uc3QgbGNkID0gbmV3IExjZChtbXUsIGdwdSk7XG4gICAgICAgIGNvbnN0IGNwdSA9IG5ldyBDcHUobW11LCB0aW1lciwgbGNkKTtcbiAgICAgICAgY29uc3Qgam95cGFkID0gbmV3IEpveXBhZChtbXUpO1xuXG4gICAgICAgIHRoaXMuX3ZpZGVvID0gdmlkZW87XG4gICAgICAgIHRoaXMuX3RpbWVyID0gdGltZXI7XG4gICAgICAgIHRoaXMuX2xjZCA9IGxjZDtcbiAgICAgICAgdGhpcy5fbW11ID0gbW11O1xuICAgICAgICB0aGlzLl9ncHUgPSBncHU7XG4gICAgICAgIHRoaXMuX2NwdSA9IGNwdTtcbiAgICAgICAgdGhpcy5fam95cGFkID0gam95cGFkO1xuXG4gICAgICAgIC8vIE1hcHBpbmdzXG5cbiAgICAgICAgbW11LnZpZGVvID0gdmlkZW87XG4gICAgICAgIG1tdS50aW1lciA9IHRpbWVyO1xuICAgICAgICBtbXUubGNkID0gbGNkO1xuICAgICAgICBtbXUuZ3B1ID0gZ3B1O1xuICAgICAgICBtbXUuam95cGFkID0gam95cGFkO1xuXG4gICAgICAgIC8vIFVzZSBCb290c3RyYXBcblxuICAgICAgICB0aGlzLl91c2VCaW9zID0gYmlvcyAhPSBudWxsICYmIGJpb3MubGVuZ3RoID4gMDtcblxuICAgICAgICAvLyBHYW1lbG9vcFxuXG4gICAgICAgIHRoaXMuX2lzUnVubmluZyA9IGZhbHNlO1xuICAgIH1cblxuICAgIGdldCBncHUgKCkge1xuICAgICAgICByZXR1cm4gdGhpcy5fZ3B1O1xuICAgIH1cblxuICAgIGdldCBqb3lwYWQgKCkge1xuICAgICAgICByZXR1cm4gdGhpcy5fam95cGFkO1xuICAgIH1cblxuICAgIGxvYWRDYXJ0IChidWZmZXIpIHtcbiAgICAgICAgdGhpcy5faXNSdW5uaW5nID0gZmFsc2U7XG4gICAgICAgIHRoaXMuX2NwdS5zdG9wKCk7XG4gICAgICAgIHRoaXMuX21tdS5sb2FkQ2FydChuZXcgQ2FydChidWZmZXIpKTtcbiAgICB9XG5cbiAgICBnZXQgY2FydCAoKSB7XG4gICAgICAgIHJldHVybiB0aGlzLl9tbXUuY2FydDtcbiAgICB9XG5cbiAgICBzdGFydCAoKSB7XG4gICAgICAgIHRoaXMuX2lzUnVubmluZyA9IHRydWU7XG4gICAgICAgIHRoaXMuX2luaXQoKTtcbiAgICAgICAgdGhpcy5fY3B1LnN0YXJ0KCk7XG4gICAgfVxuXG4gICAgcGF1c2VSZXN1bWUgKCkge1xuICAgICAgICB0aGlzLl9pc1J1bm5pbmcgPSAhdGhpcy5faXNSdW5uaW5nO1xuICAgICAgICBpZiAodGhpcy5faXNSdW5uaW5nKSB0aGlzLl9jcHUuc3RhcnQoKTtcbiAgICAgICAgZWxzZSB0aGlzLl9jcHUuc3RvcCgpO1xuICAgIH1cblxuICAgIHJlc2V0ICgpIHtcbiAgICAgICAgdGhpcy5faXNSdW5uaW5nID0gZmFsc2U7XG4gICAgICAgIHRoaXMuX2NwdS5zdG9wKCk7XG4gICAgICAgIHRoaXMuc3RhcnQoKTtcbiAgICB9XG5cbiAgICBfaW5pdCAoKSB7XG4gICAgICAgIHRoaXMuX3RpbWVyLmluaXQoKTtcbiAgICAgICAgdGhpcy5fbGNkLmluaXQoKTtcbiAgICAgICAgdGhpcy5fbW11LmluaXQoKTtcbiAgICAgICAgdGhpcy5fY3B1LmluaXQoKTtcblxuICAgICAgICBpZiAoIXRoaXMuX3VzZUJpb3MpIHtcbiAgICAgICAgICAgIHRoaXMuX2NwdS5wYyA9IDB4MTAwO1xuICAgICAgICAgICAgdGhpcy5fY3B1LmFmID0gMHgxYjA7XG4gICAgICAgICAgICB0aGlzLl9jcHUuYmMgPSAweDEzO1xuICAgICAgICAgICAgdGhpcy5fY3B1LmRlID0gMHhkODtcbiAgICAgICAgICAgIHRoaXMuX2NwdS5obCA9IDB4MTRkO1xuICAgICAgICAgICAgdGhpcy5fY3B1LnNwID0gMHhmZmZlO1xuXG4gICAgICAgICAgICB0aGlzLl9tbXUud3JpdGVCeXRlKDB4ZmYwNSwgMHgwMCk7IC8vIFRJTUFcbiAgICAgICAgICAgIHRoaXMuX21tdS53cml0ZUJ5dGUoMHhmZjA2LCAweDAwKTsgLy8gVE1BXG4gICAgICAgICAgICB0aGlzLl9tbXUud3JpdGVCeXRlKDB4ZmYwNywgMHgwMCk7IC8vIFRBQ1xuICAgICAgICAgICAgdGhpcy5fbW11LndyaXRlQnl0ZSgweGZmMTAsIDB4ODApOyAvLyBOUjEwXG4gICAgICAgICAgICB0aGlzLl9tbXUud3JpdGVCeXRlKDB4ZmYxMSwgMHhiZik7IC8vIE5SMTFcbiAgICAgICAgICAgIHRoaXMuX21tdS53cml0ZUJ5dGUoMHhmZjEyLCAweGYzKTsgLy8gTlIxMlxuICAgICAgICAgICAgdGhpcy5fbW11LndyaXRlQnl0ZSgweGZmMTQsIDB4YmYpOyAvLyBOUjE0XG4gICAgICAgICAgICB0aGlzLl9tbXUud3JpdGVCeXRlKDB4ZmYxNiwgMHgzZik7IC8vIE5SMjFcbiAgICAgICAgICAgIHRoaXMuX21tdS53cml0ZUJ5dGUoMHhmZjE3LCAweDAwKTsgLy8gTlIyMlxuICAgICAgICAgICAgdGhpcy5fbW11LndyaXRlQnl0ZSgweGZmMTksIDB4YmYpOyAvLyBOUjI0XG4gICAgICAgICAgICB0aGlzLl9tbXUud3JpdGVCeXRlKDB4ZmYxYSwgMHg3Zik7IC8vIE5SMzBcbiAgICAgICAgICAgIHRoaXMuX21tdS53cml0ZUJ5dGUoMHhmZjFiLCAweGZmKTsgLy8gTlIzMVxuICAgICAgICAgICAgdGhpcy5fbW11LndyaXRlQnl0ZSgweGZmMWMsIDB4OWYpOyAvLyBOUjMyXG4gICAgICAgICAgICB0aGlzLl9tbXUud3JpdGVCeXRlKDB4ZmYxZSwgMHhiZik7IC8vIE5SMzNcbiAgICAgICAgICAgIHRoaXMuX21tdS53cml0ZUJ5dGUoMHhmZjIwLCAweGZmKTsgLy8gTlI0MVxuICAgICAgICAgICAgdGhpcy5fbW11LndyaXRlQnl0ZSgweGZmMjEsIDB4MDApOyAvLyBOUjQyXG4gICAgICAgICAgICB0aGlzLl9tbXUud3JpdGVCeXRlKDB4ZmYyMiwgMHgwMCk7IC8vIE5SNDNcbiAgICAgICAgICAgIHRoaXMuX21tdS53cml0ZUJ5dGUoMHhmZjIzLCAweGJmKTsgLy8gTlIzMFxuICAgICAgICAgICAgdGhpcy5fbW11LndyaXRlQnl0ZSgweGZmMjQsIDB4NzcpOyAvLyBOUjUwXG4gICAgICAgICAgICB0aGlzLl9tbXUud3JpdGVCeXRlKDB4ZmYyNSwgMHhmMyk7IC8vIE5SNTFcbiAgICAgICAgICAgIHRoaXMuX21tdS53cml0ZUJ5dGUoMHhmZjI2LCAweGYxKTsgLy8gTlI1MlxuICAgICAgICAgICAgdGhpcy5fbW11LndyaXRlQnl0ZSgweGZmNDAsIDB4OTEpOyAvLyBMQ0RDXG4gICAgICAgICAgICB0aGlzLl9tbXUud3JpdGVCeXRlKDB4ZmY0MiwgMHgwMCk7IC8vIFNDWVxuICAgICAgICAgICAgdGhpcy5fbW11LndyaXRlQnl0ZSgweGZmNDMsIDB4MDApOyAvLyBTQ1hcbiAgICAgICAgICAgIHRoaXMuX21tdS53cml0ZUJ5dGUoMHhmZjQ1LCAweDAwKTsgLy8gTFlDXG4gICAgICAgICAgICB0aGlzLl9tbXUud3JpdGVCeXRlKDB4ZmY0NywgMHhmYyk7IC8vIEJHUFxuICAgICAgICAgICAgdGhpcy5fbW11LndyaXRlQnl0ZSgweGZmNDgsIDB4ZmYpOyAvLyBPQlAwXG4gICAgICAgICAgICB0aGlzLl9tbXUud3JpdGVCeXRlKDB4ZmY0OSwgMHhmZik7IC8vIE9CUDFcbiAgICAgICAgICAgIHRoaXMuX21tdS53cml0ZUJ5dGUoMHhmZjRhLCAweDAwKTsgLy8gV1lcbiAgICAgICAgICAgIHRoaXMuX21tdS53cml0ZUJ5dGUoMHhmZjRiLCAweDAwKTsgLy8gV1hcbiAgICAgICAgICAgIHRoaXMuX21tdS53cml0ZUJ5dGUoMHhmZmZmLCAweDAwKTsgLy8gSUVcbiAgICAgICAgfVxuICAgIH1cbn1cblxuR2FtZWJveS52ZXJzaW9uID0gJzAuNS4yJztcblxubW9kdWxlLmV4cG9ydHMgPSBHYW1lYm95O1xuIiwiJ3VzZSBzdHJpY3QnO1xuXG5jb25zdCByZW5kZXIgPSByZXF1aXJlKCdkZWJ1ZycpKCdnYW1lYm95OmdwdTpyZW5kZXInKTtcbmNvbnN0IGNvbnRyb2wgPSByZXF1aXJlKCdkZWJ1ZycpKCdnYW1lYm95OmdwdTpjb250cm9sJyk7XG5jb25zdCBFdmVudEVtaXR0ZXIgPSByZXF1aXJlKCdldmVudHMnKS5FdmVudEVtaXR0ZXI7XG5jb25zdCBDYW52YXMgPSByZXF1aXJlKCdjYW52YXMnKTtcbmNvbnN0IFNlcmlhbGl6YWJsZSA9IHJlcXVpcmUoJy4uL3V0aWwvc2VyaWFsaXphYmxlJyk7XG5jb25zdCB7IExDREMsIFNDWSwgU0NYLCBXWSwgV1gsIEJHUCwgT0JQMCwgT0JQMSB9ID0gcmVxdWlyZSgnLi4vcmVnaXN0ZXJzJyk7XG5cbnJlcXVpcmUoJy4uL3V0aWwvbnVtYmVyJyk7XG5cbi8vIE5vbiBDR0IgZ3JheSBzaGFkZXNcblxuY29uc3QgR1JBWV9TSEFERVMgPSBbXTtcblxuR1JBWV9TSEFERVNbMF0gPSBbMjU1LCAyNTUsIDI1NV07XG5HUkFZX1NIQURFU1sxXSA9IFsxOTIsIDE5MiwgMTkyXTtcbkdSQVlfU0hBREVTWzJdID0gWzk2LCA5NiwgOTZdO1xuR1JBWV9TSEFERVNbM10gPSBbMCwgMCwgMF07XG5cbmNvbnN0IEZSQU1FX1dJRFRIID0gMTYwO1xuY29uc3QgRlJBTUVfSEVJR0hUID0gMTQ0O1xuXG5jb25zdCBNQVhfU1BSSVRFUyA9IDEwO1xuXG5cbmNvbnN0IGluY2x1ZGUgPSBbXG4gICAgJ19sY2RjJyxcbiAgICAnX3NjeScsXG4gICAgJ19zY3gnLFxuICAgICdfd3knLFxuICAgICdfd3gnLFxuICAgICdfYmdwJyxcbiAgICAnX29icDAnLFxuICAgICdfb2JwMSdcbl07XG5cbmNsYXNzIEdwdSBleHRlbmRzIFNlcmlhbGl6YWJsZSh7IGluY2x1ZGUgfSwgRXZlbnRFbWl0dGVyKSB7XG4gICAgY29uc3RydWN0b3IgKHZpZGVvKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuX3ZpZGVvID0gdmlkZW87XG5cbiAgICAgICAgLy8gUmVnaXN0ZXJzXG5cbiAgICAgICAgdGhpcy5fbGNkYyA9IDA7XG4gICAgICAgIHRoaXMuX3NjeSA9IDA7XG4gICAgICAgIHRoaXMuX3NjeCA9IDA7XG4gICAgICAgIHRoaXMuX3d5ID0gMDtcbiAgICAgICAgdGhpcy5fd3ggPSAwO1xuICAgICAgICB0aGlzLl9iZ3AgPSAwO1xuICAgICAgICB0aGlzLl9vYnAwID0gMDtcbiAgICAgICAgdGhpcy5fb2JwMSA9IDA7XG5cbiAgICAgICAgLy8gRGlzcGxheVxuXG4gICAgICAgIHRoaXMuX2JncGFsID0gbnVsbDtcbiAgICAgICAgdGhpcy5fb2JqcGFsID0gW107XG5cbiAgICAgICAgLy8gQ2FudmFzXG5cbiAgICAgICAgdGhpcy5fY2FudmFzID0gbmV3IENhbnZhcyhGUkFNRV9XSURUSCwgRlJBTUVfSEVJR0hUKTtcbiAgICAgICAgdGhpcy5fY3R4ID0gdGhpcy5fY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgICAgIHRoaXMuX2ltYWdlID0gdGhpcy5fY3R4LmdldEltYWdlRGF0YSgwLCAwLCBGUkFNRV9XSURUSCwgRlJBTUVfSEVJR0hUKTtcbiAgICAgICAgdGhpcy5fZGF0YSA9IHRoaXMuX2ltYWdlLmRhdGE7XG4gICAgfVxuXG4gICAgZnJvbUpTT04gKG9iaikge1xuICAgICAgICBzdXBlci5mcm9tSlNPTihvYmopO1xuXG4gICAgICAgIHRoaXMuX2JncGFsID0gdGhpcy5fY3JlYXRlUGFsZXR0ZShvYmouX2JncCk7XG4gICAgICAgIHRoaXMuX29ianBhbFswXSA9IHRoaXMuX2NyZWF0ZVBhbGV0dGUob2JqLl9vYnAwKTtcbiAgICAgICAgdGhpcy5fb2JqcGFsWzFdID0gdGhpcy5fY3JlYXRlUGFsZXR0ZShvYmouX29icDEpO1xuICAgIH1cblxuICAgIHJlYWRCeXRlIChhZGRyKSB7XG4gICAgICAgIHN3aXRjaCAoYWRkcikge1xuICAgICAgICAgICAgY2FzZSBMQ0RDOiByZXR1cm4gdGhpcy5fbGNkYztcbiAgICAgICAgICAgIGNhc2UgU0NZOiByZXR1cm4gdGhpcy5fc2N5O1xuICAgICAgICAgICAgY2FzZSBTQ1g6IHJldHVybiB0aGlzLl9zY3g7XG4gICAgICAgICAgICBjYXNlIEJHUDogcmV0dXJuIHRoaXMuX2JncDtcbiAgICAgICAgICAgIGNhc2UgT0JQMDogcmV0dXJuIHRoaXMuX29icDA7XG4gICAgICAgICAgICBjYXNlIE9CUDE6IHJldHVybiB0aGlzLl9vYnAxO1xuICAgICAgICAgICAgY2FzZSBXWTogcmV0dXJuIHRoaXMuX3d5O1xuICAgICAgICAgICAgY2FzZSBXWDogcmV0dXJuIHRoaXMuX3d4O1xuICAgICAgICB9XG5cbiAgICAgICAgdGhyb3cgbmV3IEVycm9yKGB1bm1hcHBlZCBhZGRyZXNzIDB4JHthZGRyLnRvU3RyaW5nKDE2KX1gKTtcbiAgICB9XG5cbiAgICB3cml0ZUJ5dGUgKGFkZHIsIHZhbCkge1xuICAgICAgICBzd2l0Y2ggKGFkZHIpIHtcbiAgICAgICAgICAgIGNhc2UgTENEQzogcmV0dXJuIHRoaXMuX2xjZGMgPSB2YWw7XG4gICAgICAgICAgICBjYXNlIFNDWTogcmV0dXJuIHRoaXMuX3NjeSA9IHZhbDtcbiAgICAgICAgICAgIGNhc2UgU0NYOiByZXR1cm4gdGhpcy5fc2N4ID0gdmFsO1xuICAgICAgICAgICAgY2FzZSBCR1A6XG4gICAgICAgICAgICAgICAgdGhpcy5fYmdwYWwgPSB0aGlzLl9jcmVhdGVQYWxldHRlKHZhbCk7XG4gICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMuX2JncCA9IHZhbDtcbiAgICAgICAgICAgIGNhc2UgT0JQMDpcbiAgICAgICAgICAgICAgICB0aGlzLl9vYmpwYWxbMF0gPSB0aGlzLl9jcmVhdGVQYWxldHRlKHZhbCk7XG4gICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMuX29icDAgPSB2YWw7XG4gICAgICAgICAgICBjYXNlIE9CUDE6XG4gICAgICAgICAgICAgICAgdGhpcy5fb2JqcGFsWzFdID0gdGhpcy5fY3JlYXRlUGFsZXR0ZSh2YWwpO1xuICAgICAgICAgICAgICAgIHJldHVybiB0aGlzLl9vYnAxID0gdmFsO1xuICAgICAgICAgICAgY2FzZSBXWTogcmV0dXJuIHRoaXMuX3d5ID0gdmFsO1xuICAgICAgICAgICAgY2FzZSBXWDogcmV0dXJuIHRoaXMuX3d4ID0gdmFsO1xuICAgICAgICB9XG5cbiAgICAgICAgdGhyb3cgbmV3IEVycm9yKGB1bm1hcHBlZCBhZGRyZXNzIDB4JHthZGRyLnRvU3RyaW5nKDE2KX1gKTtcbiAgICB9XG5cbiAgICBkcmF3TGluZSAobGluZSkge1xuICAgICAgICBjb25zdCBkYXRhID0gdGhpcy5fbGNkYyA+PiA0ICYgMTtcblxuICAgICAgICAvLyBCYWNrZ3JvdW5kXG5cbiAgICAgICAgaWYgKHRoaXMuX2xjZGMgJiAxKSB7XG4gICAgICAgICAgICBjb25zdCBtYXAgPSB0aGlzLl9sY2RjID4+IDMgJiAxO1xuICAgICAgICAgICAgdGhpcy5fZHJhd0JhY2tncm91bmQobGluZSwgdGhpcy5fc2N4LCB0aGlzLl9zY3ksIG1hcCwgZGF0YSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaW5kb3dcblxuICAgICAgICBpZiAodGhpcy5fbGNkYyAmIDB4MjAgJiYgbGluZSA+PSB0aGlzLl93eSkge1xuICAgICAgICAgICAgY29uc3QgbWFwID0gdGhpcy5fbGNkYyA+PiA2ICYgMTtcbiAgICAgICAgICAgIHRoaXMuX2RyYXdXaW5kb3cobGluZSwgdGhpcy5fd3ggLSA3LCB0aGlzLl93eSwgbWFwLCBkYXRhKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNwcml0ZXNcblxuICAgICAgICBpZiAodGhpcy5fbGNkYyAmIDIpIHtcbiAgICAgICAgICAgIHRoaXMuX2RyYXdTcHJpdGVzKGxpbmUpO1xuICAgICAgICB9XG4gICAgfVxuXG4gICAgcmVuZGVyICgpIHtcbiAgICAgICAgcmVuZGVyKCdmcmFtZScpO1xuXG4gICAgICAgIC8vIExDRCBEaXNwbGF5IEVuYWJsZVxuXG4gICAgICAgIGNvbnRyb2woJyVzJywgdGhpcy5fbGNkYy50b1N0cmluZygyKSk7XG5cbiAgICAgICAgaWYgKHRoaXMuX2xjZGMgJiAweDgwKSB7XG4gICAgICAgICAgICB0aGlzLl9jdHgucHV0SW1hZ2VEYXRhKHRoaXMuX2ltYWdlLCAwLCAwKTtcbiAgICAgICAgICAgIHRoaXMuX2N0eC5kcmF3SW1hZ2UodGhpcy5fY2FudmFzLCAwLCAwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuX2N0eC5jbGVhclJlY3QoMCwgMCwgRlJBTUVfV0lEVEgsIEZSQU1FX0hFSUdIVCk7XG4gICAgICAgIH1cblxuICAgICAgICB0aGlzLmVtaXQoJ2ZyYW1lJywgdGhpcy5fY2FudmFzKTtcbiAgICB9XG5cbiAgICBfY3JlYXRlUGFsZXR0ZSAocGFsZXR0ZSkge1xuICAgICAgICByZXR1cm4gW1xuICAgICAgICAgICAgR1JBWV9TSEFERVNbcGFsZXR0ZSAmIDNdLFxuICAgICAgICAgICAgR1JBWV9TSEFERVNbcGFsZXR0ZSA+PiAyICYgM10sXG4gICAgICAgICAgICBHUkFZX1NIQURFU1twYWxldHRlID4+IDQgJiAzXSxcbiAgICAgICAgICAgIEdSQVlfU0hBREVTW3BhbGV0dGUgPj4gNiAmIDNdXG4gICAgICAgIF07XG4gICAgfVxuXG4gICAgX2RyYXdCYWNrZ3JvdW5kIChsaW5lLCBvZmZzZXRYLCBvZmZzZXRZLCBtYXBTZWxlY3QsIGRhdGFTZWxlY3QpIHtcbiAgICAgICAgY29uc3QgbWFwID0gdGhpcy5fdmlkZW8uYmdNYXBbbWFwU2VsZWN0XTtcbiAgICAgICAgY29uc3QgeSA9IG9mZnNldFkgKyBsaW5lO1xuXG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgRlJBTUVfV0lEVEg7IGkrKykge1xuICAgICAgICAgICAgY29uc3QgeCA9IG9mZnNldFggKyBpO1xuXG4gICAgICAgICAgICBjb25zdCBjb2wgPSAoeCAmIDB4ZmYpID4+IDM7XG4gICAgICAgICAgICBjb25zdCByb3cgPSAoeSAmIDB4ZmYpID4+IDM7XG5cbiAgICAgICAgICAgIGNvbnN0IG4gPSBtYXBbcm93ICogMzIgKyBjb2xdO1xuICAgICAgICAgICAgY29uc3QgdGlsZSA9IHRoaXMuX3ZpZGVvLnRpbGVzW2RhdGFTZWxlY3QgPyBuIDogMjU2ICsgbi5zaWduZWQoKV07XG4gICAgICAgICAgICBjb25zdCBzaGFkZSA9IHRoaXMuX2JncGFsW3RpbGVbeSAmIDddW3ggJiA3XV07XG5cbiAgICAgICAgICAgIGxldCBvZmZzZXQgPSAobGluZSAqIEZSQU1FX1dJRFRIICsgaSkgKiA0O1xuXG4gICAgICAgICAgICB0aGlzLl9kYXRhW29mZnNldF0gPSBzaGFkZVswXTtcbiAgICAgICAgICAgIHRoaXMuX2RhdGFbKytvZmZzZXRdID0gc2hhZGVbMV07XG4gICAgICAgICAgICB0aGlzLl9kYXRhWysrb2Zmc2V0XSA9IHNoYWRlWzJdO1xuICAgICAgICAgICAgdGhpcy5fZGF0YVsrK29mZnNldF0gPSAyNTU7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICBfZHJhd1dpbmRvdyAobGluZSwgcG9zWCwgcG9zWSwgbWFwU2VsZWN0LCBkYXRhU2VsZWN0KSB7XG4gICAgICAgIGNvbnN0IG1hcCA9IHRoaXMuX3ZpZGVvLmJnTWFwW21hcFNlbGVjdF07XG4gICAgICAgIGNvbnN0IHkgPSBsaW5lIC0gcG9zWTtcblxuICAgICAgICBmb3IgKGxldCBpID0gcG9zWDsgaSA8IEZSQU1FX1dJRFRIOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHggPSBpIC0gcG9zWDtcblxuICAgICAgICAgICAgY29uc3QgY29sID0geCA+PiAzO1xuICAgICAgICAgICAgY29uc3Qgcm93ID0geSA+PiAzO1xuXG4gICAgICAgICAgICBjb25zdCBuID0gbWFwW3JvdyAqIDMyICsgY29sXTtcbiAgICAgICAgICAgIGNvbnN0IHRpbGUgPSB0aGlzLl92aWRlby50aWxlc1tkYXRhU2VsZWN0ID8gbiA6IDI1NiArIG4uc2lnbmVkKCldO1xuICAgICAgICAgICAgY29uc3Qgc2hhZGUgPSB0aGlzLl9iZ3BhbFt0aWxlW3kgJiA3XVt4ICYgN11dO1xuXG4gICAgICAgICAgICBsZXQgb2Zmc2V0ID0gKGxpbmUgKiBGUkFNRV9XSURUSCArIGkpICogNDtcblxuICAgICAgICAgICAgdGhpcy5fZGF0YVtvZmZzZXRdID0gc2hhZGVbMF07XG4gICAgICAgICAgICB0aGlzLl9kYXRhWysrb2Zmc2V0XSA9IHNoYWRlWzFdO1xuICAgICAgICAgICAgdGhpcy5fZGF0YVsrK29mZnNldF0gPSBzaGFkZVsyXTtcbiAgICAgICAgICAgIHRoaXMuX2RhdGFbKytvZmZzZXRdID0gMjU1O1xuICAgICAgICB9XG4gICAgfVxuXG4gICAgX2RyYXdTcHJpdGVzIChsaW5lKSB7XG4gICAgICAgIGNvbnN0IGhlaWdodCA9IHRoaXMuX2xjZGMgJiA0ID8gMTYgOiA4O1xuICAgICAgICBjb25zdCBzcHJpdGVzID0gdGhpcy5fdmlkZW8uc3ByaXRlc1xuICAgICAgICAgICAgLmZpbHRlcigoc3ByaXRlKSA9PiB7XG4gICAgICAgICAgICAgICAgY29uc3Qgc3kgPSBzcHJpdGVbMF0gLSAxNjtcbiAgICAgICAgICAgICAgICByZXR1cm4gbGluZSA+PSBzeSAmJiBsaW5lIDwgc3kgKyBoZWlnaHQ7XG4gICAgICAgICAgICB9KVxuICAgICAgICAgICAgLmZpbHRlcigoc3ByaXRlKSA9PiAoc3ByaXRlWzFdIC0gOCkgPCBGUkFNRV9XSURUSClcbiAgICAgICAgICAgIC5zbGljZSgwLCBNQVhfU1BSSVRFUyk7XG5cbiAgICAgICAgZm9yIChsZXQgaSA9IHNwcml0ZXMubGVuZ3RoIC0gMTsgaSA+IC0xIDsgaS0tKSB7XG4gICAgICAgICAgICBjb25zdCBzcHJpdGUgPSBzcHJpdGVzW2ldO1xuXG4gICAgICAgICAgICAvLyBBdHRyaWJ1dGVzL0ZsYWdzXG5cbiAgICAgICAgICAgIGNvbnN0IGF0dHJzID0gc3ByaXRlWzNdO1xuXG4gICAgICAgICAgICBjb25zdCBwYWxldHRlID0gdGhpcy5fb2JqcGFsW2F0dHJzID4+IDQgJiAxXTtcbiAgICAgICAgICAgIGNvbnN0IHByaW9yaXR5ID0gYXR0cnMgPj4gNyAmIDE7XG4gICAgICAgICAgICBjb25zdCB5ZmxpcCA9IGF0dHJzID4+IDYgJiAxO1xuICAgICAgICAgICAgY29uc3QgeGZsaXAgPSBhdHRycyA+PiA1ICYgMTtcbiAgICAgICAgICAgIGNvbnN0IHN5ID0gc3ByaXRlWzBdIC0gMTY7XG4gICAgICAgICAgICBjb25zdCBzeCA9IHNwcml0ZVsxXSAtIDg7XG5cbiAgICAgICAgICAgIC8vIFRpbGUvUGF0dGVybiBOdW1iZXJcblxuICAgICAgICAgICAgY29uc3QgbiA9IHRoaXMuX2xjZGMgJiA0ID8gc3ByaXRlWzJdICYgMHhmZSA6IHNwcml0ZVsyXTtcblxuICAgICAgICAgICAgLy8gRHJhd1xuXG4gICAgICAgICAgICBjb25zdCBweSA9IHlmbGlwID8gKGhlaWdodCAtIDEpIC0gKGxpbmUgLSBzeSkgOiBsaW5lIC0gc3k7XG5cbiAgICAgICAgICAgIGZvciAobGV0IHggPSBzeDsgeCA8IHN4ICsgOCAmJiB4IDwgRlJBTUVfV0lEVEg7IHgrKykge1xuICAgICAgICAgICAgICAgIGlmICh4IDwgMCkgY29udGludWU7XG5cbiAgICAgICAgICAgICAgICBjb25zdCBvZmZzZXQgPSAobGluZSAqIEZSQU1FX1dJRFRIICsgeCkgKiA0O1xuXG4gICAgICAgICAgICAgICAgY29uc3QgdGlsZSA9IHRoaXMuX3ZpZGVvLnRpbGVzW24gKyAocHkgPj4gMyAmIDEpXTtcbiAgICAgICAgICAgICAgICBjb25zdCBjb2xvciA9IHRpbGVbcHkgJiA3XVt4ZmxpcCA/IDcgLSAoeCAtIHN4KSA6IHggLSBzeF07XG5cbiAgICAgICAgICAgICAgICAvLyBMb3dlciAyIGJpdHMgaW4gT0JQMSBhbmQgT0JQMiBhcmUgdHJhbnNwYXJlbnRcbiAgICAgICAgICAgICAgICBpZiAoY29sb3IgPT0gMCkgY29udGludWU7XG5cbiAgICAgICAgICAgICAgICAvLyBPQkotdG8tQkcgUHJpb3JpdHlcbiAgICAgICAgICAgICAgICAvLyAtIDA6IE9CSiBBYm92ZSBCR1xuICAgICAgICAgICAgICAgIC8vIC0gMTogT0JKIEJlaGluZCBCRyBjb2xvciAxLTNcblxuICAgICAgICAgICAgICAgIGlmIChwcmlvcml0eSAmJlxuICAgICAgICAgICAgICAgICAgICB0aGlzLl9kYXRhW29mZnNldF0gIT0gdGhpcy5fYmdwYWxbMF1bMF0gJiZcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5fZGF0YVtvZmZzZXQgKyAxXSAhPSB0aGlzLl9iZ3BhbFswXVsxXSAmJlxuICAgICAgICAgICAgICAgICAgICB0aGlzLl9kYXRhW29mZnNldCArIDJdICE9IHRoaXMuX2JncGFsWzBdWzJdKSBjb250aW51ZTtcblxuICAgICAgICAgICAgICAgIGNvbnN0IHNoYWRlID0gcGFsZXR0ZVtjb2xvcl07XG5cbiAgICAgICAgICAgICAgICB0aGlzLl9kYXRhW29mZnNldF0gPSBzaGFkZVswXTtcbiAgICAgICAgICAgICAgICB0aGlzLl9kYXRhW29mZnNldCArIDFdID0gc2hhZGVbMV07XG4gICAgICAgICAgICAgICAgdGhpcy5fZGF0YVtvZmZzZXQgKyAyXSA9IHNoYWRlWzJdO1xuICAgICAgICAgICAgICAgIHRoaXMuX2RhdGFbb2Zmc2V0ICsgM10gPSAyNTU7XG4gICAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgfVxufVxuXG5tb2R1bGUuZXhwb3J0cyA9IEdwdTtcbiIsIid1c2Ugc3RyaWN0JztcblxuY29uc3Qgc3RlcCA9IHJlcXVpcmUoJ2RlYnVnJykoJ2dhbWVib3k6bGNkOnN0ZXAnKTtcbmNvbnN0IHN0YXQgPSByZXF1aXJlKCdkZWJ1ZycpKCdnYW1lYm95OmxjZDpzdGF0Jyk7XG5jb25zdCBTZXJpYWxpemFibGUgPSByZXF1aXJlKCcuLi91dGlsL3NlcmlhbGl6YWJsZScpO1xuY29uc3QgeyBTVEFULCBMWSwgTFlDIH0gPSByZXF1aXJlKCcuLi9yZWdpc3RlcnMnKTtcbmNvbnN0IHsgSU5UXzQwLCBJTlRfNDggfSA9IHJlcXVpcmUoJy4uL2ludGVycnVwdHMnKTtcblxuXG5jbGFzcyBMY2QgZXh0ZW5kcyBTZXJpYWxpemFibGUoeyBleGNsdWRlOiBbJ19tbXUnLCAnX2dwdSddIH0pIHtcbiAgICBjb25zdHJ1Y3RvciAobW11LCBncHUpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5fbW11ID0gbW11O1xuICAgICAgICB0aGlzLl9ncHUgPSBncHU7XG5cbiAgICAgICAgLy8gUmVnaXN0ZXJzXG5cbiAgICAgICAgdGhpcy5fc3RhdCA9IDA7XG4gICAgICAgIHRoaXMuX2x5ID0gMDtcbiAgICAgICAgdGhpcy5fbHljID0gMDtcblxuICAgICAgICAvLyBUaW1lclxuXG4gICAgICAgIHRoaXMuX3QgPSAwO1xuICAgIH1cblxuICAgIGluaXQgKCkge1xuICAgICAgICB0aGlzLl9zdGF0ID0gMDtcbiAgICAgICAgdGhpcy5fbHkgPSAwO1xuICAgICAgICB0aGlzLl9seWMgPSAwO1xuXG4gICAgICAgIHRoaXMuX3QgPSAwO1xuICAgIH1cblxuICAgIHN0ZXAgKGN5Y2xlcykge1xuICAgICAgICBzdGVwKCclZCcsIGN5Y2xlcyk7XG5cbiAgICAgICAgdGhpcy5fdCArPSBjeWNsZXM7XG5cbiAgICAgICAgLyoqXG4gICAgICAgICAqIE1vZGUgRmxhZ1xuICAgICAgICAgKlxuICAgICAgICAgKiBUaGUgdHdvIGxvd2VyIFNUQVQgYml0cyBzaG93IHRoZSBjdXJyZW50IHN0YXR1cyBvZiB0aGUgTENEXG4gICAgICAgICAqIGNvbnRyb2xsZXIuXG4gICAgICAgICAqXG4gICAgICAgICAqIE1vZGUgMDogVGhlIExDRCBjb250cm9sbGVyIGlzIGluIHRoZSBILUJsYW5rIHBlcmlvZCBhbmRcbiAgICAgICAgICogICAgICAgICB0aGUgQ1BVIGNhbiBhY2Nlc3MgYm90aCB0aGUgZGlzcGxheSBSQU0gKDgwMDBoLTlGRkZoKVxuICAgICAgICAgKiAgICAgICAgIGFuZCBPQU0gKEZFMDBoLUZFOUZoKVxuICAgICAgICAgKlxuICAgICAgICAgKiBNb2RlIDE6IFRoZSBMQ0QgY29udG9sbGVyIGlzIGluIHRoZSBWLUJsYW5rIHBlcmlvZCAob3IgdGhlXG4gICAgICAgICAqICAgICAgICAgZGlzcGxheSBpcyBkaXNhYmxlZCkgYW5kIHRoZSBDUFUgY2FuIGFjY2VzcyBib3RoIHRoZVxuICAgICAgICAgKiAgICAgICAgIGRpc3BsYXkgUkFNICg4MDAwaC05RkZGaCkgYW5kIE9BTSAoRkUwMGgtRkU5RmgpXG4gICAgICAgICAqXG4gICAgICAgICAqIE1vZGUgMjogVGhlIExDRCBjb250cm9sbGVyIGlzIHJlYWRpbmcgZnJvbSBPQU0gbWVtb3J5LlxuICAgICAgICAgKiAgICAgICAgIFRoZSBDUFUgPGNhbm5vdD4gYWNjZXNzIE9BTSBtZW1vcnkgKEZFMDBoLUZFOUZoKVxuICAgICAgICAgKiAgICAgICAgIGR1cmluZyB0aGlzIHBlcmlvZC5cbiAgICAgICAgICpcbiAgICAgICAgICogTW9kZSAzOiBUaGUgTENEIGNvbnRyb2xsZXIgaXMgcmVhZGluZyBmcm9tIGJvdGggT0FNIGFuZCBWUkFNLFxuICAgICAgICAgKiAgICAgICAgIFRoZSBDUFUgPGNhbm5vdD4gYWNjZXNzIE9BTSBhbmQgVlJBTSBkdXJpbmcgdGhpcyBwZXJpb2QuXG4gICAgICAgICAqICAgICAgICAgQ0dCIE1vZGU6IENhbm5vdCBhY2Nlc3MgUGFsZXR0ZSBEYXRhIChGRjY5LEZGNkIpIGVpdGhlci5cbiAgICAgICAgICpcbiAgICAgICAgICogVGhlIGZvbGxvd2luZyBhcmUgdHlwaWNhbCB3aGVuIHRoZSBkaXNwbGF5IGlzIGVuYWJsZWQ6XG4gICAgICAgICAqIE1vZGUgMiAgMl9fX19fMl9fX19fMl9fX19fMl9fX19fMl9fX19fMl9fX19fX19fX19fX19fX19fX18yX19fX1xuICAgICAgICAgKiBNb2RlIDMgIF8zM19fX18zM19fX18zM19fX18zM19fX18zM19fX18zM19fX19fX19fX19fX19fX19fXzNfX19cbiAgICAgICAgICogTW9kZSAwICBfX18wMDBfX18wMDBfX18wMDBfX18wMDBfX18wMDBfX18wMDBfX19fX19fX19fX19fX19fMDAwXG4gICAgICAgICAqIE1vZGUgMSAgX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fX19fMTExMTExMTExMTExMTFfX19fX1xuICAgICAgICAgKlxuICAgICAgICAgKiBUaGUgTW9kZSBGbGFnIGdvZXMgdGhyb3VnaCB0aGUgdmFsdWVzIDAsIDIsIGFuZCAzIGF0IGEgY3ljbGUgb2ZcbiAgICAgICAgICogYWJvdXQgMTA5dVMuIDAgaXMgcHJlc2VudCBhYm91dCA0OC42dVMsIDIgYWJvdXQgMTl1UywgYW5kIDMgYWJvdXRcbiAgICAgICAgICogNDF1Uy4gVGhpcyBpcyBpbnRlcnJ1cHRlZCBldmVyeSAxNi42bXMgYnkgdGhlIFZCbGFuayAoMSkuIFRoZSBtb2RlXG4gICAgICAgICAqIGZsYWcgc3RheXMgc2V0IGF0IDEgZm9yIGFib3V0IDEuMDggbXMuXG4gICAgICAgICAqXG4gICAgICAgICAqIE1vZGUgMCBpcyBwcmVzZW50IGJldHdlZW4gMjAxLTIwNyBjbGtzLCAyIGFib3V0IDc3LTgzIGNsa3MsIGFuZCAzXG4gICAgICAgICAqIGFib3V0IDE2OS0xNzUgY2xrcy4gQSBjb21wbGV0ZSBjeWNsZSB0aHJvdWdoIHRoZXNlIHN0YXRlcyB0YWtlcyA0NTZcbiAgICAgICAgICogY2xrcy4gVkJsYW5rIGxhc3RzIDQ1NjAgY2xrcy4gQSBjb21wbGV0ZSBzY3JlZW4gcmVmcmVzaCBvY2N1cnMgZXZlcnlcbiAgICAgICAgICogNzAyMjQgY2xrcy4pXG4gICAgICAgICAqL1xuXG4gICAgICAgIGNvbnN0IG1vZGUgPSB0aGlzLl9zdGF0ICYgMztcblxuICAgICAgICBzd2l0Y2ggKG1vZGUpIHtcbiAgICAgICAgICAgIGNhc2UgMjpcbiAgICAgICAgICAgICAgICBpZiAodGhpcy5fdCA+PSA4MCkge1xuICAgICAgICAgICAgICAgICAgICB0aGlzLl90IC09IDgwO1xuICAgICAgICAgICAgICAgICAgICB0aGlzLl9jaGFuZ2VNb2RlKDMpO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgICAgIGNhc2UgMzpcbiAgICAgICAgICAgICAgICBpZiAodGhpcy5fdCA+PSAxNzIpIHtcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5fdCAtPSAxNzI7XG4gICAgICAgICAgICAgICAgICAgIHRoaXMuX2NoYW5nZU1vZGUoMCk7XG4gICAgICAgICAgICAgICAgICAgIHRoaXMuX2dwdS5kcmF3TGluZSh0aGlzLl9seSk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgY2FzZSAwOlxuICAgICAgICAgICAgICAgIGlmICh0aGlzLl90ID49IDIwNCkge1xuICAgICAgICAgICAgICAgICAgICB0aGlzLl90IC09IDIwNDtcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5fbHkrKztcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5fY2hlY2tDb2luY2lkZW5jZSgpO1xuXG4gICAgICAgICAgICAgICAgICAgIGlmICh0aGlzLl9seSA9PSAxNDQpIHtcbiAgICAgICAgICAgICAgICAgICAgICAgIHRoaXMuX2NoYW5nZU1vZGUoMSk7XG4gICAgICAgICAgICAgICAgICAgICAgICB0aGlzLl9tbXUuaWYgfD0gSU5UXzQwO1xuICAgICAgICAgICAgICAgICAgICAgICAgdGhpcy5fZ3B1LnJlbmRlcigpO1xuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgIGVsc2UgdGhpcy5fY2hhbmdlTW9kZSgyKTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgICBjYXNlIDE6XG4gICAgICAgICAgICAgICAgaWYgKHRoaXMuX3QgPj0gNDU2KSB7XG4gICAgICAgICAgICAgICAgICAgIHRoaXMuX3QgLT0gNDU2O1xuICAgICAgICAgICAgICAgICAgICB0aGlzLl9seSsrO1xuXG4gICAgICAgICAgICAgICAgICAgIGlmICh0aGlzLl9seSA+IDE1Mykge1xuICAgICAgICAgICAgICAgICAgICAgICAgdGhpcy5fbHkgPSAwO1xuICAgICAgICAgICAgICAgICAgICAgICAgdGhpcy5fY2hhbmdlTW9kZSgyKTtcbiAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgICB0aGlzLl9jaGVja0NvaW5jaWRlbmNlKCk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG5cbiAgICAgICAgc3RhdCgnbW9kZT0lZDsgbHk9JWQnLCB0aGlzLl9zdGF0ICYgMywgdGhpcy5fbHkpO1xuICAgIH1cblxuICAgIHJlYWRCeXRlIChhZGRyKSB7XG4gICAgICAgIHN3aXRjaCAoYWRkcikge1xuICAgICAgICAgICAgY2FzZSBTVEFUOiByZXR1cm4gdGhpcy5fc3RhdDtcbiAgICAgICAgICAgIGNhc2UgTFk6IHJldHVybiB0aGlzLl9seTtcbiAgICAgICAgICAgIGNhc2UgTFlDOiByZXR1cm4gdGhpcy5fbHljO1xuICAgICAgICB9XG5cbiAgICAgICAgdGhyb3cgbmV3IEVycm9yKGB1bm1hcHBlZCBhZGRyZXNzIDB4JHthZGRyLnRvU3RyaW5nKDE2KX1gKTtcbiAgICB9XG5cbiAgICB3cml0ZUJ5dGUgKGFkZHIsIHZhbCkge1xuICAgICAgICBzd2l0Y2ggKGFkZHIpIHtcbiAgICAgICAgICAgIGNhc2UgU1RBVDogcmV0dXJuIHRoaXMuX3N0YXQgPSB0aGlzLl9zdGF0ICYgfjB4NzggfCAodmFsICYgMHhmOCk7XG4gICAgICAgICAgICBjYXNlIExZOiByZXR1cm4gdGhpcy5fbHkgPSAwO1xuICAgICAgICAgICAgY2FzZSBMWUM6IHJldHVybiB0aGlzLl9seWMgPSB2YWw7XG4gICAgICAgIH1cblxuICAgICAgICB0aHJvdyBuZXcgRXJyb3IoYHVubWFwcGVkIGFkZHJlc3MgMHgke2FkZHIudG9TdHJpbmcoMTYpfWApO1xuICAgIH1cblxuICAgIF9jaGFuZ2VNb2RlIChtb2RlKSB7XG4gICAgICAgIGxldCBpbnRmID0gZmFsc2U7XG5cbiAgICAgICAgc3dpdGNoIChtb2RlKSB7XG4gICAgICAgICAgICBjYXNlIDA6IGlmICh0aGlzLl9zdGF0ICYgOCkgaW50ZiA9IHRydWU7IGJyZWFrO1xuICAgICAgICAgICAgY2FzZSAxOiBpZiAodGhpcy5fc3RhdCAmIDB4MTApIGludGYgPSB0cnVlOyBicmVhaztcbiAgICAgICAgICAgIGNhc2UgMjogaWYgKHRoaXMuX3N0YXQgJiAweDIwKSBpbnRmID0gdHJ1ZTsgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGludGYpIHRoaXMuX21tdS5pZiB8PSBJTlRfNDg7XG5cbiAgICAgICAgdGhpcy5fc3RhdCA9IHRoaXMuX3N0YXQgJiB+MyB8IG1vZGU7XG4gICAgfVxuXG4gICAgX2NoZWNrQ29pbmNpZGVuY2UgKCkge1xuICAgICAgICBpZiAodGhpcy5fbHljID09IHRoaXMuX2x5KSB7XG4gICAgICAgICAgICB0aGlzLl9zdGF0IHw9IDEgPDwgMjtcbiAgICAgICAgICAgIGlmICh0aGlzLl9zdGF0ICYgMHg0MCkgdGhpcy5fbW11LmlmIHw9IElOVF80ODtcbiAgICAgICAgfVxuICAgICAgICBlbHNlIHRoaXMuX3N0YXQgJj0gfigxIDw8IDIpO1xuICAgIH1cbn1cblxubW9kdWxlLmV4cG9ydHMgPSBMY2Q7XG4iLCIndXNlIHN0cmljdCc7XG5cbmNvbnN0IGRtYSA9IHJlcXVpcmUoJ2RlYnVnJykoJ2dhbWVib3k6dmlkZW86ZG1hJyk7XG5jb25zdCBTZXJpYWxpemFibGUgPSByZXF1aXJlKCcuLi91dGlsL3NlcmlhbGl6YWJsZScpO1xuXG5cbmNsYXNzIFZpZGVvIGV4dGVuZHMgU2VyaWFsaXphYmxlKCkge1xuICAgIGNvbnN0cnVjdG9yICgpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5fcmFtID0gbmV3IFVpbnQ4QXJyYXkoMHgyMDAwKTtcbiAgICAgICAgdGhpcy5fb2FtID0gbmV3IFVpbnQ4QXJyYXkoMHhhMCk7XG5cbiAgICAgICAgdGhpcy5iZ01hcCA9IFtuZXcgQXJyYXkoMHg0MDApLmZpbGwoMCksIG5ldyBBcnJheSgweDQwMCkuZmlsbCgwKV07XG4gICAgICAgIHRoaXMudGlsZXMgPSB0aGlzLl9pbml0VGlsZXMoMzIgKiAzMik7XG4gICAgICAgIHRoaXMuc3ByaXRlcyA9IHRoaXMuX2luaXRTcHJpdGVzKDQwKTtcbiAgICB9XG5cbiAgICBmcm9tSlNPTiAob2JqKSB7XG4gICAgICAgIHN1cGVyLmZyb21KU09OKG9iaik7XG5cbiAgICAgICAgdGhpcy5fcmFtID0gbmV3IFVpbnQ4QXJyYXkob2JqLl9yYW0pO1xuICAgICAgICB0aGlzLl9vYW0gPSBuZXcgVWludDhBcnJheShvYmouX29hbSk7XG5cbiAgICAgICAgdGhpcy5fcmFtLmZvckVhY2goKHYsIGkpID0+IHRoaXMud3JpdGVCeXRlKDB4ODAwMCArIGksIHYpKTtcbiAgICAgICAgdGhpcy5fb2FtLmZvckVhY2goKHYsIGkpID0+IHRoaXMud3JpdGVCeXRlKDB4ZmUwMCArIGksIHYpKTtcbiAgICB9XG5cbiAgICB0cmFuc2ZlciAobW11LCB2YWwpIHtcbiAgICAgICAgY29uc3Qgc3RhcnQgPSAodmFsICYgMHhmZikgPDwgODtcblxuICAgICAgICBkbWEoJ3RyYW5zZmVyIGZyb20gMHglcycsIHN0YXJ0LnRvU3RyaW5nKDE2KSk7XG5cbiAgICAgICAgZm9yIChsZXQgYWRkciA9IHN0YXJ0OyBhZGRyIDwgc3RhcnQgKyAweGEwOyBhZGRyKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGRhdGEgPSBtbXUucmVhZEJ5dGUoYWRkcik7XG4gICAgICAgICAgICBjb25zdCBwb3MgPSBhZGRyICYgMHhmZjtcblxuICAgICAgICAgICAgZG1hKCdjb3B5ICQlcyA9IDB4JXMnLCBhZGRyLnRvU3RyaW5nKDE2KSwgZGF0YS50b1N0cmluZygxNikpO1xuXG4gICAgICAgICAgICB0aGlzLnNwcml0ZXNbcG9zID4+IDJdW3BvcyAmIDNdID0gZGF0YTtcbiAgICAgICAgICAgIHRoaXMuX29hbVtwb3NdID0gZGF0YTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIHJlYWRCeXRlIChhZGRyKSB7XG4gICAgICAgIHN3aXRjaCAoYWRkciA+PiAxMikge1xuICAgICAgICAgICAgY2FzZSAweDg6IGNhc2UgMHg5OlxuICAgICAgICAgICAgICAgIHJldHVybiB0aGlzLl9yYW1bYWRkciAmIDB4MWZmZl07XG4gICAgICAgICAgICBjYXNlIDB4ZjpcbiAgICAgICAgICAgICAgICBpZiAoYWRkciA+IDB4ZmU5ZikgYnJlYWs7XG4gICAgICAgICAgICAgICAgaWYgKGFkZHIgPiAweGZkZmYpIHJldHVybiB0aGlzLl9vYW1bYWRkciAmIDB4ZmZdO1xuICAgICAgICB9XG5cbiAgICAgICAgdGhyb3cgbmV3IEVycm9yKGB1bm1hcHBlZCBhZGRyZXNzIDB4JHthZGRyLnRvU3RyaW5nKDE2KX1gKTtcbiAgICB9XG5cbiAgICB3cml0ZUJ5dGUgKGFkZHIsIHZhbCkge1xuICAgICAgICBzd2l0Y2ggKGFkZHIgPj4gMTIpIHtcbiAgICAgICAgICAgIGNhc2UgMHg4OiBjYXNlIDB4OTpcbiAgICAgICAgICAgICAgICBpZiAoYWRkciA+IDB4OTdmZikge1xuICAgICAgICAgICAgICAgICAgICB0aGlzLmJnTWFwW2FkZHIgPj4gMTAgJiAxXVthZGRyICYgMHgzZmZdID0gdmFsO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgcG9zID0gYWRkciAmIDB4MWZmZjtcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgcmVzID0gdGhpcy5fc3VtQnl0ZXModGhpcy5fcmFtW3BvcyAtIDFdLCB2YWwpO1xuICAgICAgICAgICAgICAgICAgICB0aGlzLnRpbGVzW3BvcyA+PiA0XVtwb3MgPj4gMSAmIDddID0gcmVzO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICByZXR1cm4gdGhpcy5fcmFtW2FkZHIgJiAweDFmZmZdID0gdmFsO1xuICAgICAgICAgICAgY2FzZSAweGY6XG4gICAgICAgICAgICAgICAgaWYgKGFkZHIgPiAweGZlOWYpIGJyZWFrO1xuICAgICAgICAgICAgICAgIGlmIChhZGRyID4gMHhmZGZmKSB7XG4gICAgICAgICAgICAgICAgICAgIGNvbnN0IHBvcyA9IGFkZHIgJiAweGZmO1xuICAgICAgICAgICAgICAgICAgICB0aGlzLnNwcml0ZXNbcG9zID4+IDJdW3BvcyAmIDNdID0gdmFsO1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gdGhpcy5fb2FtW3Bvc10gPSB2YWw7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgdGhyb3cgbmV3IEVycm9yKGB1bm1hcHBlZCBhZGRyZXNzIDB4JHthZGRyLnRvU3RyaW5nKDE2KX1gKTtcbiAgICB9XG5cbiAgICBfaW5pdFRpbGVzIChsZW5ndGgpIHtcbiAgICAgICAgY29uc3QgdGlsZXMgPSBbXTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykgdGlsZXNbaV0gPSBbXG4gICAgICAgICAgICBbMCwgMCwgMCwgMCwgMCwgMCwgMCwgMF0sXG4gICAgICAgICAgICBbMCwgMCwgMCwgMCwgMCwgMCwgMCwgMF0sXG4gICAgICAgICAgICBbMCwgMCwgMCwgMCwgMCwgMCwgMCwgMF0sXG4gICAgICAgICAgICBbMCwgMCwgMCwgMCwgMCwgMCwgMCwgMF0sXG4gICAgICAgICAgICBbMCwgMCwgMCwgMCwgMCwgMCwgMCwgMF0sXG4gICAgICAgICAgICBbMCwgMCwgMCwgMCwgMCwgMCwgMCwgMF0sXG4gICAgICAgICAgICBbMCwgMCwgMCwgMCwgMCwgMCwgMCwgMF0sXG4gICAgICAgICAgICBbMCwgMCwgMCwgMCwgMCwgMCwgMCwgMF1cbiAgICAgICAgXVxuXG4gICAgICAgIHJldHVybiB0aWxlcztcbiAgICB9XG5cbiAgICBfaW5pdFNwcml0ZXMgKGxlbmd0aCkge1xuICAgICAgICBjb25zdCBzcHJpdGVzID0gW107XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHNwcml0ZXNbaV0gPSBbMCwgMCwgMCwgMF07XG4gICAgICAgIHJldHVybiBzcHJpdGVzO1xuICAgIH1cblxuICAgIF9zdW1CeXRlcyAoeCwgeSkge1xuICAgICAgICBjb25zdCBsaW5lID0gW107XG4gICAgICAgIGZvciAobGV0IGIgPSA3OyBiID4gLTE7IGItLSkge1xuICAgICAgICAgICAgY29uc3QgdmFsID0gKHggPj4gYiAmIDEpIHwgKHkgPj4gYiAmIDEpIDw8IDE7XG4gICAgICAgICAgICBsaW5lWzcgLSBiXSA9IHZhbDtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBsaW5lO1xuICAgIH1cbn1cblxubW9kdWxlLmV4cG9ydHMgPSBWaWRlbztcbiIsIid1c2Ugc3RyaWN0JztcblxuLyoqXG4gKiBJTlQgNDAgLSBWLUJsYW5rIEludGVycnVwdFxuICpcbiAqIFRoZSBWLUJsYW5rIGludGVycnVwdCBvY2N1cnMgY2EuIDU5LjcgdGltZXMgYSBzZWNvbmQgb24gYSByZWd1bGFyIEdCIGFuZCBjYS5cbiAqIDYxLjEgdGltZXMgYSBzZWNvbmQgb24gYSBTdXBlciBHQiAoU0dCKS4gVGhpcyBpbnRlcnJ1cHQgb2NjdXJzIGF0IHRoZVxuICogYmVnaW5uaW5nIG9mIHRoZSBWLUJsYW5rIHBlcmlvZCAoTFk9MTQ0KS5cbiAqIER1cmluZyB0aGlzIHBlcmlvZCB2aWRlbyBoYXJkd2FyZSBpcyBub3QgdXNpbmcgdmlkZW8gcmFtIHNvIGl0IG1heSBiZSBmcmVlbHlcbiAqIGFjY2Vzc2VkLiBUaGlzIHBlcmlvZCBsYXN0cyBhcHByb3hpbWF0ZWx5IDEuMSBtaWxsaXNlY29uZHMuXG4gKi9cbmV4cG9ydHMuSU5UXzQwID0gMTtcblxuLyoqXG4gKiBJTlQgNDggLSBMQ0RDIFN0YXR1cyBJbnRlcnJ1cHRcbiAqXG4gKiBUaGVyZSBhcmUgdmFyaW91cyByZWFzb25zIGZvciB0aGlzIGludGVycnVwdCB0byBvY2N1ciBhcyBkZXNjcmliZWQgYnkgdGhlXG4gKiBTVEFUIHJlZ2lzdGVyICgkRkY0MCkuIE9uZSB2ZXJ5IHBvcHVsYXIgcmVhc29uIGlzIHRvIGluZGljYXRlIHRvIHRoZSB1c2VyXG4gKiB3aGVuIHRoZSB2aWRlbyBoYXJkd2FyZSBpcyBhYm91dCB0byByZWRyYXcgYSBnaXZlbiBMQ0QgbGluZS4gVGhpcyBjYW4gYmVcbiAqIHVzZWZ1bCBmb3IgZHluYW1pY2FsbHkgY29udHJvbGxpbmcgdGhlIFNDWC9TQ1kgcmVnaXN0ZXJzICgkRkY0My8kRkY0MikgdG9cbiAqIHBlcmZvcm0gc3BlY2lhbCB2aWRlbyBlZmZlY3RzLlxuICovXG5leHBvcnRzLklOVF80OCA9IDEgPDwgMTtcblxuLyoqXG4gKiBJTlQgNTAgLSBUaW1lciBJbnRlcnJ1cHRcbiAqXG4gKiBFYWNoIHRpbWUgd2hlbiB0aGUgdGltZXIgb3ZlcmZsb3dzIChpZS4gd2hlbiBUSU1BIGdldHMgYmlnZ2VyIHRoYW4gRkZoKSwgdGhlblxuICogYW4gaW50ZXJydXB0IGlzIHJlcXVlc3RlZCBieSBzZXR0aW5nIEJpdCAyIGluIHRoZSBJRiBSZWdpc3RlciAoRkYwRikuIFdoZW5cbiAqIHRoYXQgaW50ZXJydXB0IGlzIGVuYWJsZWQsIHRoZW4gdGhlIENQVSB3aWxsIGV4ZWN1dGUgaXQgYnkgY2FsbGluZyB0aGUgdGltZXJcbiAqIGludGVycnVwdCB2ZWN0b3IgYXQgMDA1MGguXG4gKi9cbmV4cG9ydHMuSU5UXzUwID0gMSA8PCAyO1xuXG4vKipcbiAqIElOVCA1OCAtIFNlcmlhbCBJbnRlcnJ1cHRcbiAqXG4gKiBXaGVuIHRoZSB0cmFuc2ZlciBoYXMgY29tcGxldGVkIChpZS4gYWZ0ZXIgc2VuZGluZy9yZWNlaXZpbmcgOCBiaXRzLCBpZiBhbnkpXG4gKiB0aGVuIGFuIGludGVycnVwdCBpcyByZXF1ZXN0ZWQgYnkgc2V0dGluZyBCaXQgMyBvZiB0aGUgSUYgUmVnaXN0ZXIgKEZGMEYpLlxuICogV2hlbiB0aGF0IGludGVycnVwdCBpcyBlbmFibGVkLCB0aGVuIHRoZSBTZXJpYWwgSW50ZXJydXB0IHZlY3RvciBhdCAwMDU4IGlzXG4gKiBjYWxsZWQuXG4gKi9cbmV4cG9ydHMuSU5UXzU4ID0gMSA8PCAzO1xuXG4vKipcbiAqIElOVCA2MCAtIEpveXBhZCBJbnRlcnJ1cHRcbiAqXG4gKiBKb3lwYWQgaW50ZXJydXB0IGlzIHJlcXVlc3RlZCB3aGVuIGFueSBvZiB0aGUgYWJvdmUgSW5wdXQgbGluZXMgY2hhbmdlcyBmcm9tXG4gKiBIaWdoIHRvIExvdy4gR2VuZXJhbGx5IHRoaXMgc2hvdWxkIGhhcHBlbiB3aGVuIGEga2V5IGJlY29tZXMgcHJlc3NlZFxuICogKHByb3ZpZGVkIHRoYXQgdGhlIGJ1dHRvbi9kaXJlY3Rpb24ga2V5IGlzIGVuYWJsZWQgYnkgYWJvdmUgQml0NC81KSwgaG93ZXZlcixcbiAqIGJlY2F1c2Ugb2Ygc3dpdGNoIGJvdW5jZSwgb25lIG9yIG1vcmUgSGlnaCB0byBMb3cgdHJhbnNpdGlvbnMgYXJlIHVzdWFsbHlcbiAqIHByb2R1Y2VkIGJvdGggd2hlbiBwcmVzc2luZyBvciByZWxlYXNpbmcgYSBrZXkuXG4gKi9cbmV4cG9ydHMuSU5UXzYwID0gMSA8PCA0O1xuIiwiJ3VzZSBzdHJpY3QnO1xuXG5jb25zdCBkZWJ1ZyA9IHJlcXVpcmUoJ2RlYnVnJykoJ2dhbWVib3k6am95cGFkJyk7XG5jb25zdCB7IEpPWVAgfSA9IHJlcXVpcmUoJy4vcmVnaXN0ZXJzJyk7XG5jb25zdCB7IElOVF82MCB9ID0gcmVxdWlyZSgnLi9pbnRlcnJ1cHRzJyk7XG5cblxuY2xhc3MgSm95cGFkIHtcbiAgICBjb25zdHJ1Y3RvciAobW11KSB7XG4gICAgICAgIHRoaXMuX21tdSA9IG1tdTtcbiAgICAgICAgdGhpcy5fa2V5cyA9IHt9O1xuXG4gICAgICAgIC8vIFJlZ2lzdGVyc1xuXG4gICAgICAgIHRoaXMuX3NlbGVjdCA9IDA7XG4gICAgICAgIHRoaXMuX2pveXAgPSBbMHhmLCAweGZdO1xuICAgIH1cblxuICAgIGtleURvd24gKGNvZGUpIHtcbiAgICAgICAgZGVidWcoJ2tleWRvd24gJWQnLCBjb2RlKTtcblxuICAgICAgICB0aGlzLl9rZXlzW2NvZGVdID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5fdXBkYXRlKCk7XG4gICAgfVxuXG4gICAga2V5VXAgKGNvZGUpIHtcbiAgICAgICAgZGVidWcoJ2tleXVwICVkJywgY29kZSk7XG5cbiAgICAgICAgdGhpcy5fa2V5c1tjb2RlXSA9IGZhbHNlO1xuICAgICAgICB0aGlzLl91cGRhdGUoKTtcbiAgICB9XG5cbiAgICByZWFkQnl0ZSAoYWRkcikge1xuICAgICAgICBpZiAoYWRkciA9PSBKT1lQKSB7XG4gICAgICAgICAgICByZXR1cm4gdGhpcy5fam95cFt0aGlzLl9zZWxlY3RdO1xuICAgICAgICB9XG5cbiAgICAgICAgdGhyb3cgbmV3IEVycm9yKGB1bm1hcHBlZCBhZGRyZXNzIDB4JHthZGRyLnRvU3RyaW5nKDE2KX1gKTtcbiAgICB9XG5cbiAgICB3cml0ZUJ5dGUgKGFkZHIsIHZhbCkge1xuICAgICAgICBpZiAoYWRkciA9PSBKT1lQKSB7XG4gICAgICAgICAgICBzd2l0Y2ggKHZhbCAmIDB4MzApIHtcbiAgICAgICAgICAgICAgICBjYXNlIDB4MTA6IHRoaXMuX3NlbGVjdCA9IDA7IGJyZWFrOyAvLyBidXR0b24ga2V5c1xuICAgICAgICAgICAgICAgIGNhc2UgMHgyMDogdGhpcy5fc2VsZWN0ID0gMTsgYnJlYWs7IC8vIGRpcmVjdGlvbiBrZXlzXG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByZXR1cm4gdGhpcy5fam95cFt0aGlzLl9zZWxlY3RdO1xuICAgICAgICB9XG5cbiAgICAgICAgdGhyb3cgbmV3IEVycm9yKGB1bm1hcHBlZCBhZGRyZXNzIDB4JHthZGRyLnRvU3RyaW5nKDE2KX1gKTtcbiAgICB9XG5cbiAgICBfdXBkYXRlICgpIHtcbiAgICAgICAgdGhpcy5fam95cCA9IFsweGYsIDB4Zl07XG5cbiAgICAgICAgaWYgKHRoaXMuX2tleXNbNDBdKSB0aGlzLl9qb3lwWzFdICY9IH44OyAvLyBkb3duXG4gICAgICAgIGlmICh0aGlzLl9rZXlzWzEzXSkgdGhpcy5fam95cFswXSAmPSB+ODsgLy8gc3RhcnRcbiAgICAgICAgaWYgKHRoaXMuX2tleXNbMzhdKSB0aGlzLl9qb3lwWzFdICY9IH40OyAvLyB1cFxuICAgICAgICBpZiAodGhpcy5fa2V5c1sxNl0pIHRoaXMuX2pveXBbMF0gJj0gfjQ7IC8vIHNlbGVjdFxuICAgICAgICBpZiAodGhpcy5fa2V5c1szN10pIHRoaXMuX2pveXBbMV0gJj0gfjI7IC8vIGxlZnRcbiAgICAgICAgaWYgKHRoaXMuX2tleXNbOTBdKSB0aGlzLl9qb3lwWzBdICY9IH4yOyAvLyBhXG4gICAgICAgIGlmICh0aGlzLl9rZXlzWzM5XSkgdGhpcy5fam95cFsxXSAmPSB+MTsgLy8gcmlnaHRcbiAgICAgICAgaWYgKHRoaXMuX2tleXNbODhdKSB0aGlzLl9qb3lwWzBdICY9IH4xOyAvLyBiXG5cbiAgICAgICAgdGhpcy5fbW11LmlmIHw9IElOVF82MDtcbiAgICB9XG59XG5cbm1vZHVsZS5leHBvcnRzID0gSm95cGFkO1xuIiwiJ3VzZSBzdHJpY3QnO1xuXG5jb25zdCByZWFkID0gcmVxdWlyZSgnZGVidWcnKSgnZ2FtZWJveTptbXU6cmVhZCcpO1xuY29uc3Qgd3JpdGUgPSByZXF1aXJlKCdkZWJ1ZycpKCdnYW1lYm95Om1tdTp3cml0ZScpO1xuY29uc3QgU2VyaWFsaXphYmxlID0gcmVxdWlyZSgnLi91dGlsL3NlcmlhbGl6YWJsZScpO1xuY29uc3QgeyBJRiwgSUUgfSA9IHJlcXVpcmUoJy4vcmVnaXN0ZXJzJyk7XG5cbi8qKlxuICogR2FtZUJveSBNZW1vcnkgQXJlYXNcbiAqXG4gKiAkRkZGRiAgICAgICAgSW50ZXJydXB0IEVuYWJsZSBGbGFnXG4gKiAkRkY4MC0kRkZGRSAgWmVybyBQYWdlIC0gMTI3IGJ5dGVzXG4gKiAkRkYwMC0kRkY3RiAgSGFyZHdhcmUgSS9PIFJlZ2lzdGVyc1xuICogJEZFQTAtJEZFRkYgIFVudXNhYmxlIE1lbW9yeVxuICogJEZFMDAtJEZFOUYgIE9BTSAtIE9iamVjdCBBdHRyaWJ1dGUgTWVtb3J5XG4gKiAkRTAwMC0kRkRGRiAgRWNobyBSQU0gLSBSZXNlcnZlZCwgRG8gTm90IFVzZVxuICogJEQwMDAtJERGRkYgIEludGVybmFsIFJBTSAtIEJhbmsgMS03IChzd2l0Y2hhYmxlIC0gQ0dCIG9ubHkpXG4gKiAkQzAwMC0kQ0ZGRiAgSW50ZXJuYWwgUkFNIC0gQmFuayAwIChmaXhlZClcbiAqICRBMDAwLSRCRkZGICBDYXJ0cmlkZ2UgUkFNIChJZiBBdmFpbGFibGUpXG4gKiAkOUMwMC0kOUZGRiAgQkcgTWFwIERhdGEgMlxuICogJDk4MDAtJDlCRkYgIEJHIE1hcCBEYXRhIDFcbiAqICQ4MDAwLSQ5N0ZGICBDaGFyYWN0ZXIgUkFNXG4gKiAkNDAwMC0kN0ZGRiAgQ2FydHJpZGdlIFJPTSAtIFN3aXRjaGFibGUgQmFua3MgMS14eFxuICogJDAxNTAtJDNGRkYgIENhcnRyaWRnZSBST00gLSBCYW5rIDAgKGZpeGVkKVxuICogJDAxMDAtJDAxNEYgIENhcnRyaWRnZSBIZWFkZXIgQXJlYVxuICogJDAwMDAtJDAwRkYgIFJlc3RhcnQgYW5kIEludGVycnVwdCBWZWN0b3JzXG4gKi9cblxuY29uc3QgZXhjbHVkZSA9IFtcbiAgICAndmlkZW8nLFxuICAgICd0aW1lcicsXG4gICAgJ2xjZCcsXG4gICAgJ2dwdScsXG4gICAgJ2pveXBhZCdcbl07XG5cbmNsYXNzIE1tdSBleHRlbmRzIFNlcmlhbGl6YWJsZSh7IGV4Y2x1ZGUgfSkge1xuICAgIGNvbnN0cnVjdG9yIChiaW9zID0gW10pIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5fYmlvcyA9IG5ldyBVaW50OEFycmF5KGJpb3MpO1xuICAgICAgICB0aGlzLl9iaW9zRGlzYWJsZWQgPSB0aGlzLl9iaW9zLmxlbmd0aCA9PSAwO1xuXG4gICAgICAgIC8vIE1hcHBpbmdzXG5cbiAgICAgICAgdGhpcy52aWRlbyA9IG51bGw7XG4gICAgICAgIHRoaXMudGltZXIgPSBudWxsO1xuICAgICAgICB0aGlzLmxjZCA9IG51bGw7XG4gICAgICAgIHRoaXMuZ3B1ID0gbnVsbDtcbiAgICAgICAgdGhpcy5qb3lwYWQgPSBudWxsO1xuXG4gICAgICAgIC8vIE1lbW9yeSBNYXBcblxuICAgICAgICB0aGlzLl93cmFtID0gbmV3IFVpbnQ4QXJyYXkoMHgyMDAwKTtcbiAgICAgICAgdGhpcy5faW8gPSBuZXcgVWludDhBcnJheSgweDgwKTtcbiAgICAgICAgdGhpcy5fenJhbSA9IG5ldyBVaW50OEFycmF5KDB4N2YpO1xuICAgICAgICB0aGlzLmNhcnQgPSBudWxsO1xuXG4gICAgICAgIHRoaXMuaWYgPSAwXG4gICAgICAgIHRoaXMuaWUgPSAwO1xuICAgIH1cblxuICAgIGluaXQgKCkge1xuICAgICAgICB0aGlzLl9iaW9zRGlzYWJsZWQgPSB0aGlzLl9iaW9zLmxlbmd0aCA9PSAwO1xuXG4gICAgICAgIHRoaXMuaWYgPSAwXG4gICAgICAgIHRoaXMuaWUgPSAwO1xuICAgIH1cblxuICAgIGZyb21KU09OIChvYmopIHtcbiAgICAgICAgc3VwZXIuZnJvbUpTT04ob2JqKTtcblxuICAgICAgICB0aGlzLl9iaW9zID0gbmV3IFVpbnQ4QXJyYXkob2JqLl9iaW9zKTtcbiAgICAgICAgdGhpcy5fd3JhbSA9IG5ldyBVaW50OEFycmF5KG9iai5fd3JhbSk7XG4gICAgICAgIHRoaXMuX2lvID0gbmV3IFVpbnQ4QXJyYXkob2JqLl9pbyk7XG4gICAgICAgIHRoaXMuX3pyYW0gPSBuZXcgVWludDhBcnJheShvYmouX3pyYW0pO1xuICAgIH1cblxuICAgIGxvYWRDYXJ0IChjYXJ0KSB7XG4gICAgICAgIHRoaXMuY2FydCA9IGNhcnQ7XG4gICAgfVxuXG4gICAgcmVhZEJ5dGUgKGFkZHIpIHtcbiAgICAgICAgYWRkciAmPSAweGZmZmY7XG5cbiAgICAgICAgcmVhZCgnJCVzJywgYWRkci50b1N0cmluZygxNikpO1xuXG4gICAgICAgIHN3aXRjaCAoYWRkciA+PiAxMikge1xuICAgICAgICAgICAgY2FzZSAweDA6XG4gICAgICAgICAgICAgICAgaWYgKCF0aGlzLl9iaW9zRGlzYWJsZWQgJiYgYWRkciA8IDB4MTAwKSB7XG4gICAgICAgICAgICAgICAgICAgIHJldHVybiB0aGlzLl9iaW9zW2FkZHJdO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGNhc2UgMHgxOiBjYXNlIDB4MjpcbiAgICAgICAgICAgIGNhc2UgMHgzOiBjYXNlIDB4NDpcbiAgICAgICAgICAgIGNhc2UgMHg1OiBjYXNlIDB4NjpcbiAgICAgICAgICAgIGNhc2UgMHg3OiBjYXNlIDB4YTpcbiAgICAgICAgICAgIGNhc2UgMHhiOlxuICAgICAgICAgICAgICAgIHJldHVybiB0aGlzLmNhcnQucmVhZEJ5dGUoYWRkcik7XG4gICAgICAgICAgICBjYXNlIDB4ODogY2FzZSAweDk6XG4gICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMudmlkZW8ucmVhZEJ5dGUoYWRkcik7XG4gICAgICAgICAgICBjYXNlIDB4YzogY2FzZSAweGQ6XG4gICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMuX3dyYW1bYWRkciAmIDB4MWZmZl07XG4gICAgICAgICAgICBjYXNlIDB4ZTogY2FzZSAweGY6XG4gICAgICAgICAgICAgICAgaWYgKGFkZHIgPT0gSUUpIHJldHVybiB0aGlzLmllO1xuICAgICAgICAgICAgICAgIGlmIChhZGRyID09IElGKSByZXR1cm4gdGhpcy5pZjtcbiAgICAgICAgICAgICAgICBpZiAoYWRkciA+IDB4ZmY3ZikgcmV0dXJuIHRoaXMuX3pyYW1bYWRkciAmIDB4N2ZdO1xuICAgICAgICAgICAgICAgIGlmIChhZGRyID4gMHhmZWZmKSB7XG4gICAgICAgICAgICAgICAgICAgIHN3aXRjaCAoYWRkciAmIDB4ZmYpIHtcbiAgICAgICAgICAgICAgICAgICAgICAgIGNhc2UgMDpcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICByZXR1cm4gdGhpcy5qb3lwYWQucmVhZEJ5dGUoYWRkcik7XG4gICAgICAgICAgICAgICAgICAgICAgICBjYXNlIDB4MDQ6IGNhc2UgMHgwNTpcbiAgICAgICAgICAgICAgICAgICAgICAgIGNhc2UgMHgwNjogY2FzZSAweDA3OlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHJldHVybiB0aGlzLnRpbWVyLnJlYWRCeXRlKGFkZHIpO1xuICAgICAgICAgICAgICAgICAgICAgICAgY2FzZSAweDQwOiBjYXNlIDB4NDI6XG4gICAgICAgICAgICAgICAgICAgICAgICBjYXNlIDB4NDM6IGNhc2UgMHg0NzpcbiAgICAgICAgICAgICAgICAgICAgICAgIGNhc2UgMHg0ODogY2FzZSAweDQ5OlxuICAgICAgICAgICAgICAgICAgICAgICAgY2FzZSAweDRhOiBjYXNlIDB4NGI6XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMuZ3B1LnJlYWRCeXRlKGFkZHIpO1xuICAgICAgICAgICAgICAgICAgICAgICAgY2FzZSAweDQxOiBjYXNlIDB4NDQ6XG4gICAgICAgICAgICAgICAgICAgICAgICBjYXNlIDB4NDU6XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMubGNkLnJlYWRCeXRlKGFkZHIpO1xuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgIHJldHVybiB0aGlzLl9pb1thZGRyICYgMHhmZl07XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGlmIChhZGRyID4gMHhmZTlmKSByZXR1cm4gMDtcbiAgICAgICAgICAgICAgICBpZiAoYWRkciA+IDB4ZmRmZikgcmV0dXJuIHRoaXMudmlkZW8ucmVhZEJ5dGUoYWRkcik7XG4gICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMuX3dyYW1bYWRkciAmIDB4MWZmZl07XG4gICAgICAgIH1cblxuICAgICAgICB0aHJvdyBuZXcgRXJyb3IoYHVubWFwcGVkIGFkZHJlc3MgMHgke2FkZHIudG9TdHJpbmcoMTYpfWApO1xuICAgIH1cblxuICAgIHJlYWRXb3JkIChhZGRyKSB7XG4gICAgICAgIHJldHVybiB0aGlzLnJlYWRCeXRlKGFkZHIpIHwgdGhpcy5yZWFkQnl0ZShhZGRyICsgMSkgPDwgODtcbiAgICB9XG5cbiAgICB3cml0ZUJ5dGUgKGFkZHIsIHZhbCkge1xuICAgICAgICBhZGRyICY9IDB4ZmZmZjtcbiAgICAgICAgdmFsICY9IDB4ZmY7XG5cbiAgICAgICAgd3JpdGUoJyQlcyA9IDB4JXMnLCBhZGRyLnRvU3RyaW5nKDE2KSwgdmFsLnRvU3RyaW5nKDE2KSk7XG5cbiAgICAgICAgaWYgKHByb2Nlc3MgJiYgcHJvY2Vzcy5lbnYuVEVTVF9ST00gJiYgYWRkciA9PSAweGZmMDIgJiYgdmFsID09IDB4ODEpIHtcbiAgICAgICAgICAgIGNvbnN0IGNoYXIgPSBTdHJpbmcuZnJvbUNoYXJDb2RlKHRoaXMucmVhZEJ5dGUoMHhmZjAxKSk7XG4gICAgICAgICAgICBwcm9jZXNzLnN0ZG91dC53cml0ZShjaGFyKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHN3aXRjaCAoYWRkciA+PiAxMikge1xuICAgICAgICAgICAgY2FzZSAweDA6IGNhc2UgMHgxOlxuICAgICAgICAgICAgY2FzZSAweDI6IGNhc2UgMHgzOlxuICAgICAgICAgICAgY2FzZSAweDQ6IGNhc2UgMHg1OlxuICAgICAgICAgICAgY2FzZSAweDY6IGNhc2UgMHg3OlxuICAgICAgICAgICAgY2FzZSAweGE6IGNhc2UgMHhiOlxuICAgICAgICAgICAgICAgIHJldHVybiB0aGlzLmNhcnQud3JpdGVCeXRlKGFkZHIsIHZhbCk7XG4gICAgICAgICAgICBjYXNlIDB4ODogY2FzZSAweDk6XG4gICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMudmlkZW8ud3JpdGVCeXRlKGFkZHIsIHZhbCk7XG4gICAgICAgICAgICBjYXNlIDB4YzogY2FzZSAweGQ6XG4gICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMuX3dyYW1bYWRkciAmIDB4MWZmZl0gPSB2YWw7XG4gICAgICAgICAgICBjYXNlIDB4ZTogY2FzZSAweGY6XG4gICAgICAgICAgICAgICAgaWYgKGFkZHIgPT0gSUUpIHJldHVybiB0aGlzLmllID0gdmFsO1xuICAgICAgICAgICAgICAgIGlmIChhZGRyID09IElGKSByZXR1cm4gdGhpcy5pZiA9IHZhbDtcbiAgICAgICAgICAgICAgICBpZiAoYWRkciA+IDB4ZmY3ZikgcmV0dXJuIHRoaXMuX3pyYW1bYWRkciAmIDB4N2ZdID0gdmFsO1xuICAgICAgICAgICAgICAgIGlmIChhZGRyID4gMHhmZWZmKSB7XG4gICAgICAgICAgICAgICAgICAgIHN3aXRjaCAoYWRkciAmIDB4ZmYpIHtcbiAgICAgICAgICAgICAgICAgICAgICAgIGNhc2UgMDpcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICByZXR1cm4gdGhpcy5qb3lwYWQud3JpdGVCeXRlKGFkZHIsIHZhbCk7XG4gICAgICAgICAgICAgICAgICAgICAgICBjYXNlIDB4MDQ6IGNhc2UgMHgwNTpcbiAgICAgICAgICAgICAgICAgICAgICAgIGNhc2UgMHgwNjogY2FzZSAweDA3OlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHJldHVybiB0aGlzLnRpbWVyLndyaXRlQnl0ZShhZGRyLCB2YWwpO1xuICAgICAgICAgICAgICAgICAgICAgICAgY2FzZSAweDQwOiBjYXNlIDB4NDI6XG4gICAgICAgICAgICAgICAgICAgICAgICBjYXNlIDB4NDM6IGNhc2UgMHg0NzpcbiAgICAgICAgICAgICAgICAgICAgICAgIGNhc2UgMHg0ODogY2FzZSAweDQ5OlxuICAgICAgICAgICAgICAgICAgICAgICAgY2FzZSAweDRhOiBjYXNlIDB4NGI6XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMuZ3B1LndyaXRlQnl0ZShhZGRyLCB2YWwpO1xuICAgICAgICAgICAgICAgICAgICAgICAgY2FzZSAweDQxOiBjYXNlIDB4NDQ6XG4gICAgICAgICAgICAgICAgICAgICAgICBjYXNlIDB4NDU6XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMubGNkLndyaXRlQnl0ZShhZGRyLCB2YWwpO1xuICAgICAgICAgICAgICAgICAgICAgICAgY2FzZSAweDQ2OlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHRoaXMudmlkZW8udHJhbnNmZXIodGhpcywgdmFsKTtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBicmVhaztcbiAgICAgICAgICAgICAgICAgICAgICAgIGNhc2UgMHg1MDpcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0aGlzLl9iaW9zRGlzYWJsZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgIHJldHVybiB0aGlzLl9pb1thZGRyICYgMHhmZl0gPSB2YWw7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGlmIChhZGRyID4gMHhmZTlmKSByZXR1cm47XG4gICAgICAgICAgICAgICAgaWYgKGFkZHIgPiAweGZkZmYpIHJldHVybiB0aGlzLnZpZGVvLndyaXRlQnl0ZShhZGRyLCB2YWwpO1xuICAgICAgICAgICAgICAgIHJldHVybiB0aGlzLl93cmFtW2FkZHIgJiAweDFmZmZdID0gdmFsO1xuICAgICAgICB9XG5cbiAgICAgICAgdGhyb3cgbmV3IEVycm9yKGB1bm1hcHBlZCBhZGRyZXNzIDB4JHthZGRyLnRvU3RyaW5nKDE2KX1gKTtcbiAgICB9XG5cbiAgICB3cml0ZVdvcmQgKGFkZHIsIHZhbCkge1xuICAgICAgICB0aGlzLndyaXRlQnl0ZShhZGRyLCB2YWwpO1xuICAgICAgICB0aGlzLndyaXRlQnl0ZShhZGRyICsgMSwgdmFsID4+IDgpO1xuICAgIH1cbn1cblxubW9kdWxlLmV4cG9ydHMgPSBNbXU7XG4iLCIndXNlIHN0cmljdCc7XG5cbi8qKlxuICogRkYwMCAtIEpPWVAgLSBKb3lwYWQgKFIvVylcbiAqXG4gKiBUaGUgZWlnaHQgZ2FtZWJveSBidXR0b25zL2RpcmVjdGlvbiBrZXlzIGFyZSBhcnJhbmdlZCBpbiBmb3JtIG9mIGEgMng0XG4gKiBtYXRyaXguIFNlbGVjdCBlaXRoZXIgYnV0dG9uIG9yIGRpcmVjdGlvbiBrZXlzIGJ5IHdyaXRpbmcgdG8gdGhpc1xuICogcmVnaXN0ZXIsIHRoZW4gcmVhZC1vdXQgYml0IDAtMy5cbiAqXG4gKiBCaXQgNyAtIE5vdCB1c2VkXG4gKiBCaXQgNiAtIE5vdCB1c2VkXG4gKiBCaXQgNSAtIFAxNSBTZWxlY3QgQnV0dG9uIEtleXMgICAgICAoMD1TZWxlY3QpXG4gKiBCaXQgNCAtIFAxNCBTZWxlY3QgRGlyZWN0aW9uIEtleXMgICAoMD1TZWxlY3QpXG4gKiBCaXQgMyAtIFAxMyBJbnB1dCBEb3duICBvciBTdGFydCAgICAoMD1QcmVzc2VkKSAoUmVhZCBPbmx5KVxuICogQml0IDIgLSBQMTIgSW5wdXQgVXAgICAgb3IgU2VsZWN0ICAgKDA9UHJlc3NlZCkgKFJlYWQgT25seSlcbiAqIEJpdCAxIC0gUDExIElucHV0IExlZnQgIG9yIEJ1dHRvbiBCICgwPVByZXNzZWQpIChSZWFkIE9ubHkpXG4gKiBCaXQgMCAtIFAxMCBJbnB1dCBSaWdodCBvciBCdXR0b24gQSAoMD1QcmVzc2VkKSAoUmVhZCBPbmx5KVxuICovXG5leHBvcnRzLkpPWVAgPSAweGZmMDA7XG5cbi8qKlxuICogRkYwNCAtIERJViAtIERpdmlkZXIgUmVnaXN0ZXIgKFIvVylcbiAqXG4gKiBUaGlzIHJlZ2lzdGVyIGlzIGluY3JlbWVudGVkIGF0IHJhdGUgb2YgMTYzODRIeiAofjE2Nzc5SHogb24gU0dCKS5cbiAqIFdyaXRpbmcgYW55IHZhbHVlIHRvIHRoaXMgcmVnaXN0ZXIgcmVzZXRzIGl0IHRvIDAwaC5cbiAqXG4gKiBOb3RlOiBUaGUgZGl2aWRlciBpcyBhZmZlY3RlZCBieSBDR0IgZG91YmxlIHNwZWVkIG1vZGUsIGFuZCB3aWxsXG4gKiBpbmNyZW1lbnQgYXQgMzI3NjhIeiBpbiBkb3VibGUgc3BlZWQuXG4gKi9cbmV4cG9ydHMuRElWID0gMHhmZjA0O1xuXG4vKipcbiAqIEZGMDUgLSBUSU1BIC0gVGltZXIgY291bnRlciAoUi9XKVxuICpcbiAqIFRoaXMgdGltZXIgaXMgaW5jcmVtZW50ZWQgYnkgYSBjbG9jayBmcmVxdWVuY3kgc3BlY2lmaWVkIGJ5IHRoZSBUQUNcbiAqIHJlZ2lzdGVyICgkRkYwNykuIFdoZW4gdGhlIHZhbHVlIG92ZXJmbG93cyAoZ2V0cyBiaWdnZXIgdGhhbiBGRmgpXG4gKiB0aGVuIGl0IHdpbGwgYmUgcmVzZXQgdG8gdGhlIHZhbHVlIHNwZWNpZmllZCBpbiBUTUEgKEZGMDYpLCBhbmQgYW5cbiAqIGludGVycnVwdCB3aWxsIGJlIHJlcXVlc3RlZCwgYXMgZGVzY3JpYmVkIGJlbG93LlxuICovXG5leHBvcnRzLlRJTUEgPSAweGZmMDU7XG5cbi8qKlxuICogRkYwNiAtIFRNQSAtIFRpbWVyIE1vZHVsbyAoUi9XKVxuICpcbiAqIFdoZW4gdGhlIFRJTUEgb3ZlcmZsb3dzLCB0aGlzIGRhdGEgd2lsbCBiZSBsb2FkZWQuXG4gKi9cbmV4cG9ydHMuVE1BID0gMHhmZjA2O1xuXG4vKipcbiAqIEZGMDcgLSBUQUMgLSBUaW1lciBDb250cm9sIChSL1cpXG4gKlxuICogQml0IDIgICAgLSBUaW1lciBFbmFibGVcbiAqIEJpdHMgMS0wIC0gSW5wdXQgQ2xvY2sgU2VsZWN0XG4gKiAgICAgIDAwOiBDUFUgQ2xvY2sgLyAxMDI0IChETUcsIENHQjogICA0MDk2IEh6LCBTR0I6ICAgfjQxOTQgSHopXG4gKiAgICAgIDAxOiBDUFUgQ2xvY2sgLyAxNiAgIChETUcsIENHQjogMjYyMTQ0IEh6LCBTR0I6IH4yNjg0MDAgSHopXG4gKiAgICAgIDEwOiBDUFUgQ2xvY2sgLyA2NCAgIChETUcsIENHQjogIDY1NTM2IEh6LCBTR0I6ICB+NjcxMTAgSHopXG4gKiAgICAgIDExOiBDUFUgQ2xvY2sgLyAyNTYgIChETUcsIENHQjogIDE2Mzg0IEh6LCBTR0I6ICB+MTY3ODAgSHopXG4gKlxuICogTm90ZTogVGhlIFwiVGltZXIgRW5hYmxlXCIgYml0IG9ubHkgYWZmZWN0cyB0aGUgdGltZXIsIHRoZSBkaXZpZGVyIGlzXG4gKiBBTFdBWVMgY291bnRpbmcuXG4gKi9cbmV4cG9ydHMuVEFDID0gMHhmZjA3O1xuXG4vKipcbiAqIEZGMEYgLSBJRiAtIEludGVycnVwdCBGbGFnIChSL1cpXG4gKlxuICogQml0IDA6IFYtQmxhbmsgIEludGVycnVwdCBSZXF1ZXN0IChJTlQgNDBoKSAgKDE9UmVxdWVzdClcbiAqIEJpdCAxOiBMQ0QgU1RBVCBJbnRlcnJ1cHQgUmVxdWVzdCAoSU5UIDQ4aCkgICgxPVJlcXVlc3QpXG4gKiBCaXQgMjogVGltZXIgICAgSW50ZXJydXB0IFJlcXVlc3QgKElOVCA1MGgpICAoMT1SZXF1ZXN0KVxuICogQml0IDM6IFNlcmlhbCAgIEludGVycnVwdCBSZXF1ZXN0IChJTlQgNThoKSAgKDE9UmVxdWVzdClcbiAqIEJpdCA0OiBKb3lwYWQgICBJbnRlcnJ1cHQgUmVxdWVzdCAoSU5UIDYwaCkgICgxPVJlcXVlc3QpXG4gKi9cbmV4cG9ydHMuSUYgPSAweGZmMGY7XG5cbi8qKlxuICogRkY0MCAtIExDREMgLSBMQ0QgQ29udHJvbCAoUi9XKVxuICpcbiAqIEJpdCA3IC0gTENEIERpc3BsYXkgRW5hYmxlICAgICAgICAgICAgICgwPU9mZiwgMT1PbilcbiAqIEJpdCA2IC0gV2luZG93IFRpbGUgTWFwIERpc3BsYXkgU2VsZWN0ICgwPTk4MDAtOUJGRiwgMT05QzAwLTlGRkYpXG4gKiBCaXQgNSAtIFdpbmRvdyBEaXNwbGF5IEVuYWJsZSAgICAgICAgICAoMD1PZmYsIDE9T24pXG4gKiBCaXQgNCAtIEJHICYgV2luZG93IFRpbGUgRGF0YSBTZWxlY3QgICAoMD04ODAwLTk3RkYsIDE9ODAwMC04RkZGKVxuICogQml0IDMgLSBCRyBUaWxlIE1hcCBEaXNwbGF5IFNlbGVjdCAgICAgKDA9OTgwMC05QkZGLCAxPTlDMDAtOUZGRilcbiAqIEJpdCAyIC0gT0JKIChTcHJpdGUpIFNpemUgICAgICAgICAgICAgICgwPTh4OCwgMT04eDE2KVxuICogQml0IDEgLSBPQkogKFNwcml0ZSkgRGlzcGxheSBFbmFibGUgICAgKDA9T2ZmLCAxPU9uKVxuICogQml0IDAgLSBCRyBEaXNwbGF5IChmb3IgQ0dCIHNlZSBiZWxvdykgKDA9T2ZmLCAxPU9uKVxuICovXG5leHBvcnRzLkxDREMgPSAweGZmNDA7XG5cbi8qKlxuICogRkY0MSAtIFNUQVQgLSBMQ0RDIFN0YXR1cyAoUi9XKVxuICpcbiAqIEJpdCA2IC0gTFlDPUxZIENvaW5jaWRlbmNlIEludGVycnVwdCAoMT1FbmFibGUpIChSZWFkL1dyaXRlKVxuICogQml0IDUgLSBNb2RlIDIgT0FNIEludGVycnVwdCAgICAgICAgICgxPUVuYWJsZSkgKFJlYWQvV3JpdGUpXG4gKiBCaXQgNCAtIE1vZGUgMSBWLUJsYW5rIEludGVycnVwdCAgICAgKDE9RW5hYmxlKSAoUmVhZC9Xcml0ZSlcbiAqIEJpdCAzIC0gTW9kZSAwIEgtQmxhbmsgSW50ZXJydXB0ICAgICAoMT1FbmFibGUpIChSZWFkL1dyaXRlKVxuICogQml0IDIgLSBDb2luY2lkZW5jZSBGbGFnICAoMDpMWUM8PkxZLCAxOkxZQz1MWSkgKFJlYWQgT25seSlcbiAqIEJpdCAxLTAgLSBNb2RlIEZsYWcgICAgICAgKE1vZGUgMC0zLCBzZWUgYmVsb3cpIChSZWFkIE9ubHkpXG4gKiAgICAgICAgICAgMDogRHVyaW5nIEgtQmxhbmtcbiAqICAgICAgICAgICAxOiBEdXJpbmcgVi1CbGFua1xuICogICAgICAgICAgIDI6IER1cmluZyBTZWFyY2hpbmcgT0FNLVJBTVxuICogICAgICAgICAgIDM6IER1cmluZyBUcmFuc2ZlcmluZyBEYXRhIHRvIExDRCBEcml2ZXJcbiAqL1xuZXhwb3J0cy5TVEFUID0gMHhmZjQxO1xuXG4vKipcbiAqIEZGNDIgLSBTQ1kgLSBTY3JvbGwgWSAoUi9XKVxuICogRkY0MyAtIFNDWCAtIFNjcm9sbCBYIChSL1cpXG4gKlxuICogU3BlY2lmaWVzIHRoZSBwb3NpdGlvbiBpbiB0aGUgMjU2eDI1NiBwaXhlbHMgQkcgbWFwICgzMngzMiB0aWxlcykgd2hpY2hcbiAqIGlzIHRvIGJlIGRpc3BsYXllZCBhdCB0aGUgdXBwZXIvbGVmdCBMQ0QgZGlzcGxheSBwb3NpdGlvbi5cbiAqXG4gKiBWYWx1ZXMgaW4gcmFuZ2UgZnJvbSAwLTI1NSBtYXkgYmUgdXNlZCBmb3IgWC9ZIGVhY2gsIHRoZSB2aWRlb1xuICogY29udHJvbGxlciBhdXRvbWF0aWNhbGx5IHdyYXBzIGJhY2sgdG8gdGhlIHVwcGVyIChsZWZ0KSBwb3NpdGlvbiBpbiBCR1xuICogbWFwIHdoZW4gZHJhd2luZyBleGNlZWRzIHRoZSBsb3dlciAocmlnaHQpIGJvcmRlciBvZiB0aGUgQkcgbWFwIGFyZWEuXG4gKi9cbmV4cG9ydHMuU0NZID0gMHhmZjQyO1xuZXhwb3J0cy5TQ1ggPSAweGZmNDM7XG5cbi8qKlxuICogRkY0NCAtIExZIC0gTENEQyBZLUNvb3JkaW5hdGUgKFIpXG4gKlxuICogVGhlIExZIGluZGljYXRlcyB0aGUgdmVydGljYWwgbGluZSB0byB3aGljaCB0aGUgcHJlc2VudCBkYXRhIGlzXG4gKiB0cmFuc2ZlcnJlZCB0byB0aGUgTENEIERyaXZlci4gVGhlIExZIGNhbiB0YWtlIG9uIGFueSB2YWx1ZSBiZXR3ZWVuIDBcbiAqIHRocm91Z2ggMTUzLiBUaGUgdmFsdWVzIGJldHdlZW4gMTQ0IGFuZCAxNTMgaW5kaWNhdGUgdGhlIFYtQmxhbmsgcGVyaW9kLlxuICogV3JpdGluZyB3aWxsIHJlc2V0IHRoZSBjb3VudGVyLlxuICovXG5leHBvcnRzLkxZID0gMHhmZjQ0O1xuXG4vKipcbiAqIEZGNDUgLSBMWUMgLSBMWSBDb21wYXJlIChSL1cpXG4gKlxuICogVGhlIGdhbWVib3kgcGVybWFuZW50bHkgY29tcGFyZXMgdGhlIHZhbHVlIG9mIHRoZSBMWUMgYW5kIExZIHJlZ2lzdGVycy5cbiAqIFdoZW4gYm90aCB2YWx1ZXMgYXJlIGlkZW50aWNhbCwgdGhlIGNvaW5jaWRlbnQgYml0IGluIHRoZSBTVEFUIHJlZ2lzdGVyXG4gKiBiZWNvbWVzIHNldCwgYW5kIChpZiBlbmFibGVkKSBhIFNUQVQgaW50ZXJydXB0IGlzIHJlcXVlc3RlZC5cbiAqL1xuZXhwb3J0cy5MWUMgPSAweGZmNDU7XG5cbi8qKlxuICogRkY0NiAtIERNQSAtIERNQSBUcmFuc2ZlciBhbmQgU3RhcnQgQWRkcmVzcyAoVylcbiAqXG4gKiBXcml0aW5nIHRvIHRoaXMgcmVnaXN0ZXIgbGF1bmNoZXMgYSBETUEgdHJhbnNmZXIgZnJvbSBST00gb3IgUkFNIHRvIE9BTVxuICogbWVtb3J5IChzcHJpdGUgYXR0cmlidXRlIHRhYmxlKS4gVGhlIHdyaXR0ZW4gdmFsdWUgc3BlY2lmaWVzIHRoZSB0cmFuc2ZlclxuICogc291cmNlIGFkZHJlc3MgZGl2aWRlZCBieSAxMDBoLCBpZS4gc291cmNlICYgZGVzdGluYXRpb24gYXJlOlxuICpcbiAqIFNvdXJjZTogICAgICBYWDAwLVhYOUYgICA7WFggaW4gcmFuZ2UgZnJvbSAwMC1GMWhcbiAqIERlc3RpbmF0aW9uOiBGRTAwLUZFOUZcbiAqL1xuZXhwb3J0cy5ETUEgPSAweGZmNDY7XG5cbi8qKlxuICogRkY0NyAtIEJHUCAtIEJHIFBhbGV0dGUgRGF0YSAoUi9XKSAtIE5vbiBDR0IgTW9kZSBPbmx5XG4gKlxuICogVGhpcyByZWdpc3RlciBhc3NpZ25zIGdyYXkgc2hhZGVzIHRvIHRoZSBjb2xvciBudW1iZXJzIG9mIHRoZSBCRyBhbmRcbiAqIFdpbmRvdyB0aWxlcy5cbiAqXG4gKiBCaXQgNy02IC0gU2hhZGUgZm9yIENvbG9yIE51bWJlciAzXG4gKiBCaXQgNS00IC0gU2hhZGUgZm9yIENvbG9yIE51bWJlciAyXG4gKiBCaXQgMy0yIC0gU2hhZGUgZm9yIENvbG9yIE51bWJlciAxXG4gKiBCaXQgMS0wIC0gU2hhZGUgZm9yIENvbG9yIE51bWJlciAwXG4gKlxuICogVGhlIGZvdXIgcG9zc2libGUgZ3JheSBzaGFkZXMgYXJlOlxuICogMCAgV2hpdGVcbiAqIDEgIExpZ2h0IGdyYXlcbiAqIDIgIERhcmsgZ3JheVxuICogMyAgQmxhY2tcbiAqXG4gKiBJbiBDR0IgTW9kZSB0aGUgQ29sb3IgUGFsZXR0ZXMgYXJlIHRha2VuIGZyb20gQ0dCIFBhbGV0dGUgTWVtb3J5IGluc3RlYWQuXG4gKi9cbmV4cG9ydHMuQkdQID0gMHhmZjQ3O1xuXG4vKipcbiAqIEZGNDggLSBPQlAwIC0gT2JqZWN0IFBhbGV0dGUgMCBEYXRhIChSL1cpIC0gTm9uIENHQiBNb2RlIE9ubHlcbiAqXG4gKiBUaGlzIHJlZ2lzdGVyIGFzc2lnbnMgZ3JheSBzaGFkZXMgZm9yIHNwcml0ZSBwYWxldHRlIDAuIEl0IHdvcmtzIGV4YWN0bHkgYXNcbiAqIEJHUCAoRkY0NyksIGV4Y2VwdCB0aGF0IHRoZSBsb3dlciB0d28gYml0cyBhcmVuJ3QgdXNlZCBiZWNhdXNlIHNwcml0ZSBkYXRhXG4gKiAwMCBpcyB0cmFuc3BhcmVudC5cbiAqL1xuZXhwb3J0cy5PQlAwID0gMHhmZjQ4O1xuXG4vKipcbiAqIEZGNDkgLSBPQlAxIC0gT2JqZWN0IFBhbGV0dGUgMSBEYXRhIChSL1cpIC0gTm9uIENHQiBNb2RlIE9ubHlcbiAqXG4gKiBUaGlzIHJlZ2lzdGVyIGFzc2lnbnMgZ3JheSBzaGFkZXMgZm9yIHNwcml0ZSBwYWxldHRlIDEuIEl0IHdvcmtzIGV4YWN0bHkgYXNcbiAqIEJHUCAoRkY0NyksIGV4Y2VwdCB0aGF0IHRoZSBsb3dlciB0d28gYml0cyBhcmVuJ3QgdXNlZCBiZWNhdXNlIHNwcml0ZSBkYXRhXG4gKiAwMCBpcyB0cmFuc3BhcmVudC5cbiAqL1xuZXhwb3J0cy5PQlAxID0gMHhmZjQ5O1xuXG4vKipcbiAqIEZGNEEgLSBXWSAtIFdpbmRvdyBZIFBvc2l0aW9uIChSL1cpXG4gKiBGRjRCIC0gV1ggLSBXaW5kb3cgWCBQb3NpdGlvbiBtaW51cyA3IChSL1cpXG4gKlxuICogU3BlY2lmaWVzIHRoZSB1cHBlci9sZWZ0IHBvc2l0aW9ucyBvZiB0aGUgV2luZG93IGFyZWEuIChUaGUgd2luZG93IGlzIGFuXG4gKiBhbHRlcm5hdGUgYmFja2dyb3VuZCBhcmVhIHdoaWNoIGNhbiBiZSBkaXNwbGF5ZWQgYWJvdmUgb2YgdGhlIG5vcm1hbFxuICogYmFja2dyb3VuZC4gT0JKcyAoc3ByaXRlcykgbWF5IGJlIHN0aWxsIGRpc3BsYXllZCBhYm92ZSBvciBiZWhpbmQgdGhlXG4gKiB3aW5kb3csIGp1c3QgYXMgZm9yIG5vcm1hbCBCRy4pXG4gKiBUaGUgd2luZG93IGJlY29tZXMgdmlzaWJsZSAoaWYgZW5hYmxlZCkgd2hlbiBwb3NpdGlvbnMgYXJlIHNldCBpbiByYW5nZVxuICogV1g9MC4uMTY2LCBXWT0wLi4xNDMuIEEgcG9zdGlvbiBvZiBXWD03LCBXWT0wIGxvY2F0ZXMgdGhlIHdpbmRvdyBhdCB1cHBlclxuICogbGVmdCwgaXQgaXMgdGhlbiBjb21wbGV0bHkgY292ZXJpbmcgbm9ybWFsIGJhY2tncm91bmQuXG4gKi9cbmV4cG9ydHMuV1kgPSAweGZmNGE7XG5leHBvcnRzLldYID0gMHhmZjRiO1xuXG4vKipcbiAqIEZGRkYgLSBJRSAtIEludGVycnVwdCBFbmFibGUgKFIvVylcbiAqXG4gKiBCaXQgMDogVi1CbGFuayAgSW50ZXJydXB0IEVuYWJsZSAgKElOVCA0MGgpICAoMT1FbmFibGUpXG4gKiBCaXQgMTogTENEIFNUQVQgSW50ZXJydXB0IEVuYWJsZSAgKElOVCA0OGgpICAoMT1FbmFibGUpXG4gKiBCaXQgMjogVGltZXIgICAgSW50ZXJydXB0IEVuYWJsZSAgKElOVCA1MGgpICAoMT1FbmFibGUpXG4gKiBCaXQgMzogU2VyaWFsICAgSW50ZXJydXB0IEVuYWJsZSAgKElOVCA1OGgpICAoMT1FbmFibGUpXG4gKiBCaXQgNDogSm95cGFkICAgSW50ZXJydXB0IEVuYWJsZSAgKElOVCA2MGgpICAoMT1FbmFibGUpXG4gKi9cbmV4cG9ydHMuSUUgPSAweGZmZmY7XG4iLCIndXNlIHN0cmljdCc7XG5cbm1vZHVsZS5leHBvcnRzID0gZnVuY3Rpb24gKHdpZHRoLCBoZWlnaHQpIHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKTtcbiAgICBjYW52YXMud2lkdGggPSB3aWR0aDtcbiAgICBjYW52YXMuaGVpZ2h0ID0gaGVpZ2h0O1xuICAgIHJldHVybiBjYW52YXM7XG59O1xuIiwiJ3VzZSBzdHJpY3QnO1xuXG5tb2R1bGUuZXhwb3J0cyA9ICgpID0+IGZ1bmN0aW9uICgpIHt9O1xuIiwiJ3VzZSBzdHJpY3QnO1xuXG5OdW1iZXIucHJvdG90eXBlLnNpZ25lZCA9IGZ1bmN0aW9uICgpIHtcbiAgICByZXR1cm4gdGhpcyAmIDB4ODAgPyAtKCgweGZmICYgfnRoaXMpICsgMSkgOiB0aGlzO1xufTtcbiIsIid1c2Ugc3RyaWN0JztcblxuY29uc3QgU2VyaWFsaXphYmxlID0gKG9wdHMgPSB7fSwgVCA9IGNsYXNzIHt9KSA9PiBjbGFzcyBleHRlbmRzIFQge1xuXG4gICAgdG9KU09OICgpIHtcbiAgICAgICAgY29uc3QgeyBleGNsdWRlLCBpbmNsdWRlIH0gPSBvcHRzO1xuXG4gICAgICAgIGxldCBleHAgPSAoKSA9PiB0cnVlO1xuICAgICAgICBpZiAoZXhjbHVkZSkgZXhwID0gKHYpID0+IGV4Y2x1ZGUuaW5kZXhPZih2KSA8IDA7XG4gICAgICAgIGlmIChpbmNsdWRlKSBleHAgPSAodikgPT4gaW5jbHVkZS5pbmRleE9mKHYpID4gLTE7XG5cbiAgICAgICAgcmV0dXJuIE9iamVjdFxuICAgICAgICAgICAgLmtleXModGhpcylcbiAgICAgICAgICAgIC5maWx0ZXIoZXhwKVxuICAgICAgICAgICAgLnJlZHVjZSgob2JqLCBrZXkpID0+IHtcbiAgICAgICAgICAgICAgICBsZXQgdmFsdWU7XG5cbiAgICAgICAgICAgICAgICBjb25zdCBwcm9wID0gdGhpc1trZXldO1xuICAgICAgICAgICAgICAgIGlmICgnb2JqZWN0JyA9PSB0eXBlb2YgcHJvcCkge1xuICAgICAgICAgICAgICAgICAgICBpZiAoJ2Z1bmN0aW9uJyA9PSB0eXBlb2YgcHJvcC50b0pTT04pIHtcbiAgICAgICAgICAgICAgICAgICAgICAgIHZhbHVlID0gcHJvcC50b0pTT04oKTtcbiAgICAgICAgICAgICAgICAgICAgfSBlbHNlIGlmICgnVWludDhBcnJheScgPT0gcHJvcC5jb25zdHJ1Y3Rvci5uYW1lKSB7XG4gICAgICAgICAgICAgICAgICAgICAgICB2YWx1ZSA9IEFycmF5LmZyb20odGhpc1trZXldKTtcbiAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBlbHNlIHZhbHVlID0gdGhpc1trZXldO1xuXG4gICAgICAgICAgICAgICAgb2JqW2tleV0gPSB2YWx1ZTtcbiAgICAgICAgICAgICAgICByZXR1cm4gb2JqO1xuICAgICAgICAgICAgfSwge30pO1xuICAgIH1cblxuICAgIGZyb21KU09OIChvYmopIHtcbiAgICAgICAgT2JqZWN0XG4gICAgICAgICAgICAua2V5cyhvYmopXG4gICAgICAgICAgICAuZmlsdGVyKCh2KSA9PiB0aGlzLmhhc093blByb3BlcnR5KHYpKVxuICAgICAgICAgICAgLmZvckVhY2goKGspID0+IHtcbiAgICAgICAgICAgICAgICBjb25zdCBwID0gdGhpc1trXTtcbiAgICAgICAgICAgICAgICBpZiAoJ29iamVjdCcgPT0gdHlwZW9mIHAgJiYgcC5mcm9tSlNPTikgcC5mcm9tSlNPTihvYmpba10pO1xuICAgICAgICAgICAgICAgIGVsc2UgdGhpc1trXSA9IG9ialtrXTtcbiAgICAgICAgICAgIH0pO1xuICAgIH1cbn07XG5cbm1vZHVsZS5leHBvcnRzID0gU2VyaWFsaXphYmxlO1xuIiwiLy8gQ29weXJpZ2h0IEpveWVudCwgSW5jLiBhbmQgb3RoZXIgTm9kZSBjb250cmlidXRvcnMuXG4vL1xuLy8gUGVybWlzc2lvbiBpcyBoZXJlYnkgZ3JhbnRlZCwgZnJlZSBvZiBjaGFyZ2UsIHRvIGFueSBwZXJzb24gb2J0YWluaW5nIGFcbi8vIGNvcHkgb2YgdGhpcyBzb2Z0d2FyZSBhbmQgYXNzb2NpYXRlZCBkb2N1bWVudGF0aW9uIGZpbGVzICh0aGVcbi8vIFwiU29mdHdhcmVcIiksIHRvIGRlYWwgaW4gdGhlIFNvZnR3YXJlIHdpdGhvdXQgcmVzdHJpY3Rpb24sIGluY2x1ZGluZ1xuLy8gd2l0aG91dCBsaW1pdGF0aW9uIHRoZSByaWdodHMgdG8gdXNlLCBjb3B5LCBtb2RpZnksIG1lcmdlLCBwdWJsaXNoLFxuLy8gZGlzdHJpYnV0ZSwgc3VibGljZW5zZSwgYW5kL29yIHNlbGwgY29waWVzIG9mIHRoZSBTb2Z0d2FyZSwgYW5kIHRvIHBlcm1pdFxuLy8gcGVyc29ucyB0byB3aG9tIHRoZSBTb2Z0d2FyZSBpcyBmdXJuaXNoZWQgdG8gZG8gc28sIHN1YmplY3QgdG8gdGhlXG4vLyBmb2xsb3dpbmcgY29uZGl0aW9uczpcbi8vXG4vLyBUaGUgYWJvdmUgY29weXJpZ2h0IG5vdGljZSBhbmQgdGhpcyBwZXJtaXNzaW9uIG5vdGljZSBzaGFsbCBiZSBpbmNsdWRlZFxuLy8gaW4gYWxsIGNvcGllcyBvciBzdWJzdGFudGlhbCBwb3J0aW9ucyBvZiB0aGUgU29mdHdhcmUuXG4vL1xuLy8gVEhFIFNPRlRXQVJFIElTIFBST1ZJREVEIFwiQVMgSVNcIiwgV0lUSE9VVCBXQVJSQU5UWSBPRiBBTlkgS0lORCwgRVhQUkVTU1xuLy8gT1IgSU1QTElFRCwgSU5DTFVESU5HIEJVVCBOT1QgTElNSVRFRCBUTyBUSEUgV0FSUkFOVElFUyBPRlxuLy8gTUVSQ0hBTlRBQklMSVRZLCBGSVRORVNTIEZPUiBBIFBBUlRJQ1VMQVIgUFVSUE9TRSBBTkQgTk9OSU5GUklOR0VNRU5ULiBJTlxuLy8gTk8gRVZFTlQgU0hBTEwgVEhFIEFVVEhPUlMgT1IgQ09QWVJJR0hUIEhPTERFUlMgQkUgTElBQkxFIEZPUiBBTlkgQ0xBSU0sXG4vLyBEQU1BR0VTIE9SIE9USEVSIExJQUJJTElUWSwgV0hFVEhFUiBJTiBBTiBBQ1RJT04gT0YgQ09OVFJBQ1QsIFRPUlQgT1Jcbi8vIE9USEVSV0lTRSwgQVJJU0lORyBGUk9NLCBPVVQgT0YgT1IgSU4gQ09OTkVDVElPTiBXSVRIIFRIRSBTT0ZUV0FSRSBPUiBUSEVcbi8vIFVTRSBPUiBPVEhFUiBERUFMSU5HUyBJTiBUSEUgU09GVFdBUkUuXG5cbnZhciBvYmplY3RDcmVhdGUgPSBPYmplY3QuY3JlYXRlIHx8IG9iamVjdENyZWF0ZVBvbHlmaWxsXG52YXIgb2JqZWN0S2V5cyA9IE9iamVjdC5rZXlzIHx8IG9iamVjdEtleXNQb2x5ZmlsbFxudmFyIGJpbmQgPSBGdW5jdGlvbi5wcm90b3R5cGUuYmluZCB8fCBmdW5jdGlvbkJpbmRQb2x5ZmlsbFxuXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIGlmICghdGhpcy5fZXZlbnRzIHx8ICFPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwodGhpcywgJ19ldmVudHMnKSkge1xuICAgIHRoaXMuX2V2ZW50cyA9IG9iamVjdENyZWF0ZShudWxsKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICB0aGlzLl9tYXhMaXN0ZW5lcnMgPSB0aGlzLl9tYXhMaXN0ZW5lcnMgfHwgdW5kZWZpbmVkO1xufVxubW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG5cbi8vIEJhY2t3YXJkcy1jb21wYXQgd2l0aCBub2RlIDAuMTAueFxuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5fZXZlbnRzID0gdW5kZWZpbmVkO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5fbWF4TGlzdGVuZXJzID0gdW5kZWZpbmVkO1xuXG4vLyBCeSBkZWZhdWx0IEV2ZW50RW1pdHRlcnMgd2lsbCBwcmludCBhIHdhcm5pbmcgaWYgbW9yZSB0aGFuIDEwIGxpc3RlbmVycyBhcmVcbi8vIGFkZGVkIHRvIGl0LiBUaGlzIGlzIGEgdXNlZnVsIGRlZmF1bHQgd2hpY2ggaGVscHMgZmluZGluZyBtZW1vcnkgbGVha3MuXG52YXIgZGVmYXVsdE1heExpc3RlbmVycyA9IDEwO1xuXG52YXIgaGFzRGVmaW5lUHJvcGVydHk7XG50cnkge1xuICB2YXIgbyA9IHt9O1xuICBpZiAoT2JqZWN0LmRlZmluZVByb3BlcnR5KSBPYmplY3QuZGVmaW5lUHJvcGVydHkobywgJ3gnLCB7IHZhbHVlOiAwIH0pO1xuICBoYXNEZWZpbmVQcm9wZXJ0eSA9IG8ueCA9PT0gMDtcbn0gY2F0Y2ggKGVycikgeyBoYXNEZWZpbmVQcm9wZXJ0eSA9IGZhbHNlIH1cbmlmIChoYXNEZWZpbmVQcm9wZXJ0eSkge1xuICBPYmplY3QuZGVmaW5lUHJvcGVydHkoRXZlbnRFbWl0dGVyLCAnZGVmYXVsdE1heExpc3RlbmVycycsIHtcbiAgICBlbnVtZXJhYmxlOiB0cnVlLFxuICAgIGdldDogZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4gZGVmYXVsdE1heExpc3RlbmVycztcbiAgICB9LFxuICAgIHNldDogZnVuY3Rpb24oYXJnKSB7XG4gICAgICAvLyBjaGVjayB3aGV0aGVyIHRoZSBpbnB1dCBpcyBhIHBvc2l0aXZlIG51bWJlciAod2hvc2UgdmFsdWUgaXMgemVybyBvclxuICAgICAgLy8gZ3JlYXRlciBhbmQgbm90IGEgTmFOKS5cbiAgICAgIGlmICh0eXBlb2YgYXJnICE9PSAnbnVtYmVyJyB8fCBhcmcgPCAwIHx8IGFyZyAhPT0gYXJnKVxuICAgICAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdcImRlZmF1bHRNYXhMaXN0ZW5lcnNcIiBtdXN0IGJlIGEgcG9zaXRpdmUgbnVtYmVyJyk7XG4gICAgICBkZWZhdWx0TWF4TGlzdGVuZXJzID0gYXJnO1xuICAgIH1cbiAgfSk7XG59IGVsc2Uge1xuICBFdmVudEVtaXR0ZXIuZGVmYXVsdE1heExpc3RlbmVycyA9IGRlZmF1bHRNYXhMaXN0ZW5lcnM7XG59XG5cbi8vIE9idmlvdXNseSBub3QgYWxsIEVtaXR0ZXJzIHNob3VsZCBiZSBsaW1pdGVkIHRvIDEwLiBUaGlzIGZ1bmN0aW9uIGFsbG93c1xuLy8gdGhhdCB0byBiZSBpbmNyZWFzZWQuIFNldCB0byB6ZXJvIGZvciB1bmxpbWl0ZWQuXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnNldE1heExpc3RlbmVycyA9IGZ1bmN0aW9uIHNldE1heExpc3RlbmVycyhuKSB7XG4gIGlmICh0eXBlb2YgbiAhPT0gJ251bWJlcicgfHwgbiA8IDAgfHwgaXNOYU4obikpXG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignXCJuXCIgYXJndW1lbnQgbXVzdCBiZSBhIHBvc2l0aXZlIG51bWJlcicpO1xuICB0aGlzLl9tYXhMaXN0ZW5lcnMgPSBuO1xuICByZXR1cm4gdGhpcztcbn07XG5cbmZ1bmN0aW9uICRnZXRNYXhMaXN0ZW5lcnModGhhdCkge1xuICBpZiAodGhhdC5fbWF4TGlzdGVuZXJzID09PSB1bmRlZmluZWQpXG4gICAgcmV0dXJuIEV2ZW50RW1pdHRlci5kZWZhdWx0TWF4TGlzdGVuZXJzO1xuICByZXR1cm4gdGhhdC5fbWF4TGlzdGVuZXJzO1xufVxuXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmdldE1heExpc3RlbmVycyA9IGZ1bmN0aW9uIGdldE1heExpc3RlbmVycygpIHtcbiAgcmV0dXJuICRnZXRNYXhMaXN0ZW5lcnModGhpcyk7XG59O1xuXG4vLyBUaGVzZSBzdGFuZGFsb25lIGVtaXQqIGZ1bmN0aW9ucyBhcmUgdXNlZCB0byBvcHRpbWl6ZSBjYWxsaW5nIG9mIGV2ZW50XG4vLyBoYW5kbGVycyBmb3IgZmFzdCBjYXNlcyBiZWNhdXNlIGVtaXQoKSBpdHNlbGYgb2Z0ZW4gaGFzIGEgdmFyaWFibGUgbnVtYmVyIG9mXG4vLyBhcmd1bWVudHMgYW5kIGNhbiBiZSBkZW9wdGltaXplZCBiZWNhdXNlIG9mIHRoYXQuIFRoZXNlIGZ1bmN0aW9ucyBhbHdheXMgaGF2ZVxuLy8gdGhlIHNhbWUgbnVtYmVyIG9mIGFyZ3VtZW50cyBhbmQgdGh1cyBkbyBub3QgZ2V0IGRlb3B0aW1pemVkLCBzbyB0aGUgY29kZVxuLy8gaW5zaWRlIHRoZW0gY2FuIGV4ZWN1dGUgZmFzdGVyLlxuZnVuY3Rpb24gZW1pdE5vbmUoaGFuZGxlciwgaXNGbiwgc2VsZikge1xuICBpZiAoaXNGbilcbiAgICBoYW5kbGVyLmNhbGwoc2VsZik7XG4gIGVsc2Uge1xuICAgIHZhciBsZW4gPSBoYW5kbGVyLmxlbmd0aDtcbiAgICB2YXIgbGlzdGVuZXJzID0gYXJyYXlDbG9uZShoYW5kbGVyLCBsZW4pO1xuICAgIGZvciAodmFyIGkgPSAwOyBpIDwgbGVuOyArK2kpXG4gICAgICBsaXN0ZW5lcnNbaV0uY2FsbChzZWxmKTtcbiAgfVxufVxuZnVuY3Rpb24gZW1pdE9uZShoYW5kbGVyLCBpc0ZuLCBzZWxmLCBhcmcxKSB7XG4gIGlmIChpc0ZuKVxuICAgIGhhbmRsZXIuY2FsbChzZWxmLCBhcmcxKTtcbiAgZWxzZSB7XG4gICAgdmFyIGxlbiA9IGhhbmRsZXIubGVuZ3RoO1xuICAgIHZhciBsaXN0ZW5lcnMgPSBhcnJheUNsb25lKGhhbmRsZXIsIGxlbik7XG4gICAgZm9yICh2YXIgaSA9IDA7IGkgPCBsZW47ICsraSlcbiAgICAgIGxpc3RlbmVyc1tpXS5jYWxsKHNlbGYsIGFyZzEpO1xuICB9XG59XG5mdW5jdGlvbiBlbWl0VHdvKGhhbmRsZXIsIGlzRm4sIHNlbGYsIGFyZzEsIGFyZzIpIHtcbiAgaWYgKGlzRm4pXG4gICAgaGFuZGxlci5jYWxsKHNlbGYsIGFyZzEsIGFyZzIpO1xuICBlbHNlIHtcbiAgICB2YXIgbGVuID0gaGFuZGxlci5sZW5ndGg7XG4gICAgdmFyIGxpc3RlbmVycyA9IGFycmF5Q2xvbmUoaGFuZGxlciwgbGVuKTtcbiAgICBmb3IgKHZhciBpID0gMDsgaSA8IGxlbjsgKytpKVxuICAgICAgbGlzdGVuZXJzW2ldLmNhbGwoc2VsZiwgYXJnMSwgYXJnMik7XG4gIH1cbn1cbmZ1bmN0aW9uIGVtaXRUaHJlZShoYW5kbGVyLCBpc0ZuLCBzZWxmLCBhcmcxLCBhcmcyLCBhcmczKSB7XG4gIGlmIChpc0ZuKVxuICAgIGhhbmRsZXIuY2FsbChzZWxmLCBhcmcxLCBhcmcyLCBhcmczKTtcbiAgZWxzZSB7XG4gICAgdmFyIGxlbiA9IGhhbmRsZXIubGVuZ3RoO1xuICAgIHZhciBsaXN0ZW5lcnMgPSBhcnJheUNsb25lKGhhbmRsZXIsIGxlbik7XG4gICAgZm9yICh2YXIgaSA9IDA7IGkgPCBsZW47ICsraSlcbiAgICAgIGxpc3RlbmVyc1tpXS5jYWxsKHNlbGYsIGFyZzEsIGFyZzIsIGFyZzMpO1xuICB9XG59XG5cbmZ1bmN0aW9uIGVtaXRNYW55KGhhbmRsZXIsIGlzRm4sIHNlbGYsIGFyZ3MpIHtcbiAgaWYgKGlzRm4pXG4gICAgaGFuZGxlci5hcHBseShzZWxmLCBhcmdzKTtcbiAgZWxzZSB7XG4gICAgdmFyIGxlbiA9IGhhbmRsZXIubGVuZ3RoO1xuICAgIHZhciBsaXN0ZW5lcnMgPSBhcnJheUNsb25lKGhhbmRsZXIsIGxlbik7XG4gICAgZm9yICh2YXIgaSA9IDA7IGkgPCBsZW47ICsraSlcbiAgICAgIGxpc3RlbmVyc1tpXS5hcHBseShzZWxmLCBhcmdzKTtcbiAgfVxufVxuXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KHR5cGUpIHtcbiAgdmFyIGVyLCBoYW5kbGVyLCBsZW4sIGFyZ3MsIGksIGV2ZW50cztcbiAgdmFyIGRvRXJyb3IgPSAodHlwZSA9PT0gJ2Vycm9yJyk7XG5cbiAgZXZlbnRzID0gdGhpcy5fZXZlbnRzO1xuICBpZiAoZXZlbnRzKVxuICAgIGRvRXJyb3IgPSAoZG9FcnJvciAmJiBldmVudHMuZXJyb3IgPT0gbnVsbCk7XG4gIGVsc2UgaWYgKCFkb0Vycm9yKVxuICAgIHJldHVybiBmYWxzZTtcblxuICAvLyBJZiB0aGVyZSBpcyBubyAnZXJyb3InIGV2ZW50IGxpc3RlbmVyIHRoZW4gdGhyb3cuXG4gIGlmIChkb0Vycm9yKSB7XG4gICAgaWYgKGFyZ3VtZW50cy5sZW5ndGggPiAxKVxuICAgICAgZXIgPSBhcmd1bWVudHNbMV07XG4gICAgaWYgKGVyIGluc3RhbmNlb2YgRXJyb3IpIHtcbiAgICAgIHRocm93IGVyOyAvLyBVbmhhbmRsZWQgJ2Vycm9yJyBldmVudFxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBBdCBsZWFzdCBnaXZlIHNvbWUga2luZCBvZiBjb250ZXh0IHRvIHRoZSB1c2VyXG4gICAgICB2YXIgZXJyID0gbmV3IEVycm9yKCdVbmhhbmRsZWQgXCJlcnJvclwiIGV2ZW50LiAoJyArIGVyICsgJyknKTtcbiAgICAgIGVyci5jb250ZXh0ID0gZXI7XG4gICAgICB0aHJvdyBlcnI7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIGhhbmRsZXIgPSBldmVudHNbdHlwZV07XG5cbiAgaWYgKCFoYW5kbGVyKVxuICAgIHJldHVybiBmYWxzZTtcblxuICB2YXIgaXNGbiA9IHR5cGVvZiBoYW5kbGVyID09PSAnZnVuY3Rpb24nO1xuICBsZW4gPSBhcmd1bWVudHMubGVuZ3RoO1xuICBzd2l0Y2ggKGxlbikge1xuICAgICAgLy8gZmFzdCBjYXNlc1xuICAgIGNhc2UgMTpcbiAgICAgIGVtaXROb25lKGhhbmRsZXIsIGlzRm4sIHRoaXMpO1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAyOlxuICAgICAgZW1pdE9uZShoYW5kbGVyLCBpc0ZuLCB0aGlzLCBhcmd1bWVudHNbMV0pO1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAzOlxuICAgICAgZW1pdFR3byhoYW5kbGVyLCBpc0ZuLCB0aGlzLCBhcmd1bWVudHNbMV0sIGFyZ3VtZW50c1syXSk7XG4gICAgICBicmVhaztcbiAgICBjYXNlIDQ6XG4gICAgICBlbWl0VGhyZWUoaGFuZGxlciwgaXNGbiwgdGhpcywgYXJndW1lbnRzWzFdLCBhcmd1bWVudHNbMl0sIGFyZ3VtZW50c1szXSk7XG4gICAgICBicmVhaztcbiAgICAgIC8vIHNsb3dlclxuICAgIGRlZmF1bHQ6XG4gICAgICBhcmdzID0gbmV3IEFycmF5KGxlbiAtIDEpO1xuICAgICAgZm9yIChpID0gMTsgaSA8IGxlbjsgaSsrKVxuICAgICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICAgIGVtaXRNYW55KGhhbmRsZXIsIGlzRm4sIHRoaXMsIGFyZ3MpO1xuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG5mdW5jdGlvbiBfYWRkTGlzdGVuZXIodGFyZ2V0LCB0eXBlLCBsaXN0ZW5lciwgcHJlcGVuZCkge1xuICB2YXIgbTtcbiAgdmFyIGV2ZW50cztcbiAgdmFyIGV4aXN0aW5nO1xuXG4gIGlmICh0eXBlb2YgbGlzdGVuZXIgIT09ICdmdW5jdGlvbicpXG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignXCJsaXN0ZW5lclwiIGFyZ3VtZW50IG11c3QgYmUgYSBmdW5jdGlvbicpO1xuXG4gIGV2ZW50cyA9IHRhcmdldC5fZXZlbnRzO1xuICBpZiAoIWV2ZW50cykge1xuICAgIGV2ZW50cyA9IHRhcmdldC5fZXZlbnRzID0gb2JqZWN0Q3JlYXRlKG51bGwpO1xuICAgIHRhcmdldC5fZXZlbnRzQ291bnQgPSAwO1xuICB9IGVsc2Uge1xuICAgIC8vIFRvIGF2b2lkIHJlY3Vyc2lvbiBpbiB0aGUgY2FzZSB0aGF0IHR5cGUgPT09IFwibmV3TGlzdGVuZXJcIiEgQmVmb3JlXG4gICAgLy8gYWRkaW5nIGl0IHRvIHRoZSBsaXN0ZW5lcnMsIGZpcnN0IGVtaXQgXCJuZXdMaXN0ZW5lclwiLlxuICAgIGlmIChldmVudHMubmV3TGlzdGVuZXIpIHtcbiAgICAgIHRhcmdldC5lbWl0KCduZXdMaXN0ZW5lcicsIHR5cGUsXG4gICAgICAgICAgbGlzdGVuZXIubGlzdGVuZXIgPyBsaXN0ZW5lci5saXN0ZW5lciA6IGxpc3RlbmVyKTtcblxuICAgICAgLy8gUmUtYXNzaWduIGBldmVudHNgIGJlY2F1c2UgYSBuZXdMaXN0ZW5lciBoYW5kbGVyIGNvdWxkIGhhdmUgY2F1c2VkIHRoZVxuICAgICAgLy8gdGhpcy5fZXZlbnRzIHRvIGJlIGFzc2lnbmVkIHRvIGEgbmV3IG9iamVjdFxuICAgICAgZXZlbnRzID0gdGFyZ2V0Ll9ldmVudHM7XG4gICAgfVxuICAgIGV4aXN0aW5nID0gZXZlbnRzW3R5cGVdO1xuICB9XG5cbiAgaWYgKCFleGlzdGluZykge1xuICAgIC8vIE9wdGltaXplIHRoZSBjYXNlIG9mIG9uZSBsaXN0ZW5lci4gRG9uJ3QgbmVlZCB0aGUgZXh0cmEgYXJyYXkgb2JqZWN0LlxuICAgIGV4aXN0aW5nID0gZXZlbnRzW3R5cGVdID0gbGlzdGVuZXI7XG4gICAgKyt0YXJnZXQuX2V2ZW50c0NvdW50O1xuICB9IGVsc2Uge1xuICAgIGlmICh0eXBlb2YgZXhpc3RpbmcgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgIC8vIEFkZGluZyB0aGUgc2Vjb25kIGVsZW1lbnQsIG5lZWQgdG8gY2hhbmdlIHRvIGFycmF5LlxuICAgICAgZXhpc3RpbmcgPSBldmVudHNbdHlwZV0gPVxuICAgICAgICAgIHByZXBlbmQgPyBbbGlzdGVuZXIsIGV4aXN0aW5nXSA6IFtleGlzdGluZywgbGlzdGVuZXJdO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBJZiB3ZSd2ZSBhbHJlYWR5IGdvdCBhbiBhcnJheSwganVzdCBhcHBlbmQuXG4gICAgICBpZiAocHJlcGVuZCkge1xuICAgICAgICBleGlzdGluZy51bnNoaWZ0KGxpc3RlbmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGV4aXN0aW5nLnB1c2gobGlzdGVuZXIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIGZvciBsaXN0ZW5lciBsZWFrXG4gICAgaWYgKCFleGlzdGluZy53YXJuZWQpIHtcbiAgICAgIG0gPSAkZ2V0TWF4TGlzdGVuZXJzKHRhcmdldCk7XG4gICAgICBpZiAobSAmJiBtID4gMCAmJiBleGlzdGluZy5sZW5ndGggPiBtKSB7XG4gICAgICAgIGV4aXN0aW5nLndhcm5lZCA9IHRydWU7XG4gICAgICAgIHZhciB3ID0gbmV3IEVycm9yKCdQb3NzaWJsZSBFdmVudEVtaXR0ZXIgbWVtb3J5IGxlYWsgZGV0ZWN0ZWQuICcgK1xuICAgICAgICAgICAgZXhpc3RpbmcubGVuZ3RoICsgJyBcIicgKyBTdHJpbmcodHlwZSkgKyAnXCIgbGlzdGVuZXJzICcgK1xuICAgICAgICAgICAgJ2FkZGVkLiBVc2UgZW1pdHRlci5zZXRNYXhMaXN0ZW5lcnMoKSB0byAnICtcbiAgICAgICAgICAgICdpbmNyZWFzZSBsaW1pdC4nKTtcbiAgICAgICAgdy5uYW1lID0gJ01heExpc3RlbmVyc0V4Y2VlZGVkV2FybmluZyc7XG4gICAgICAgIHcuZW1pdHRlciA9IHRhcmdldDtcbiAgICAgICAgdy50eXBlID0gdHlwZTtcbiAgICAgICAgdy5jb3VudCA9IGV4aXN0aW5nLmxlbmd0aDtcbiAgICAgICAgaWYgKHR5cGVvZiBjb25zb2xlID09PSAnb2JqZWN0JyAmJiBjb25zb2xlLndhcm4pIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJyVzOiAlcycsIHcubmFtZSwgdy5tZXNzYWdlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0YXJnZXQ7XG59XG5cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBmdW5jdGlvbiBhZGRMaXN0ZW5lcih0eXBlLCBsaXN0ZW5lcikge1xuICByZXR1cm4gX2FkZExpc3RlbmVyKHRoaXMsIHR5cGUsIGxpc3RlbmVyLCBmYWxzZSk7XG59O1xuXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lcjtcblxuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5wcmVwZW5kTGlzdGVuZXIgPVxuICAgIGZ1bmN0aW9uIHByZXBlbmRMaXN0ZW5lcih0eXBlLCBsaXN0ZW5lcikge1xuICAgICAgcmV0dXJuIF9hZGRMaXN0ZW5lcih0aGlzLCB0eXBlLCBsaXN0ZW5lciwgdHJ1ZSk7XG4gICAgfTtcblxuZnVuY3Rpb24gb25jZVdyYXBwZXIoKSB7XG4gIGlmICghdGhpcy5maXJlZCkge1xuICAgIHRoaXMudGFyZ2V0LnJlbW92ZUxpc3RlbmVyKHRoaXMudHlwZSwgdGhpcy53cmFwRm4pO1xuICAgIHRoaXMuZmlyZWQgPSB0cnVlO1xuICAgIHN3aXRjaCAoYXJndW1lbnRzLmxlbmd0aCkge1xuICAgICAgY2FzZSAwOlxuICAgICAgICByZXR1cm4gdGhpcy5saXN0ZW5lci5jYWxsKHRoaXMudGFyZ2V0KTtcbiAgICAgIGNhc2UgMTpcbiAgICAgICAgcmV0dXJuIHRoaXMubGlzdGVuZXIuY2FsbCh0aGlzLnRhcmdldCwgYXJndW1lbnRzWzBdKTtcbiAgICAgIGNhc2UgMjpcbiAgICAgICAgcmV0dXJuIHRoaXMubGlzdGVuZXIuY2FsbCh0aGlzLnRhcmdldCwgYXJndW1lbnRzWzBdLCBhcmd1bWVudHNbMV0pO1xuICAgICAgY2FzZSAzOlxuICAgICAgICByZXR1cm4gdGhpcy5saXN0ZW5lci5jYWxsKHRoaXMudGFyZ2V0LCBhcmd1bWVudHNbMF0sIGFyZ3VtZW50c1sxXSxcbiAgICAgICAgICAgIGFyZ3VtZW50c1syXSk7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICB2YXIgYXJncyA9IG5ldyBBcnJheShhcmd1bWVudHMubGVuZ3RoKTtcbiAgICAgICAgZm9yICh2YXIgaSA9IDA7IGkgPCBhcmdzLmxlbmd0aDsgKytpKVxuICAgICAgICAgIGFyZ3NbaV0gPSBhcmd1bWVudHNbaV07XG4gICAgICAgIHRoaXMubGlzdGVuZXIuYXBwbHkodGhpcy50YXJnZXQsIGFyZ3MpO1xuICAgIH1cbiAgfVxufVxuXG5mdW5jdGlvbiBfb25jZVdyYXAodGFyZ2V0LCB0eXBlLCBsaXN0ZW5lcikge1xuICB2YXIgc3RhdGUgPSB7IGZpcmVkOiBmYWxzZSwgd3JhcEZuOiB1bmRlZmluZWQsIHRhcmdldDogdGFyZ2V0LCB0eXBlOiB0eXBlLCBsaXN0ZW5lcjogbGlzdGVuZXIgfTtcbiAgdmFyIHdyYXBwZWQgPSBiaW5kLmNhbGwob25jZVdyYXBwZXIsIHN0YXRlKTtcbiAgd3JhcHBlZC5saXN0ZW5lciA9IGxpc3RlbmVyO1xuICBzdGF0ZS53cmFwRm4gPSB3cmFwcGVkO1xuICByZXR1cm4gd3JhcHBlZDtcbn1cblxuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZSh0eXBlLCBsaXN0ZW5lcikge1xuICBpZiAodHlwZW9mIGxpc3RlbmVyICE9PSAnZnVuY3Rpb24nKVxuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1wibGlzdGVuZXJcIiBhcmd1bWVudCBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgdGhpcy5vbih0eXBlLCBfb25jZVdyYXAodGhpcywgdHlwZSwgbGlzdGVuZXIpKTtcbiAgcmV0dXJuIHRoaXM7XG59O1xuXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnByZXBlbmRPbmNlTGlzdGVuZXIgPVxuICAgIGZ1bmN0aW9uIHByZXBlbmRPbmNlTGlzdGVuZXIodHlwZSwgbGlzdGVuZXIpIHtcbiAgICAgIGlmICh0eXBlb2YgbGlzdGVuZXIgIT09ICdmdW5jdGlvbicpXG4gICAgICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1wibGlzdGVuZXJcIiBhcmd1bWVudCBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgICAgIHRoaXMucHJlcGVuZExpc3RlbmVyKHR5cGUsIF9vbmNlV3JhcCh0aGlzLCB0eXBlLCBsaXN0ZW5lcikpO1xuICAgICAgcmV0dXJuIHRoaXM7XG4gICAgfTtcblxuLy8gRW1pdHMgYSAncmVtb3ZlTGlzdGVuZXInIGV2ZW50IGlmIGFuZCBvbmx5IGlmIHRoZSBsaXN0ZW5lciB3YXMgcmVtb3ZlZC5cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPVxuICAgIGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKHR5cGUsIGxpc3RlbmVyKSB7XG4gICAgICB2YXIgbGlzdCwgZXZlbnRzLCBwb3NpdGlvbiwgaSwgb3JpZ2luYWxMaXN0ZW5lcjtcblxuICAgICAgaWYgKHR5cGVvZiBsaXN0ZW5lciAhPT0gJ2Z1bmN0aW9uJylcbiAgICAgICAgdGhyb3cgbmV3IFR5cGVFcnJvcignXCJsaXN0ZW5lclwiIGFyZ3VtZW50IG11c3QgYmUgYSBmdW5jdGlvbicpO1xuXG4gICAgICBldmVudHMgPSB0aGlzLl9ldmVudHM7XG4gICAgICBpZiAoIWV2ZW50cylcbiAgICAgICAgcmV0dXJuIHRoaXM7XG5cbiAgICAgIGxpc3QgPSBldmVudHNbdHlwZV07XG4gICAgICBpZiAoIWxpc3QpXG4gICAgICAgIHJldHVybiB0aGlzO1xuXG4gICAgICBpZiAobGlzdCA9PT0gbGlzdGVuZXIgfHwgbGlzdC5saXN0ZW5lciA9PT0gbGlzdGVuZXIpIHtcbiAgICAgICAgaWYgKC0tdGhpcy5fZXZlbnRzQ291bnQgPT09IDApXG4gICAgICAgICAgdGhpcy5fZXZlbnRzID0gb2JqZWN0Q3JlYXRlKG51bGwpO1xuICAgICAgICBlbHNlIHtcbiAgICAgICAgICBkZWxldGUgZXZlbnRzW3R5cGVdO1xuICAgICAgICAgIGlmIChldmVudHMucmVtb3ZlTGlzdGVuZXIpXG4gICAgICAgICAgICB0aGlzLmVtaXQoJ3JlbW92ZUxpc3RlbmVyJywgdHlwZSwgbGlzdC5saXN0ZW5lciB8fCBsaXN0ZW5lcik7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIGxpc3QgIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgcG9zaXRpb24gPSAtMTtcblxuICAgICAgICBmb3IgKGkgPSBsaXN0Lmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICAgICAgaWYgKGxpc3RbaV0gPT09IGxpc3RlbmVyIHx8IGxpc3RbaV0ubGlzdGVuZXIgPT09IGxpc3RlbmVyKSB7XG4gICAgICAgICAgICBvcmlnaW5hbExpc3RlbmVyID0gbGlzdFtpXS5saXN0ZW5lcjtcbiAgICAgICAgICAgIHBvc2l0aW9uID0gaTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChwb3NpdGlvbiA8IDApXG4gICAgICAgICAgcmV0dXJuIHRoaXM7XG5cbiAgICAgICAgaWYgKHBvc2l0aW9uID09PSAwKVxuICAgICAgICAgIGxpc3Quc2hpZnQoKTtcbiAgICAgICAgZWxzZVxuICAgICAgICAgIHNwbGljZU9uZShsaXN0LCBwb3NpdGlvbik7XG5cbiAgICAgICAgaWYgKGxpc3QubGVuZ3RoID09PSAxKVxuICAgICAgICAgIGV2ZW50c1t0eXBlXSA9IGxpc3RbMF07XG5cbiAgICAgICAgaWYgKGV2ZW50cy5yZW1vdmVMaXN0ZW5lcilcbiAgICAgICAgICB0aGlzLmVtaXQoJ3JlbW92ZUxpc3RlbmVyJywgdHlwZSwgb3JpZ2luYWxMaXN0ZW5lciB8fCBsaXN0ZW5lcik7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiB0aGlzO1xuICAgIH07XG5cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID1cbiAgICBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnModHlwZSkge1xuICAgICAgdmFyIGxpc3RlbmVycywgZXZlbnRzLCBpO1xuXG4gICAgICBldmVudHMgPSB0aGlzLl9ldmVudHM7XG4gICAgICBpZiAoIWV2ZW50cylcbiAgICAgICAgcmV0dXJuIHRoaXM7XG5cbiAgICAgIC8vIG5vdCBsaXN0ZW5pbmcgZm9yIHJlbW92ZUxpc3RlbmVyLCBubyBuZWVkIHRvIGVtaXRcbiAgICAgIGlmICghZXZlbnRzLnJlbW92ZUxpc3RlbmVyKSB7XG4gICAgICAgIGlmIChhcmd1bWVudHMubGVuZ3RoID09PSAwKSB7XG4gICAgICAgICAgdGhpcy5fZXZlbnRzID0gb2JqZWN0Q3JlYXRlKG51bGwpO1xuICAgICAgICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgICAgICAgfSBlbHNlIGlmIChldmVudHNbdHlwZV0pIHtcbiAgICAgICAgICBpZiAoLS10aGlzLl9ldmVudHNDb3VudCA9PT0gMClcbiAgICAgICAgICAgIHRoaXMuX2V2ZW50cyA9IG9iamVjdENyZWF0ZShudWxsKTtcbiAgICAgICAgICBlbHNlXG4gICAgICAgICAgICBkZWxldGUgZXZlbnRzW3R5cGVdO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiB0aGlzO1xuICAgICAgfVxuXG4gICAgICAvLyBlbWl0IHJlbW92ZUxpc3RlbmVyIGZvciBhbGwgbGlzdGVuZXJzIG9uIGFsbCBldmVudHNcbiAgICAgIGlmIChhcmd1bWVudHMubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHZhciBrZXlzID0gb2JqZWN0S2V5cyhldmVudHMpO1xuICAgICAgICB2YXIga2V5O1xuICAgICAgICBmb3IgKGkgPSAwOyBpIDwga2V5cy5sZW5ndGg7ICsraSkge1xuICAgICAgICAgIGtleSA9IGtleXNbaV07XG4gICAgICAgICAgaWYgKGtleSA9PT0gJ3JlbW92ZUxpc3RlbmVyJykgY29udGludWU7XG4gICAgICAgICAgdGhpcy5yZW1vdmVBbGxMaXN0ZW5lcnMoa2V5KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlbW92ZUFsbExpc3RlbmVycygncmVtb3ZlTGlzdGVuZXInKTtcbiAgICAgICAgdGhpcy5fZXZlbnRzID0gb2JqZWN0Q3JlYXRlKG51bGwpO1xuICAgICAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gICAgICAgIHJldHVybiB0aGlzO1xuICAgICAgfVxuXG4gICAgICBsaXN0ZW5lcnMgPSBldmVudHNbdHlwZV07XG5cbiAgICAgIGlmICh0eXBlb2YgbGlzdGVuZXJzID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHRoaXMucmVtb3ZlTGlzdGVuZXIodHlwZSwgbGlzdGVuZXJzKTtcbiAgICAgIH0gZWxzZSBpZiAobGlzdGVuZXJzKSB7XG4gICAgICAgIC8vIExJRk8gb3JkZXJcbiAgICAgICAgZm9yIChpID0gbGlzdGVuZXJzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICAgICAgdGhpcy5yZW1vdmVMaXN0ZW5lcih0eXBlLCBsaXN0ZW5lcnNbaV0pO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiB0aGlzO1xuICAgIH07XG5cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKHR5cGUpIHtcbiAgdmFyIGV2bGlzdGVuZXI7XG4gIHZhciByZXQ7XG4gIHZhciBldmVudHMgPSB0aGlzLl9ldmVudHM7XG5cbiAgaWYgKCFldmVudHMpXG4gICAgcmV0ID0gW107XG4gIGVsc2Uge1xuICAgIGV2bGlzdGVuZXIgPSBldmVudHNbdHlwZV07XG4gICAgaWYgKCFldmxpc3RlbmVyKVxuICAgICAgcmV0ID0gW107XG4gICAgZWxzZSBpZiAodHlwZW9mIGV2bGlzdGVuZXIgPT09ICdmdW5jdGlvbicpXG4gICAgICByZXQgPSBbZXZsaXN0ZW5lci5saXN0ZW5lciB8fCBldmxpc3RlbmVyXTtcbiAgICBlbHNlXG4gICAgICByZXQgPSB1bndyYXBMaXN0ZW5lcnMoZXZsaXN0ZW5lcik7XG4gIH1cblxuICByZXR1cm4gcmV0O1xufTtcblxuRXZlbnRFbWl0dGVyLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbihlbWl0dGVyLCB0eXBlKSB7XG4gIGlmICh0eXBlb2YgZW1pdHRlci5saXN0ZW5lckNvdW50ID09PSAnZnVuY3Rpb24nKSB7XG4gICAgcmV0dXJuIGVtaXR0ZXIubGlzdGVuZXJDb3VudCh0eXBlKTtcbiAgfSBlbHNlIHtcbiAgICByZXR1cm4gbGlzdGVuZXJDb3VudC5jYWxsKGVtaXR0ZXIsIHR5cGUpO1xuICB9XG59O1xuXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBsaXN0ZW5lckNvdW50O1xuZnVuY3Rpb24gbGlzdGVuZXJDb3VudCh0eXBlKSB7XG4gIHZhciBldmVudHMgPSB0aGlzLl9ldmVudHM7XG5cbiAgaWYgKGV2ZW50cykge1xuICAgIHZhciBldmxpc3RlbmVyID0gZXZlbnRzW3R5cGVdO1xuXG4gICAgaWYgKHR5cGVvZiBldmxpc3RlbmVyID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICByZXR1cm4gMTtcbiAgICB9IGVsc2UgaWYgKGV2bGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBldmxpc3RlbmVyLmxlbmd0aDtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gMDtcbn1cblxuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgcmV0dXJuIHRoaXMuX2V2ZW50c0NvdW50ID4gMCA/IFJlZmxlY3Qub3duS2V5cyh0aGlzLl9ldmVudHMpIDogW107XG59O1xuXG4vLyBBYm91dCAxLjV4IGZhc3RlciB0aGFuIHRoZSB0d28tYXJnIHZlcnNpb24gb2YgQXJyYXkjc3BsaWNlKCkuXG5mdW5jdGlvbiBzcGxpY2VPbmUobGlzdCwgaW5kZXgpIHtcbiAgZm9yICh2YXIgaSA9IGluZGV4LCBrID0gaSArIDEsIG4gPSBsaXN0Lmxlbmd0aDsgayA8IG47IGkgKz0gMSwgayArPSAxKVxuICAgIGxpc3RbaV0gPSBsaXN0W2tdO1xuICBsaXN0LnBvcCgpO1xufVxuXG5mdW5jdGlvbiBhcnJheUNsb25lKGFyciwgbikge1xuICB2YXIgY29weSA9IG5ldyBBcnJheShuKTtcbiAgZm9yICh2YXIgaSA9IDA7IGkgPCBuOyArK2kpXG4gICAgY29weVtpXSA9IGFycltpXTtcbiAgcmV0dXJuIGNvcHk7XG59XG5cbmZ1bmN0aW9uIHVud3JhcExpc3RlbmVycyhhcnIpIHtcbiAgdmFyIHJldCA9IG5ldyBBcnJheShhcnIubGVuZ3RoKTtcbiAgZm9yICh2YXIgaSA9IDA7IGkgPCByZXQubGVuZ3RoOyArK2kpIHtcbiAgICByZXRbaV0gPSBhcnJbaV0ubGlzdGVuZXIgfHwgYXJyW2ldO1xuICB9XG4gIHJldHVybiByZXQ7XG59XG5cbmZ1bmN0aW9uIG9iamVjdENyZWF0ZVBvbHlmaWxsKHByb3RvKSB7XG4gIHZhciBGID0gZnVuY3Rpb24oKSB7fTtcbiAgRi5wcm90b3R5cGUgPSBwcm90bztcbiAgcmV0dXJuIG5ldyBGO1xufVxuZnVuY3Rpb24gb2JqZWN0S2V5c1BvbHlmaWxsKG9iaikge1xuICB2YXIga2V5cyA9IFtdO1xuICBmb3IgKHZhciBrIGluIG9iaikgaWYgKE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHkuY2FsbChvYmosIGspKSB7XG4gICAga2V5cy5wdXNoKGspO1xuICB9XG4gIHJldHVybiBrO1xufVxuZnVuY3Rpb24gZnVuY3Rpb25CaW5kUG9seWZpbGwoY29udGV4dCkge1xuICB2YXIgZm4gPSB0aGlzO1xuICByZXR1cm4gZnVuY3Rpb24gKCkge1xuICAgIHJldHVybiBmbi5hcHBseShjb250ZXh0LCBhcmd1bWVudHMpO1xuICB9O1xufVxuIiwiLy8gR2VuZXJhdGVkIGJ5IENvZmZlZVNjcmlwdCAxLjEyLjJcbihmdW5jdGlvbigpIHtcbiAgdmFyIGdldE5hbm9TZWNvbmRzLCBocnRpbWUsIGxvYWRUaW1lLCBtb2R1bGVMb2FkVGltZSwgbm9kZUxvYWRUaW1lLCB1cFRpbWU7XG5cbiAgaWYgKCh0eXBlb2YgcGVyZm9ybWFuY2UgIT09IFwidW5kZWZpbmVkXCIgJiYgcGVyZm9ybWFuY2UgIT09IG51bGwpICYmIHBlcmZvcm1hbmNlLm5vdykge1xuICAgIG1vZHVsZS5leHBvcnRzID0gZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgfTtcbiAgfSBlbHNlIGlmICgodHlwZW9mIHByb2Nlc3MgIT09IFwidW5kZWZpbmVkXCIgJiYgcHJvY2VzcyAhPT0gbnVsbCkgJiYgcHJvY2Vzcy5ocnRpbWUpIHtcbiAgICBtb2R1bGUuZXhwb3J0cyA9IGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIChnZXROYW5vU2Vjb25kcygpIC0gbm9kZUxvYWRUaW1lKSAvIDFlNjtcbiAgICB9O1xuICAgIGhydGltZSA9IHByb2Nlc3MuaHJ0aW1lO1xuICAgIGdldE5hbm9TZWNvbmRzID0gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgaHI7XG4gICAgICBociA9IGhydGltZSgpO1xuICAgICAgcmV0dXJuIGhyWzBdICogMWU5ICsgaHJbMV07XG4gICAgfTtcbiAgICBtb2R1bGVMb2FkVGltZSA9IGdldE5hbm9TZWNvbmRzKCk7XG4gICAgdXBUaW1lID0gcHJvY2Vzcy51cHRpbWUoKSAqIDFlOTtcbiAgICBub2RlTG9hZFRpbWUgPSBtb2R1bGVMb2FkVGltZSAtIHVwVGltZTtcbiAgfSBlbHNlIGlmIChEYXRlLm5vdykge1xuICAgIG1vZHVsZS5leHBvcnRzID0gZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4gRGF0ZS5ub3coKSAtIGxvYWRUaW1lO1xuICAgIH07XG4gICAgbG9hZFRpbWUgPSBEYXRlLm5vdygpO1xuICB9IGVsc2Uge1xuICAgIG1vZHVsZS5leHBvcnRzID0gZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4gbmV3IERhdGUoKS5nZXRUaW1lKCkgLSBsb2FkVGltZTtcbiAgICB9O1xuICAgIGxvYWRUaW1lID0gbmV3IERhdGUoKS5nZXRUaW1lKCk7XG4gIH1cblxufSkuY2FsbCh0aGlzKTtcblxuLy8jIHNvdXJjZU1hcHBpbmdVUkw9cGVyZm9ybWFuY2Utbm93LmpzLm1hcFxuIiwiLy8gc2hpbSBmb3IgdXNpbmcgcHJvY2VzcyBpbiBicm93c2VyXG52YXIgcHJvY2VzcyA9IG1vZHVsZS5leHBvcnRzID0ge307XG5cbi8vIGNhY2hlZCBmcm9tIHdoYXRldmVyIGdsb2JhbCBpcyBwcmVzZW50IHNvIHRoYXQgdGVzdCBydW5uZXJzIHRoYXQgc3R1YiBpdFxuLy8gZG9uJ3QgYnJlYWsgdGhpbmdzLiAgQnV0IHdlIG5lZWQgdG8gd3JhcCBpdCBpbiBhIHRyeSBjYXRjaCBpbiBjYXNlIGl0IGlzXG4vLyB3cmFwcGVkIGluIHN0cmljdCBtb2RlIGNvZGUgd2hpY2ggZG9lc24ndCBkZWZpbmUgYW55IGdsb2JhbHMuICBJdCdzIGluc2lkZSBhXG4vLyBmdW5jdGlvbiBiZWNhdXNlIHRyeS9jYXRjaGVzIGRlb3B0aW1pemUgaW4gY2VydGFpbiBlbmdpbmVzLlxuXG52YXIgY2FjaGVkU2V0VGltZW91dDtcbnZhciBjYWNoZWRDbGVhclRpbWVvdXQ7XG5cbmZ1bmN0aW9uIGRlZmF1bHRTZXRUaW1vdXQoKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKCdzZXRUaW1lb3V0IGhhcyBub3QgYmVlbiBkZWZpbmVkJyk7XG59XG5mdW5jdGlvbiBkZWZhdWx0Q2xlYXJUaW1lb3V0ICgpIHtcbiAgICB0aHJvdyBuZXcgRXJyb3IoJ2NsZWFyVGltZW91dCBoYXMgbm90IGJlZW4gZGVmaW5lZCcpO1xufVxuKGZ1bmN0aW9uICgpIHtcbiAgICB0cnkge1xuICAgICAgICBpZiAodHlwZW9mIHNldFRpbWVvdXQgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICAgIGNhY2hlZFNldFRpbWVvdXQgPSBzZXRUaW1lb3V0O1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgY2FjaGVkU2V0VGltZW91dCA9IGRlZmF1bHRTZXRUaW1vdXQ7XG4gICAgICAgIH1cbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICAgIGNhY2hlZFNldFRpbWVvdXQgPSBkZWZhdWx0U2V0VGltb3V0O1xuICAgIH1cbiAgICB0cnkge1xuICAgICAgICBpZiAodHlwZW9mIGNsZWFyVGltZW91dCA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgICAgY2FjaGVkQ2xlYXJUaW1lb3V0ID0gY2xlYXJUaW1lb3V0O1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgY2FjaGVkQ2xlYXJUaW1lb3V0ID0gZGVmYXVsdENsZWFyVGltZW91dDtcbiAgICAgICAgfVxuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgY2FjaGVkQ2xlYXJUaW1lb3V0ID0gZGVmYXVsdENsZWFyVGltZW91dDtcbiAgICB9XG59ICgpKVxuZnVuY3Rpb24gcnVuVGltZW91dChmdW4pIHtcbiAgICBpZiAoY2FjaGVkU2V0VGltZW91dCA9PT0gc2V0VGltZW91dCkge1xuICAgICAgICAvL25vcm1hbCBlbnZpcm9tZW50cyBpbiBzYW5lIHNpdHVhdGlvbnNcbiAgICAgICAgcmV0dXJuIHNldFRpbWVvdXQoZnVuLCAwKTtcbiAgICB9XG4gICAgLy8gaWYgc2V0VGltZW91dCB3YXNuJ3QgYXZhaWxhYmxlIGJ1dCB3YXMgbGF0dGVyIGRlZmluZWRcbiAgICBpZiAoKGNhY2hlZFNldFRpbWVvdXQgPT09IGRlZmF1bHRTZXRUaW1vdXQgfHwgIWNhY2hlZFNldFRpbWVvdXQpICYmIHNldFRpbWVvdXQpIHtcbiAgICAgICAgY2FjaGVkU2V0VGltZW91dCA9IHNldFRpbWVvdXQ7XG4gICAgICAgIHJldHVybiBzZXRUaW1lb3V0KGZ1biwgMCk7XG4gICAgfVxuICAgIHRyeSB7XG4gICAgICAgIC8vIHdoZW4gd2hlbiBzb21lYm9keSBoYXMgc2NyZXdlZCB3aXRoIHNldFRpbWVvdXQgYnV0IG5vIEkuRS4gbWFkZG5lc3NcbiAgICAgICAgcmV0dXJuIGNhY2hlZFNldFRpbWVvdXQoZnVuLCAwKTtcbiAgICB9IGNhdGNoKGUpe1xuICAgICAgICB0cnkge1xuICAgICAgICAgICAgLy8gV2hlbiB3ZSBhcmUgaW4gSS5FLiBidXQgdGhlIHNjcmlwdCBoYXMgYmVlbiBldmFsZWQgc28gSS5FLiBkb2Vzbid0IHRydXN0IHRoZSBnbG9iYWwgb2JqZWN0IHdoZW4gY2FsbGVkIG5vcm1hbGx5XG4gICAgICAgICAgICByZXR1cm4gY2FjaGVkU2V0VGltZW91dC5jYWxsKG51bGwsIGZ1biwgMCk7XG4gICAgICAgIH0gY2F0Y2goZSl7XG4gICAgICAgICAgICAvLyBzYW1lIGFzIGFib3ZlIGJ1dCB3aGVuIGl0J3MgYSB2ZXJzaW9uIG9mIEkuRS4gdGhhdCBtdXN0IGhhdmUgdGhlIGdsb2JhbCBvYmplY3QgZm9yICd0aGlzJywgaG9wZnVsbHkgb3VyIGNvbnRleHQgY29ycmVjdCBvdGhlcndpc2UgaXQgd2lsbCB0aHJvdyBhIGdsb2JhbCBlcnJvclxuICAgICAgICAgICAgcmV0dXJuIGNhY2hlZFNldFRpbWVvdXQuY2FsbCh0aGlzLCBmdW4sIDApO1xuICAgICAgICB9XG4gICAgfVxuXG5cbn1cbmZ1bmN0aW9uIHJ1bkNsZWFyVGltZW91dChtYXJrZXIpIHtcbiAgICBpZiAoY2FjaGVkQ2xlYXJUaW1lb3V0ID09PSBjbGVhclRpbWVvdXQpIHtcbiAgICAgICAgLy9ub3JtYWwgZW52aXJvbWVudHMgaW4gc2FuZSBzaXR1YXRpb25zXG4gICAgICAgIHJldHVybiBjbGVhclRpbWVvdXQobWFya2VyKTtcbiAgICB9XG4gICAgLy8gaWYgY2xlYXJUaW1lb3V0IHdhc24ndCBhdmFpbGFibGUgYnV0IHdhcyBsYXR0ZXIgZGVmaW5lZFxuICAgIGlmICgoY2FjaGVkQ2xlYXJUaW1lb3V0ID09PSBkZWZhdWx0Q2xlYXJUaW1lb3V0IHx8ICFjYWNoZWRDbGVhclRpbWVvdXQpICYmIGNsZWFyVGltZW91dCkge1xuICAgICAgICBjYWNoZWRDbGVhclRpbWVvdXQgPSBjbGVhclRpbWVvdXQ7XG4gICAgICAgIHJldHVybiBjbGVhclRpbWVvdXQobWFya2VyKTtcbiAgICB9XG4gICAgdHJ5IHtcbiAgICAgICAgLy8gd2hlbiB3aGVuIHNvbWVib2R5IGhhcyBzY3Jld2VkIHdpdGggc2V0VGltZW91dCBidXQgbm8gSS5FLiBtYWRkbmVzc1xuICAgICAgICByZXR1cm4gY2FjaGVkQ2xlYXJUaW1lb3V0KG1hcmtlcik7XG4gICAgfSBjYXRjaCAoZSl7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgICAvLyBXaGVuIHdlIGFyZSBpbiBJLkUuIGJ1dCB0aGUgc2NyaXB0IGhhcyBiZWVuIGV2YWxlZCBzbyBJLkUuIGRvZXNuJ3QgIHRydXN0IHRoZSBnbG9iYWwgb2JqZWN0IHdoZW4gY2FsbGVkIG5vcm1hbGx5XG4gICAgICAgICAgICByZXR1cm4gY2FjaGVkQ2xlYXJUaW1lb3V0LmNhbGwobnVsbCwgbWFya2VyKTtcbiAgICAgICAgfSBjYXRjaCAoZSl7XG4gICAgICAgICAgICAvLyBzYW1lIGFzIGFib3ZlIGJ1dCB3aGVuIGl0J3MgYSB2ZXJzaW9uIG9mIEkuRS4gdGhhdCBtdXN0IGhhdmUgdGhlIGdsb2JhbCBvYmplY3QgZm9yICd0aGlzJywgaG9wZnVsbHkgb3VyIGNvbnRleHQgY29ycmVjdCBvdGhlcndpc2UgaXQgd2lsbCB0aHJvdyBhIGdsb2JhbCBlcnJvci5cbiAgICAgICAgICAgIC8vIFNvbWUgdmVyc2lvbnMgb2YgSS5FLiBoYXZlIGRpZmZlcmVudCBydWxlcyBmb3IgY2xlYXJUaW1lb3V0IHZzIHNldFRpbWVvdXRcbiAgICAgICAgICAgIHJldHVybiBjYWNoZWRDbGVhclRpbWVvdXQuY2FsbCh0aGlzLCBtYXJrZXIpO1xuICAgICAgICB9XG4gICAgfVxuXG5cblxufVxudmFyIHF1ZXVlID0gW107XG52YXIgZHJhaW5pbmcgPSBmYWxzZTtcbnZhciBjdXJyZW50UXVldWU7XG52YXIgcXVldWVJbmRleCA9IC0xO1xuXG5mdW5jdGlvbiBjbGVhblVwTmV4dFRpY2soKSB7XG4gICAgaWYgKCFkcmFpbmluZyB8fCAhY3VycmVudFF1ZXVlKSB7XG4gICAgICAgIHJldHVybjtcbiAgICB9XG4gICAgZHJhaW5pbmcgPSBmYWxzZTtcbiAgICBpZiAoY3VycmVudFF1ZXVlLmxlbmd0aCkge1xuICAgICAgICBxdWV1ZSA9IGN1cnJlbnRRdWV1ZS5jb25jYXQocXVldWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICAgIHF1ZXVlSW5kZXggPSAtMTtcbiAgICB9XG4gICAgaWYgKHF1ZXVlLmxlbmd0aCkge1xuICAgICAgICBkcmFpblF1ZXVlKCk7XG4gICAgfVxufVxuXG5mdW5jdGlvbiBkcmFpblF1ZXVlKCkge1xuICAgIGlmIChkcmFpbmluZykge1xuICAgICAgICByZXR1cm47XG4gICAgfVxuICAgIHZhciB0aW1lb3V0ID0gcnVuVGltZW91dChjbGVhblVwTmV4dFRpY2spO1xuICAgIGRyYWluaW5nID0gdHJ1ZTtcblxuICAgIHZhciBsZW4gPSBxdWV1ZS5sZW5ndGg7XG4gICAgd2hpbGUobGVuKSB7XG4gICAgICAgIGN1cnJlbnRRdWV1ZSA9IHF1ZXVlO1xuICAgICAgICBxdWV1ZSA9IFtdO1xuICAgICAgICB3aGlsZSAoKytxdWV1ZUluZGV4IDwgbGVuKSB7XG4gICAgICAgICAgICBpZiAoY3VycmVudFF1ZXVlKSB7XG4gICAgICAgICAgICAgICAgY3VycmVudFF1ZXVlW3F1ZXVlSW5kZXhdLnJ1bigpO1xuICAgICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHF1ZXVlSW5kZXggPSAtMTtcbiAgICAgICAgbGVuID0gcXVldWUubGVuZ3RoO1xuICAgIH1cbiAgICBjdXJyZW50UXVldWUgPSBudWxsO1xuICAgIGRyYWluaW5nID0gZmFsc2U7XG4gICAgcnVuQ2xlYXJUaW1lb3V0KHRpbWVvdXQpO1xufVxuXG5wcm9jZXNzLm5leHRUaWNrID0gZnVuY3Rpb24gKGZ1bikge1xuICAgIHZhciBhcmdzID0gbmV3IEFycmF5KGFyZ3VtZW50cy5sZW5ndGggLSAxKTtcbiAgICBpZiAoYXJndW1lbnRzLmxlbmd0aCA+IDEpIHtcbiAgICAgICAgZm9yICh2YXIgaSA9IDE7IGkgPCBhcmd1bWVudHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgICAgICB9XG4gICAgfVxuICAgIHF1ZXVlLnB1c2gobmV3IEl0ZW0oZnVuLCBhcmdzKSk7XG4gICAgaWYgKHF1ZXVlLmxlbmd0aCA9PT0gMSAmJiAhZHJhaW5pbmcpIHtcbiAgICAgICAgcnVuVGltZW91dChkcmFpblF1ZXVlKTtcbiAgICB9XG59O1xuXG4vLyB2OCBsaWtlcyBwcmVkaWN0aWJsZSBvYmplY3RzXG5mdW5jdGlvbiBJdGVtKGZ1biwgYXJyYXkpIHtcbiAgICB0aGlzLmZ1biA9IGZ1bjtcbiAgICB0aGlzLmFycmF5ID0gYXJyYXk7XG59XG5JdGVtLnByb3RvdHlwZS5ydW4gPSBmdW5jdGlvbiAoKSB7XG4gICAgdGhpcy5mdW4uYXBwbHkobnVsbCwgdGhpcy5hcnJheSk7XG59O1xucHJvY2Vzcy50aXRsZSA9ICdicm93c2VyJztcbnByb2Nlc3MuYnJvd3NlciA9IHRydWU7XG5wcm9jZXNzLmVudiA9IHt9O1xucHJvY2Vzcy5hcmd2ID0gW107XG5wcm9jZXNzLnZlcnNpb24gPSAnJzsgLy8gZW1wdHkgc3RyaW5nIHRvIGF2b2lkIHJlZ2V4cCBpc3N1ZXNcbnByb2Nlc3MudmVyc2lvbnMgPSB7fTtcblxuZnVuY3Rpb24gbm9vcCgpIHt9XG5cbnByb2Nlc3Mub24gPSBub29wO1xucHJvY2Vzcy5hZGRMaXN0ZW5lciA9IG5vb3A7XG5wcm9jZXNzLm9uY2UgPSBub29wO1xucHJvY2Vzcy5vZmYgPSBub29wO1xucHJvY2Vzcy5yZW1vdmVMaXN0ZW5lciA9IG5vb3A7XG5wcm9jZXNzLnJlbW92ZUFsbExpc3RlbmVycyA9IG5vb3A7XG5wcm9jZXNzLmVtaXQgPSBub29wO1xucHJvY2Vzcy5wcmVwZW5kTGlzdGVuZXIgPSBub29wO1xucHJvY2Vzcy5wcmVwZW5kT25jZUxpc3RlbmVyID0gbm9vcDtcblxucHJvY2Vzcy5saXN0ZW5lcnMgPSBmdW5jdGlvbiAobmFtZSkgeyByZXR1cm4gW10gfVxuXG5wcm9jZXNzLmJpbmRpbmcgPSBmdW5jdGlvbiAobmFtZSkge1xuICAgIHRocm93IG5ldyBFcnJvcigncHJvY2Vzcy5iaW5kaW5nIGlzIG5vdCBzdXBwb3J0ZWQnKTtcbn07XG5cbnByb2Nlc3MuY3dkID0gZnVuY3Rpb24gKCkgeyByZXR1cm4gJy8nIH07XG5wcm9jZXNzLmNoZGlyID0gZnVuY3Rpb24gKGRpcikge1xuICAgIHRocm93IG5ldyBFcnJvcigncHJvY2Vzcy5jaGRpciBpcyBub3Qgc3VwcG9ydGVkJyk7XG59O1xucHJvY2Vzcy51bWFzayA9IGZ1bmN0aW9uKCkgeyByZXR1cm4gMDsgfTtcbiIsInZhciBub3cgPSByZXF1aXJlKCdwZXJmb3JtYW5jZS1ub3cnKVxuICAsIHJvb3QgPSB0eXBlb2Ygd2luZG93ID09PSAndW5kZWZpbmVkJyA/IGdsb2JhbCA6IHdpbmRvd1xuICAsIHZlbmRvcnMgPSBbJ21veicsICd3ZWJraXQnXVxuICAsIHN1ZmZpeCA9ICdBbmltYXRpb25GcmFtZSdcbiAgLCByYWYgPSByb290WydyZXF1ZXN0JyArIHN1ZmZpeF1cbiAgLCBjYWYgPSByb290WydjYW5jZWwnICsgc3VmZml4XSB8fCByb290WydjYW5jZWxSZXF1ZXN0JyArIHN1ZmZpeF1cblxuZm9yKHZhciBpID0gMDsgIXJhZiAmJiBpIDwgdmVuZG9ycy5sZW5ndGg7IGkrKykge1xuICByYWYgPSByb290W3ZlbmRvcnNbaV0gKyAnUmVxdWVzdCcgKyBzdWZmaXhdXG4gIGNhZiA9IHJvb3RbdmVuZG9yc1tpXSArICdDYW5jZWwnICsgc3VmZml4XVxuICAgICAgfHwgcm9vdFt2ZW5kb3JzW2ldICsgJ0NhbmNlbFJlcXVlc3QnICsgc3VmZml4XVxufVxuXG4vLyBTb21lIHZlcnNpb25zIG9mIEZGIGhhdmUgckFGIGJ1dCBub3QgY0FGXG5pZighcmFmIHx8ICFjYWYpIHtcbiAgdmFyIGxhc3QgPSAwXG4gICAgLCBpZCA9IDBcbiAgICAsIHF1ZXVlID0gW11cbiAgICAsIGZyYW1lRHVyYXRpb24gPSAxMDAwIC8gNjBcblxuICByYWYgPSBmdW5jdGlvbihjYWxsYmFjaykge1xuICAgIGlmKHF1ZXVlLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdmFyIF9ub3cgPSBub3coKVxuICAgICAgICAsIG5leHQgPSBNYXRoLm1heCgwLCBmcmFtZUR1cmF0aW9uIC0gKF9ub3cgLSBsYXN0KSlcbiAgICAgIGxhc3QgPSBuZXh0ICsgX25vd1xuICAgICAgc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgdmFyIGNwID0gcXVldWUuc2xpY2UoMClcbiAgICAgICAgLy8gQ2xlYXIgcXVldWUgaGVyZSB0byBwcmV2ZW50XG4gICAgICAgIC8vIGNhbGxiYWNrcyBmcm9tIGFwcGVuZGluZyBsaXN0ZW5lcnNcbiAgICAgICAgLy8gdG8gdGhlIGN1cnJlbnQgZnJhbWUncyBxdWV1ZVxuICAgICAgICBxdWV1ZS5sZW5ndGggPSAwXG4gICAgICAgIGZvcih2YXIgaSA9IDA7IGkgPCBjcC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmKCFjcFtpXS5jYW5jZWxsZWQpIHtcbiAgICAgICAgICAgIHRyeXtcbiAgICAgICAgICAgICAgY3BbaV0uY2FsbGJhY2sobGFzdClcbiAgICAgICAgICAgIH0gY2F0Y2goZSkge1xuICAgICAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkgeyB0aHJvdyBlIH0sIDApXG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9LCBNYXRoLnJvdW5kKG5leHQpKVxuICAgIH1cbiAgICBxdWV1ZS5wdXNoKHtcbiAgICAgIGhhbmRsZTogKytpZCxcbiAgICAgIGNhbGxiYWNrOiBjYWxsYmFjayxcbiAgICAgIGNhbmNlbGxlZDogZmFsc2VcbiAgICB9KVxuICAgIHJldHVybiBpZFxuICB9XG5cbiAgY2FmID0gZnVuY3Rpb24oaGFuZGxlKSB7XG4gICAgZm9yKHZhciBpID0gMDsgaSA8IHF1ZXVlLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZihxdWV1ZVtpXS5oYW5kbGUgPT09IGhhbmRsZSkge1xuICAgICAgICBxdWV1ZVtpXS5jYW5jZWxsZWQgPSB0cnVlXG4gICAgICB9XG4gICAgfVxuICB9XG59XG5cbm1vZHVsZS5leHBvcnRzID0gZnVuY3Rpb24oZm4pIHtcbiAgLy8gV3JhcCBpbiBhIG5ldyBmdW5jdGlvbiB0byBwcmV2ZW50XG4gIC8vIGBjYW5jZWxgIHBvdGVudGlhbGx5IGJlaW5nIGFzc2lnbmVkXG4gIC8vIHRvIHRoZSBuYXRpdmUgckFGIGZ1bmN0aW9uXG4gIHJldHVybiByYWYuY2FsbChyb290LCBmbilcbn1cbm1vZHVsZS5leHBvcnRzLmNhbmNlbCA9IGZ1bmN0aW9uKCkge1xuICBjYWYuYXBwbHkocm9vdCwgYXJndW1lbnRzKVxufVxubW9kdWxlLmV4cG9ydHMucG9seWZpbGwgPSBmdW5jdGlvbihvYmplY3QpIHtcbiAgaWYgKCFvYmplY3QpIHtcbiAgICBvYmplY3QgPSByb290O1xuICB9XG4gIG9iamVjdC5yZXF1ZXN0QW5pbWF0aW9uRnJhbWUgPSByYWZcbiAgb2JqZWN0LmNhbmNlbEFuaW1hdGlvbkZyYW1lID0gY2FmXG59XG4iXX0=
