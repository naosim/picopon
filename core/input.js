export const BTN_LEFT = 0;
export const BTN_RIGHT = 1;
export const BTN_UP = 2;
export const BTN_DOWN = 3;
export const BTN_A = 4;
export const BTN_B = 5;

const KEY_MAP = Object.freeze({
  ArrowLeft: 1 << BTN_LEFT,
  ArrowRight: 1 << BTN_RIGHT,
  ArrowUp: 1 << BTN_UP,
  ArrowDown: 1 << BTN_DOWN,
  KeyZ: 1 << BTN_A,
  KeyC: 1 << BTN_A,
  KeyX: 1 << BTN_B,
  KeyV: 1 << BTN_B,
});

const STICK_DEADZONE = 0.4;

/**
 * Integrates virtual touch gamepad, physical Gamepad API, and keyboard inputs
 * into a unified 6-bit button mask (0:LEFT, 1:RIGHT, 2:UP, 3:DOWN, 4:A, 5:B).
 */
export class InputManager {
  constructor(options = {}) {
    this.currMask = 0;
    this.prevMask = 0;
    this.keyboardMask = 0;
    this.gamepadMask = 0;
    this.virtualMask = 0;
    this.pendingMask = 0;

    this.pointerMasks = new Map();
    this.onFirstInteraction = options.onFirstInteraction || null;
    this.shouldCaptureKeyboard = options.shouldCaptureKeyboard || (() => true);

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onBlur = this._handleBlur.bind(this);
    this._attachedElements = [];
  }

  /**
   * Attach global keyboard and focus listeners.
   */
  attachKeyboard(target = typeof window !== 'undefined' ? window : null) {
    if (!target) return;
    target.addEventListener('keydown', this._onKeyDown);
    target.addEventListener('keyup', this._onKeyUp);
    target.addEventListener('blur', this._onBlur);
    this._keyboardTarget = target;
  }

  detachKeyboard() {
    if (!this._keyboardTarget) return;
    this._keyboardTarget.removeEventListener('keydown', this._onKeyDown);
    this._keyboardTarget.removeEventListener('keyup', this._onKeyUp);
    this._keyboardTarget.removeEventListener('blur', this._onBlur);
    this._keyboardTarget = null;
  }

