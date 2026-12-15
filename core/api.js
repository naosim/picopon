/**
 * Compact 3x5 bitmap font glyphs (each row is 3 bits MSB-left).
 * Covers printable ASCII 32-95 (lowercase letters map to uppercase).
 */
const FONT_3X5 = {
  ' ': [0b000, 0b000, 0b000, 0b000, 0b000],
  '!': [0b010, 0b010, 0b010, 0b000, 0b010],
  '"': [0b101, 0b101, 0b000, 0b000, 0b000],
  '#': [0b101, 0b111, 0b101, 0b111, 0b101],
  '$': [0b111, 0b110, 0b111, 0b011, 0b111],
  '%': [0b101, 0b001, 0b010, 0b100, 0b101],
  '&': [0b010, 0b101, 0b010, 0b101, 0b011],
  "'": [0b010, 0b010, 0b000, 0b000, 0b000],
  '(': [0b001, 0b010, 0b010, 0b010, 0b001],
  ')': [0b100, 0b010, 0b010, 0b010, 0b100],
  '*': [0b101, 0b010, 0b111, 0b010, 0b101],
  '+': [0b000, 0b010, 0b111, 0b010, 0b000],
  ',': [0b000, 0b000, 0b000, 0b010, 0b100],
  '-': [0b000, 0b000, 0b111, 0b000, 0b000],
  '.': [0b000, 0b000, 0b000, 0b000, 0b010],
  '/': [0b001, 0b001, 0b010, 0b100, 0b100],
  '0': [0b111, 0b101, 0b101, 0b101, 0b111],
  '1': [0b010, 0b110, 0b010, 0b010, 0b111],
  '2': [0b111, 0b001, 0b111, 0b100, 0b111],
  '3': [0b111, 0b001, 0b111, 0b001, 0b111],
  '4': [0b101, 0b101, 0b111, 0b001, 0b001],
  '5': [0b111, 0b100, 0b111, 0b001, 0b111],
  '6': [0b111, 0b100, 0b111, 0b101, 0b111],
  '7': [0b111, 0b001, 0b001, 0b010, 0b010],
  '8': [0b111, 0b101, 0b111, 0b101, 0b111],
  '9': [0b111, 0b101, 0b111, 0b001, 0b111],
  ':': [0b000, 0b010, 0b000, 0b010, 0b000],
  ';': [0b000, 0b010, 0b000, 0b010, 0b100],
  '<': [0b001, 0b010, 0b100, 0b010, 0b001],
  '=': [0b000, 0b111, 0b000, 0b111, 0b000],
  '>': [0b100, 0b010, 0b001, 0b010, 0b100],
  '?': [0b111, 0b001, 0b010, 0b000, 0b010],
  '@': [0b111, 0b101, 0b111, 0b100, 0b111],
  A: [0b010, 0b101, 0b111, 0b101, 0b101],
  B: [0b110, 0b101, 0b110, 0b101, 0b110],
  C: [0b011, 0b100, 0b100, 0b100, 0b011],
  D: [0b110, 0b101, 0b101, 0b101, 0b110],
  E: [0b111, 0b100, 0b110, 0b100, 0b111],
  F: [0b111, 0b100, 0b110, 0b100, 0b100],
  G: [0b011, 0b100, 0b101, 0b101, 0b011],
  H: [0b101, 0b101, 0b111, 0b101, 0b101],
  I: [0b111, 0b010, 0b010, 0b010, 0b111],
  J: [0b001, 0b001, 0b001, 0b101, 0b010],
  K: [0b101, 0b101, 0b110, 0b101, 0b101],
  L: [0b100, 0b100, 0b100, 0b100, 0b111],
  M: [0b101, 0b111, 0b111, 0b101, 0b101],
  N: [0b101, 0b111, 0b111, 0b111, 0b101],
  O: [0b111, 0b101, 0b101, 0b101, 0b111],
  P: [0b111, 0b101, 0b111, 0b100, 0b100],
  Q: [0b111, 0b101, 0b101, 0b111, 0b001],
  R: [0b110, 0b101, 0b110, 0b101, 0b101],
  S: [0b011, 0b100, 0b010, 0b001, 0b110],
  T: [0b111, 0b010, 0b010, 0b010, 0b010],
  U: [0b101, 0b101, 0b101, 0b101, 0b111],
  V: [0b101, 0b101, 0b101, 0b101, 0b010],
  W: [0b101, 0b101, 0b111, 0b111, 0b101],
  X: [0b101, 0b101, 0b010, 0b101, 0b101],
  Y: [0b101, 0b101, 0b010, 0b010, 0b010],
  Z: [0b111, 0b001, 0b010, 0b100, 0b111],
  '[': [0b110, 0b100, 0b100, 0b100, 0b110],
  '\\': [0b100, 0b100, 0b010, 0b001, 0b001],
  ']': [0b011, 0b001, 0b001, 0b001, 0b011],
  '^': [0b010, 0b101, 0b000, 0b000, 0b000],
  _: [0b000, 0b000, 0b000, 0b000, 0b111],
  '{': [0b011, 0b010, 0b100, 0b010, 0b011],
  '|': [0b010, 0b010, 0b010, 0b010, 0b010],
  '}': [0b110, 0b010, 0b001, 0b010, 0b110],
  '~': [0b000, 0b010, 0b101, 0b000, 0b000],
};

