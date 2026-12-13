export const SCREEN_WIDTH = 128;
export const SCREEN_HEIGHT = 128;
export const VRAM_SIZE = SCREEN_WIDTH * SCREEN_HEIGHT;

/**
 * Classic 16-color fantasy console palette (RGB).
 */
export const PALETTE = Object.freeze([
  [0, 0, 0],       // 0: Black
  [29, 43, 83],    // 1: Dark Blue
  [126, 37, 83],   // 2: Dark Purple
  [0, 135, 81],    // 3: Dark Green
  [171, 82, 54],   // 4: Brown
  [95, 87, 79],    // 5: Dark Gray
  [194, 195, 199], // 6: Light Gray
  [255, 241, 232], // 7: White
  [255, 0, 77],    // 8: Red
  [255, 163, 0],   // 9: Orange
  [255, 236, 39],  // 10: Yellow
  [0, 228, 54],    // 11: Green
  [41, 173, 255],  // 12: Blue
  [131, 118, 156], // 13: Indigo
  [255, 119, 168], // 14: Pink
  [255, 204, 170], // 15: Peach
]);

const PALETTE_U32 = new Uint32Array(PALETTE.length);
const IS_LITTLE_ENDIAN = (() => {
  const buf = new ArrayBuffer(4);
  new DataView(buf).setUint32(0, 0x01020304, true);
  return new Uint8Array(buf)[0] === 0x04;
})();

for (let i = 0; i < PALETTE.length; i++) {
  const [r, g, b] = PALETTE[i];
  PALETTE_U32[i] = IS_LITTLE_ENDIAN
    ? (0xff << 24) | (b << 16) | (g << 8) | r
    : (r << 24) | (g << 16) | (b << 8) | 0xff;
}

/**
 * Virtual 128x128 4-bit indexed color video memory.
 */
export class VRAM {
  constructor() {
    this.width = SCREEN_WIDTH;
    this.height = SCREEN_HEIGHT;
    this.buffer = new Uint8Array(VRAM_SIZE);
  }

  /**
   * Fill entire screen with a palette color index (0-15).
   */
  clear(col = 0) {
    this.buffer.fill(col & 0x0f);
  }

  /**
   * Set pixel at integer coordinates (x, y) to palette color (0-15).
   */
  pset(x, y, col) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) {
      return;
    }
    this.buffer[iy * this.width + ix] = col & 0x0f;
  }

  /**
   * Get palette color index at (x, y). Returns 0 when out of bounds.
   */
  pget(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) {
      return 0;
    }
    return this.buffer[iy * this.width + ix];
  }

  /**
   * Convert indexed VRAM buffer into an ImageData RGBA buffer.
   */
  renderToImageData(imageData) {
    const dst32 = new Uint32Array(
      imageData.data.buffer,
      imageData.data.byteOffset,
      VRAM_SIZE
    );
    const src = this.buffer;
    for (let i = 0; i < VRAM_SIZE; i++) {
      dst32[i] = PALETTE_U32[src[i] & 0x0f];
    }
  }

  /**
   * Blit VRAM contents onto a 2D canvas rendering context.
   */
  renderToCanvas(ctx, imageData) {
    this.renderToImageData(imageData);
    ctx.putImageData(imageData, 0, 0);
  }
}