  /**
   * Bind virtual D-pad and A/B button DOM elements using Pointer Events.
   */
  bindVirtualPad({ dpadEl, btnAEl, btnBEl, dirIndicators = {} }) {
    this._dirIndicators = dirIndicators;
    this._btnAEl = btnAEl;
    this._btnBEl = btnBEl;

    if (dpadEl) {
      const updateDpadPointer = (e) => {
        const rect = dpadEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const radius = Math.min(rect.width, rect.height) / 2 || 1;
        const nx = (e.clientX - cx) / radius;
        const ny = (e.clientY - cy) / radius;
        const dist = Math.hypot(nx, ny);

        let mask = 0;
        if (dist >= 0.16) {
          if (nx < -0.35) mask |= 1 << BTN_LEFT;
          if (nx > 0.35) mask |= 1 << BTN_RIGHT;
          if (ny < -0.35) mask |= 1 << BTN_UP;
          if (ny > 0.35) mask |= 1 << BTN_DOWN;
        }
        this._setPointerMask(e.pointerId, mask);
      };

      const clearPointer = (e) => {
        this._deletePointerMask(e.pointerId);
      };

      dpadEl.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        this._notifyInteraction();
        if (dpadEl.setPointerCapture) {
          try {
            dpadEl.setPointerCapture(e.pointerId);
          } catch {
            // Ignore capture errors on synthetic events
          }
        }
        updateDpadPointer(e);
      });
      dpadEl.addEventListener('pointermove', (e) => {
        if (!this.pointerMasks.has(e.pointerId)) return;
        e.preventDefault();
        updateDpadPointer(e);
      });
      dpadEl.addEventListener('pointerup', clearPointer);
      dpadEl.addEventListener('pointercancel', clearPointer);
      dpadEl.addEventListener('lostpointercapture', clearPointer);
    }

    const bindActionButton = (el, bit) => {
      if (!el) return;
      const press = (e) => {
        e.preventDefault();
        this._notifyInteraction();
        if (el.setPointerCapture) {
          try {
            el.setPointerCapture(e.pointerId);
          } catch {
            // Ignore
          }
        }
        this._setPointerMask(e.pointerId, 1 << bit);
      };
      const release = (e) => {
        this._deletePointerMask(e.pointerId);
      };
      el.addEventListener('pointerdown', press);
      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
      el.addEventListener('lostpointercapture', release);
    };

    bindActionButton(btnAEl, BTN_A);
    bindActionButton(btnBEl, BTN_B);
  }

  _notifyInteraction() {
    if (this.onFirstInteraction) {
      this.onFirstInteraction();
    }
  }

  _setPointerMask(pointerId, mask) {
    const prev = this.pointerMasks.get(pointerId) || 0;
    const newlyPressed = mask & ~prev;
    if (newlyPressed) {
      this.pendingMask |= newlyPressed;
    }
    this.pointerMasks.set(pointerId, mask);
    this._recomputeVirtualMask();
  }

  _deletePointerMask(pointerId) {
    if (this.pointerMasks.delete(pointerId)) {
      this._recomputeVirtualMask();
    }
  }

  _recomputeVirtualMask() {
    let mask = 0;
    for (const m of this.pointerMasks.values()) {
      mask |= m;
    }
    this.virtualMask = mask;
    this._syncPadVisuals(this.virtualMask | this.keyboardMask | this.gamepadMask);
  }

  _syncPadVisuals(mask) {
    const ind = this._dirIndicators || {};
    if (ind.left) ind.left.classList.toggle('active', Boolean(mask & (1 << BTN_LEFT)));
    if (ind.right) ind.right.classList.toggle('active', Boolean(mask & (1 << BTN_RIGHT)));
    if (ind.up) ind.up.classList.toggle('active', Boolean(mask & (1 << BTN_UP)));
    if (ind.down) ind.down.classList.toggle('active', Boolean(mask & (1 << BTN_DOWN)));
    if (this._btnAEl) {
      this._btnAEl.classList.toggle('active', Boolean(mask & (1 << BTN_A)));
    }
    if (this._btnBEl) {
      this._btnBEl.classList.toggle('active', Boolean(mask & (1 << BTN_B)));
    }
  }

  _isTextInputFocused(target) {
    if (!target || !target.tagName) return false;
    const tag = target.tagName.toUpperCase();
    return tag === 'TEXTAREA' || tag === 'INPUT' || target.isContentEditable;
  }

  _handleKeyDown(e) {
    if (this._isTextInputFocused(e.target) || !this.shouldCaptureKeyboard()) {
      return;
    }
    const bit = KEY_MAP[e.code];
    if (!bit) return;
    e.preventDefault();
    this._notifyInteraction();
    if (!(this.keyboardMask & bit)) {
      this.pendingMask |= bit;
    }
    this.keyboardMask |= bit;
  }

  _handleKeyUp(e) {
    const bit = KEY_MAP[e.code];
    if (!bit) return;
    this.keyboardMask &= ~bit;
  }

  _handleBlur() {
    this.keyboardMask = 0;
    this.pointerMasks.clear();
    this.virtualMask = 0;
    this._syncPadVisuals(0);
  }

  /**
   * Poll connected physical gamepads via navigator.getGamepads().
   */
  pollGamepad(getGamepadsFn = null) {
    const getter =
      getGamepadsFn ||
      (typeof navigator !== 'undefined' && navigator.getGamepads
        ? () => navigator.getGamepads()
        : null);
    if (!getter) {
      this.gamepadMask = 0;
      return 0;
    }

    let mask = 0;
    const pads = getter() || [];
    for (const pad of pads) {
      if (!pad || !pad.connected) continue;
      const btns = pad.buttons || [];
      const axes = pad.axes || [];

      if (btns[14]?.pressed || (axes[0] ?? 0) < -STICK_DEADZONE) {
        mask |= 1 << BTN_LEFT;
      }
      if (btns[15]?.pressed || (axes[0] ?? 0) > STICK_DEADZONE) {
        mask |= 1 << BTN_RIGHT;
      }
      if (btns[12]?.pressed || (axes[1] ?? 0) < -STICK_DEADZONE) {
        mask |= 1 << BTN_UP;
      }
      if (btns[13]?.pressed || (axes[1] ?? 0) > STICK_DEADZONE) {
        mask |= 1 << BTN_DOWN;
      }
      if (btns[0]?.pressed || btns[2]?.pressed) {
        mask |= 1 << BTN_A;
      }
      if (btns[1]?.pressed || btns[3]?.pressed) {
        mask |= 1 << BTN_B;
      }
    }
    this.gamepadMask = mask;
    return mask;
  }

  /**
   * Snapshot inputs once per frame before _update().
   */
  update(getGamepadsFn = null) {
    this.pollGamepad(getGamepadsFn);
    this.prevMask = this.currMask;
    this.currMask =
      this.virtualMask | this.keyboardMask | this.gamepadMask | this.pendingMask;
    this.pendingMask = 0;
    this._syncPadVisuals(this.currMask);
  }

  /**
   * Reset all latched and active input state (e.g., on mode switch or reset).
   */
  reset() {
    this.currMask = 0;
    this.prevMask = 0;
    this.keyboardMask = 0;
    this.gamepadMask = 0;
    this.virtualMask = 0;
    this.pendingMask = 0;
    this.pointerMasks.clear();
    this._syncPadVisuals(0);
  }

  /**
   * Returns true if button i (0..5) is currently pressed, or full bitmask if i is omitted.
   */
  btn(i) {
    if (i === undefined) return this.currMask;
    if (i < 0 || i > 5) return false;
    return Boolean(this.currMask & (1 << i));
  }

  /**
   * Returns true only on the frame button i (0..5) transitions from unpressed to pressed.
   */
  btnp(i) {
    if (i === undefined) return this.currMask & ~this.prevMask;
    if (i < 0 || i > 5) return false;
    const bit = 1 << i;
    return Boolean((this.currMask & bit) && !(this.prevMask & bit));
  }
}