/**
 * Default built-in 8x8 sprites (0 is transparent).
 * Users can override or add sprites via sprdata(n, rows).
 */
const DEFAULT_SPRITES = [
  // 0: Hero character (white/blue/peach)
  [
    '00777700',
    '07c77c70',
    '07ffff70',
    '00cccc00',
    '0cc88cc0',
    '00cccc00',
    '00400400',
    '04400440',
  ],
  // 1: Star / Coin (yellow/orange)
  [
    '000aa000',
    '00aaaa00',
    '0aaaaaa0',
    'aa9aa9aa',
    'aaaaaaaa',
    '0aa99aa0',
    '00aaaa00',
    '000aa000',
  ],
  // 2: Slime enemy (red/pink)
  [
    '00000000',
    '00888800',
    '08888880',
    '88708708',
    '88888888',
    '88e88e88',
    '88888888',
    '08888880',
  ],
  // 3: Heart (red/white)
  [
    '00000000',
    '08800880',
    '87888888',
    '88888888',
    '88888888',
    '08888880',
    '00888800',
    '00088000',
  ],
  // 4: Brick tile (brown/orange)
  [
    '44444444',
    '49944994',
    '49444944',
    '44444444',
    '44994499',
    '44944494',
    '44444444',
    '55555555',
  ],
  // 5: Spaceship (light gray / blue / red)
  [
    '00077000',
    '007cc700',
    '007cc700',
    '06677660',
    '66777766',
    '68777786',
    '08077080',
    '00099000',
  ],
  // 6: Gem / Diamond (green/white)
  [
    '00bbbb00',
    '0b7bbbb0',
    'b7bbbbb3',
    'bbbbbbb3',
    '0bbbbb30',
    '00bbb300',
    '000b3000',
    '00000000',
  ],
  // 7: Bomb / Spike (dark gray / red)
  [
    '00009a00',
    '00050000',
    '00555500',
    '05655550',
    '55558555',
    '55555555',
    '05555550',
    '00555500',
  ],
];

function parseSpriteRows(rows) {
  const buf = new Uint8Array(64);
  for (let y = 0; y < 8; y++) {
    const row = rows[y] || '';
    for (let x = 0; x < 8; x++) {
      const ch = row[x] || '0';
      const val = parseInt(ch, 16);
      buf[y * 8 + x] = Number.isNaN(val) ? 0 : val & 0x0f;
    }
  }
  return buf;
}

export const MATH_HELPERS = Object.freeze({
  flr: Math.floor,
  abs: Math.abs,
  min: Math.min,
  max: Math.max,
  sqrt: Math.sqrt,
  sin: Math.sin,
  cos: Math.cos,
  rnd(max = 1) {
    return Math.random() * max;
  },
  mid(a, b, c) {
    return Math.max(a, Math.min(b, c));
  },
  sgn(n) {
    return n > 0 ? 1 : n < 0 ? -1 : 0;
  },
});

function isPlainOrArray(val) {
  if (val === null || typeof val !== 'object') return false;
  if (Array.isArray(val)) return true;
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
}

/**
 * Create a read-only snapshot for draw() without exposing mutable references to
 * the state used by subsequent update() calls.
 */
export function createReadOnlyState(root) {
  if (!isPlainOrArray(root)) return root;
  const cache = new WeakMap();

  function clone(target) {
    if (!isPlainOrArray(target)) return target;
    const existing = cache.get(target);
    if (existing) return existing;

    const snapshot = Array.isArray(target)
      ? []
      : Object.create(Object.getPrototypeOf(target));
    cache.set(target, snapshot);

    for (const key of Reflect.ownKeys(target)) {
      if (Array.isArray(target) && key === 'length') continue;
      const descriptor = Object.getOwnPropertyDescriptor(target, key);
      if (!descriptor) continue;
      Object.defineProperty(snapshot, key, {
        value: clone(target[key]),
        enumerable: descriptor.enumerable,
        writable: true,
        configurable: true,
      });
    }

    return Object.freeze(snapshot);
  }

  return clone(root);
}

/**
 * Create the drawing-only API object bound to VRAM (no input or audio access).
 */
export function createDrawAPI(vram) {
  let currentColor = 7;
  const sprites = new Map();

  for (let i = 0; i < DEFAULT_SPRITES.length; i++) {
    sprites.set(i, parseSpriteRows(DEFAULT_SPRITES[i]));
  }

  function resolveColor(col) {
    if (col !== undefined && col !== null) {
      currentColor = Math.floor(col) & 0x0f;
    }
    return currentColor;
  }

  function hline(x0, x1, y, c) {
    const iy = Math.floor(y);
    if (iy < 0 || iy >= vram.height) return;
    const start = Math.max(0, Math.floor(Math.min(x0, x1)));
    const end = Math.min(vram.width - 1, Math.floor(Math.max(x0, x1)));
    for (let x = start; x <= end; x++) {
      vram.pset(x, iy, c);
    }
  }

  return Object.freeze({
    cls(col = 0) {
      vram.clear(col);
    },

    color(col = 7) {
      currentColor = Math.floor(col) & 0x0f;
      return currentColor;
    },

    pset(x, y, col) {
      const c = resolveColor(col);
      vram.pset(x, y, c);
    },

    pget(x, y) {
      return vram.pget(x, y);
    },

    line(x0, y0, x1, y1, col) {
      const c = resolveColor(col);
      let ix0 = Math.floor(x0);
      let iy0 = Math.floor(y0);
      const ix1 = Math.floor(x1);
      const iy1 = Math.floor(y1);

      const dx = Math.abs(ix1 - ix0);
      const sx = ix0 < ix1 ? 1 : -1;
      const dy = -Math.abs(iy1 - iy0);
      const sy = iy0 < iy1 ? 1 : -1;
      let err = dx + dy;

      while (true) {
        vram.pset(ix0, iy0, c);
        if (ix0 === ix1 && iy0 === iy1) break;
        const e2 = 2 * err;
        if (e2 >= dy) {
          err += dy;
          ix0 += sx;
        }
        if (e2 <= dx) {
          err += dx;
          iy0 += sy;
        }
      }
    },

    rect(x, y, w, h, col) {
      const c = resolveColor(col);
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      const iw = Math.floor(w);
      const ih = Math.floor(h);
      if (iw <= 0 || ih <= 0) return;

      const x2 = ix + iw - 1;
      const y2 = iy + ih - 1;
      hline(ix, x2, iy, c);
      hline(ix, x2, y2, c);
      for (let py = iy + 1; py < y2; py++) {
        vram.pset(ix, py, c);
        vram.pset(x2, py, c);
      }
    },

    rectfill(x, y, w, h, col) {
      const c = resolveColor(col);
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      const iw = Math.floor(w);
      const ih = Math.floor(h);
      if (iw <= 0 || ih <= 0) return;

      const xStart = Math.max(0, ix);
      const xEnd = Math.min(vram.width - 1, ix + iw - 1);
      const yStart = Math.max(0, iy);
      const yEnd = Math.min(vram.height - 1, iy + ih - 1);

      for (let py = yStart; py <= yEnd; py++) {
        for (let px = xStart; px <= xEnd; px++) {
          vram.pset(px, py, c);
        }
      }
    },

    circ(x, y, r, col) {
      const c = resolveColor(col);
      const cx = Math.floor(x);
      const cy = Math.floor(y);
      const ir = Math.floor(r);
      if (ir < 0) return;
      if (ir === 0) {
        vram.pset(cx, cy, c);
        return;
      }

      let px = ir;
      let py = 0;
      let err = 1 - px;
      while (px >= py) {
        vram.pset(cx + px, cy + py, c);
        vram.pset(cx + py, cy + px, c);
        vram.pset(cx - py, cy + px, c);
        vram.pset(cx - px, cy + py, c);
        vram.pset(cx - px, cy - py, c);
        vram.pset(cx - py, cy - px, c);
        vram.pset(cx + py, cy - px, c);
        vram.pset(cx + px, cy - py, c);
        py++;
        if (err < 0) {
          err += 2 * py + 1;
        } else {
          px--;
          err += 2 * (py - px) + 1;
        }
      }
    },

    circfill(x, y, r, col) {
      const c = resolveColor(col);
      const cx = Math.floor(x);
      const cy = Math.floor(y);
      const ir = Math.floor(r);
      if (ir < 0) return;
      if (ir === 0) {
        vram.pset(cx, cy, c);
        return;
      }

      let px = ir;
      let py = 0;
      let err = 1 - px;
      while (px >= py) {
        hline(cx - px, cx + px, cy + py, c);
        hline(cx - px, cx + px, cy - py, c);
        hline(cx - py, cx + py, cy + px, c);
        hline(cx - py, cx + py, cy - px, c);
        py++;
        if (err < 0) {
          err += 2 * py + 1;
        } else {
          px--;
          err += 2 * (py - px) + 1;
        }
      }
    },

    spr(n, x, y, flipX = false, flipY = false, transparent = 0) {
      const sprite = sprites.get(Math.floor(n));
      if (!sprite) return;
      const ix = Math.floor(x);
      const iy = Math.floor(y);
      for (let sy = 0; sy < 8; sy++) {
        const srcY = flipY ? 7 - sy : sy;
        for (let sx = 0; sx < 8; sx++) {
          const srcX = flipX ? 7 - sx : sx;
          const col = sprite[srcY * 8 + srcX];
          if (col !== transparent) {
            vram.pset(ix + sx, iy + sy, col);
          }
        }
      }
    },

    sprdata(n, rows) {
      const idx = Math.floor(n);
      if (idx < 0 || !Array.isArray(rows)) return;
      sprites.set(idx, parseSpriteRows(rows));
    },

    print(str, x = 0, y = 0, col) {
      const c = resolveColor(col);
      const text = String(str ?? '');
      let cursorX = Math.floor(x);
      let cursorY = Math.floor(y);
      const startX = cursorX;

      for (let i = 0; i < text.length; i++) {
        const raw = text[i];
        if (raw === '\n') {
          cursorX = startX;
          cursorY += 6;
          continue;
        }
        const ch = raw.toUpperCase();
        const glyph = FONT_3X5[ch] || FONT_3X5[' '];
        for (let row = 0; row < 5; row++) {
          const bits = glyph[row];
          for (let colBit = 0; colBit < 3; colBit++) {
            if (bits & (1 << (2 - colBit))) {
              vram.pset(cursorX + colBit, cursorY + row, c);
            }
          }
        }
        cursorX += 4;
      }
    },
  });
}

/**
 * Create a read-only input facade passed to logic.update(state, input, world).
 */
export function createInputView(input) {
  return Object.freeze({
    btn(i) {
      return input.btn(i);
    },
    btnp(i) {
      return input.btnp(i);
    },
  });
}

/**
 * Create immutable world metadata passed to init, update, and draw.
 */
export function createWorld(width, height, fps) {
  return Object.freeze({ width, height, fps });
}

/**
 * Compile Logic script (init / update).
 * Intentionally excludes drawApi and audioApi to prevent side effects in logic.
 */
export function compileLogic(code) {
  const keys = Object.keys(MATH_HELPERS);
  const values = keys.map((k) => MATH_HELPERS[k]);
  const wrapped = `"use strict";\n${code}\nreturn {\n  init: typeof init === 'function' ? init : null,\n  update: typeof update === 'function' ? update : null,\n};`;
  const factory = new Function(...keys, wrapped);
  return factory(...values);
}

/**
 * Compile Draw script (draw).
 * Exposes math helpers and drawApi (for top-level sprdata definitions),
 * without input or audio APIs.
 */
export function compileDraw(code, drawApi) {
  const keys = [...Object.keys(MATH_HELPERS), 'drawApi'];
  const values = [...Object.keys(MATH_HELPERS).map((k) => MATH_HELPERS[k]), drawApi];
  const wrapped = `"use strict";\n${code}\nreturn {\n  draw: typeof draw === 'function' ? draw : null,\n};`;
  const factory = new Function(...keys, wrapped);
  return factory(...values);
}
